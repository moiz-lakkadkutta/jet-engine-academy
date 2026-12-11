// k13_rig.ino : a K-type thermocouple and an absolute pressure sensor on an Arduino.
// Module 10 (Controls, sensors & engine systems), concept k13: the instrumentation lab.
//
// Prints 10 lines a second over USB serial at 115200 baud:
//     ms,tc_C,cj_C,p_kPa
//     1234,22.50,23.31,99.4
// Lines starting with '#' are messages, not data (the Python logger prints them as warnings).
//
// Wiring (see ../README.md and ../wiring.svg):
//   MAX31855 Vin -> 5V (3.3V if your breakout has no regulator)   MAX31855 GND -> GND
//   MAX31855 DO  -> D12     MAX31855 CS -> D10     MAX31855 CLK -> D13
//   Thermocouple yellow (+) / red (-) [ANSI colours; IEC: green +, white -] -> T+ / T-.
//     If the reading goes DOWN when you heat the tip, swap the two wires.
//   MPX5700AP pin 1 (Vout) -> A0    pin 2 (GND) -> GND    pin 3 (Vs) -> 5V, with a 100 nF capacitor from pin 3 to GND.
//
// Libraries (Arduino IDE: Sketch > Include Library > Manage Libraries...):
//   "Adafruit MAX31855 library" (and its dependency "Adafruit BusIO").
//   Using a MAX6675 board instead? Install "MAX6675 library" by Adafruit and uncomment USE_MAX6675 below.
//   The MAX6675 has no cold-junction output (cj_C prints as nan), reads 0 to 1024 C, and needs about 0.22 s
//   per conversion, so it logs at about 4 Hz instead of 10.
//
// SAFETY: only the thermocouple tip goes in the hot air or water. Keep this board, the breadboard and the USB cable
// well away from the heat gun's jet and from steam. Breakout boards are NOT isolated: use an insulated probe, and
// don't let a bare junction touch earthed metal.

// #define USE_MAX6675

#include <SPI.h>
#ifdef USE_MAX6675
  #include "max6675.h"
  MAX6675 tc(13 /*CLK*/, 10 /*CS*/, 12 /*DO*/);
  const unsigned long PERIOD_MS = 250;     // MAX6675: about 4 readings a second at most
#else
  #include "Adafruit_MAX31855.h"
  Adafruit_MAX31855 tc(13 /*CLK*/, 10 /*CS*/, 12 /*DO*/);   // software SPI on these three pins
  const unsigned long PERIOD_MS = 100;     // 10 Hz
#endif

const int PRESSURE_PIN = A0;
const float VS = 5.0;                      // sensor supply; measure your 5V pin with a meter and put it here for accuracy

void setup() {
  Serial.begin(115200);
  delay(500);                              // give the thermocouple chip time to wake
#ifndef USE_MAX6675
  while (!tc.begin()) {
    Serial.println("# no thermocouple board found: check DO/CS/CLK wiring and power");
    delay(500);
  }
#endif
  Serial.println("# k13 rig ready");
  Serial.println("ms,tc_C,cj_C,p_kPa");
}

// The MPX5700AP data sheet's transfer function: Vout = Vs * (0.0012858 * P + 0.04), with P in kPa.
// (Check it against the current data sheet for your exact part.) Solved for P:
float pressure_kPa(float vout) {
  return (vout / VS - 0.04) / 0.0012858;
}

void loop() {
  static unsigned long next = 0;
  unsigned long now = millis();
  if ((long)(now - next) < 0) return;      // wait for the next 100 ms tick (overflow-safe)
  next = now + PERIOD_MS;

  // Temperature: the chip measures the tiny thermocouple voltage AND its own (cold-junction) temperature,
  // and adds them for you. Without that cold-junction correction you'd only get the DIFFERENCE between tip and board.
  double t = tc.readCelsius();
#ifdef USE_MAX6675
  double cj = NAN;
#else
  double cj = tc.readInternal();
#endif

  // Pressure: average 16 ADC readings. The 10-bit ADC steps are 4.9 mV, which is about 0.76 kPa for this sensor;
  // averaging lets the noise "dither" between steps and gives a finer, steadier number.
  long acc = 0;
  for (int i = 0; i < 16; i++) acc += analogRead(PRESSURE_PIN);
  float v = (acc / 16.0) * VS / 1023.0;
  float p = pressure_kPa(v);

  if (isnan(t)) {
#ifdef USE_MAX6675
    Serial.println("# fault: thermocouple open circuit?");
#else
    uint8_t e = tc.readError();             // bit 0: open circuit, bit 1: short to GND, bit 2: short to VCC
    Serial.print("# fault ");
    if (e & 0x1) Serial.print("open circuit (probe unplugged or broken) ");
    if (e & 0x2) Serial.print("short to GND ");
    if (e & 0x4) Serial.print("short to VCC ");
    Serial.println();
#endif
    return;
  }

  Serial.print(now);   Serial.print(',');
  Serial.print(t, 2);  Serial.print(',');
  if (isnan(cj)) Serial.print("nan"); else Serial.print(cj, 2);
  Serial.print(',');
  Serial.println(p, 1);
}
