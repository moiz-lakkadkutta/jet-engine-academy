/* The one QA_NO_BROWSER contract, shared by qa.mjs (browser commands) and lessons.mjs (the lessons job).
   No usable pinned browser is an error, never a pass: exit code 3, and the first stderr line is
   "QA_NO_BROWSER: <cause>. Fix: <NO_BROWSER_FIX>" (tools/qa/README.md, "Browser environment"). */
export const NO_BROWSER_EXIT = 3;
export const NO_BROWSER_FIX = 'cd tools/qa && npm ci && npx playwright install chromium-headless-shell chromium';
export const noBrowserLine = cause => `QA_NO_BROWSER: ${cause}. Fix: ${NO_BROWSER_FIX}`;
