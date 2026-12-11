#!/usr/bin/env bash
# Shape Lab: every test. Exits non-zero if any fails.
#   bash simulator/shape-lab/tests/run-all.sh
# The UI smoke test needs Playwright + Chromium (require('playwright')). Set SL_THREE_DIR to an unpacked
# three@0.147.0 package to run it offline (see tests/ui-smoke.mjs).
set -u
cd "$(dirname "$0")/.."
status=0
run() {
  echo "=== $*"
  if "$@"; then echo "=== PASS: $*"; else echo "=== FAIL: $*"; status=1; fi
  echo
}
# the physics self-tests print "N passed, M failed"; not every one sets its exit code, so read the count too
counted() {
  echo "=== $*"
  out="$("$@" 2>&1)"; code=$?
  echo "$out" | tail -n 3
  if [ $code -eq 0 ] && echo "$out" | grep -Eq '(^|[^0-9])0 failed'; then echo "=== PASS: $*"; else echo "=== FAIL: $*"; echo "$out" | grep -E '^FAIL' | head -20; status=1; fi
  echo
}
counted node physics.js
counted node core-bridge.js
counted node cycle-fallback.js
run node tests/numbers.mjs
run node tests/ui-smoke.mjs
if [ $status -eq 0 ]; then echo "ALL TESTS PASSED"; else echo "SOME TESTS FAILED"; fi
exit $status
