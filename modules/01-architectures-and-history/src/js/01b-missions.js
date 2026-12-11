const MISSIONS = {
  regional: { n:1, pts:[{name:'Take-off',M:0.2,F:35e3,h:0.05},{name:'Cruise',M:0.45,F:9e3,h:1.2}], diaMax:5.0 },
  longhaul: { n:2, pts:[{name:'Take-off',M:0.25,F:280e3,h:0.05},{name:'Cruise',M:0.85,F:65e3,h:15}], diaMax:4.3 },
  heli:     { n:3, pts:[{name:'Hover',M:0,F:45e3,h:2.5}], load:'rotor', diaMax:0.8 },
  apu:      { n:4, shaftKW:340,   hours:0.75, opts:['core'] },
  power:    { n:5, shaftKW:30000, hours:24,   opts:['steam'] },
  fighter:  { n:6, pts:[{name:'Take-off',M:0.2,F:100e3,h:0.02,rh:1},{name:'Patrol',M:0.9,F:20e3,h:1.5},
                        {name:'Supercruise',M:1.6,F:45e3,h:0.25},{name:'Dash',M:2.0,F:80e3,h:0.1,rh:1}],
              diaMax:1.3, opts:['reheat'] },
  hyper:    { n:7, pts:[{name:'Cruise',M:6,F:20e3,h:0.13}], diaMax:1.0, opts:['booster'] }
};

// Thrust missions. Returns null if the engine makes no thrust at any point.
function evalMission(id, s, o) {                 // o = {reheat:bool}
  const ms = MISSIONS[id]; let mc = 0;
  for (const pt of ms.pts) {
    const p = perfAt(s, pt.M, { load: ms.load, reheat: !!(o && o.reheat && pt.rh) });
    if (!(p.Fs > 0)) return { cannot: pt.name };
    mc = Math.max(mc, pt.F / (p.Fs * delta(pt.M)));      // core flow (kg/s at sea level) that meets the hardest point
  }
  let fuel = 0;
  for (const pt of ms.pts) {
    const p = perfAt(s, pt.M, { load: ms.load, reheat: !!(o && o.reheat && pt.rh) });
    fuel += pt.F * p.tsfc * pt.h * 3600;                 // kg
  }
  return { mc, fuelT: fuel / 1000, wt: s < 0.5 ? 60 + 0.12 * mc * 366 : weightKg(s, mc),
           dia: diaM(s, mc), noise: noiseDb(s, { reheat: !!(o && o.reheat) }) };
}

// Shaft missions (apu, power). Only the turboshaft end of the dial can do them.
const APU_SIMPLE = { opr: 8, T4: 1250, k: 0.65 };
function evalShaft(id, o) {                      // o = {core:'simple'|'today', steam:bool}
  const ms = MISSIONS[id], core = (o && o.core === 'simple') ? APU_SIMPLE : CORES.today;
  const p = perfAt(0, 0, { core, load: 'generator' });
  let eta = p.shaftkW * 1000 / (p.f * 43e6);             // shaft work / fuel energy
  if (o && o.steam) eta = eta + (1 - eta) * 0.34;        // steam turbine recovers about a third of the rejected heat (as lesson a8)
  const kgPerH = ms.shaftKW * 3600 / (eta * 43e3);
  return { eta, kgPerH, fuelT: kgPerH * ms.hours / 1000, mc: ms.shaftKW / p.shaftkW,
           wt: 60 + 0.12 * ms.shaftKW, exhaustK: p.Tjet };
}
