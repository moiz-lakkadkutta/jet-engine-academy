# Polish brief: module 07 "Staying cool" (heat transfer, cooling & secondary air)

The page is a jet-engine course module built from source parts in `build/` (concatenated by `mk.js` into one self-contained `out/index.html`). A first version shipped. Three engineers now polish it in parallel, each in their own workspace copy `/home/user/work/h7/ws-X/` (X = A, B or C). **Edit only the files your cluster owns, inside your own workspace.** Never touch `/home/user/work/h7/build/`, other workspaces, or the git repo. Don't commit.

Bar (owner's standing rule): world's-best, fully immersive, highly interactive learning and UI/UX. Anything below gets rebuilt, not patched. Teach from scratch to real PhD-level intuition with everyday analogies, counter-intuitive surprises, rich visual intuition, instant-feedback interactives, and practical application. Course style guide + 9-question quality gate: `/home/user/jet-engine-academy/README.md`. Design spec: `/home/user/work/h-spec.md` (long; grep it). Independent critique with P0/P1/P2 items: `/home/user/work/critique/punchlist.md` (many already fixed in the rebuild; re-check against the current page and finish what is left in your area).

Tools in your workspace:
- `node mk.js` builds `out/index.html` (`node mk.js min` for minified). Then `node --check /tmp/h7page-X.js`.
- `node st.js` runs `__jeaH.selfTest()` in 5 configs (must stay 0 failures, no console errors).
- `node sh.js steps.json` scripts screenshots (see header comment of sh.js; steps: {hash,w,h,storage,touch,wait,acts:[{js|wait|click|shot}]}). Hash options include `#tier=medium&ch=h4`, `#nogl`, `#rm`, `theme=light`. Storage `{"jea-h-hero":"1"}` skips the intro.
- Chromium runs real WebGL via SwiftShader (already set in pt.js). It is slow (~1 fps): wait generously, use tier=medium or low, and keep screenshot batches small.

Known real-device lessons from sibling modules: a CSS class name shared between 3D label overlays and a page view pushed the page off-screen on a real phone; an exploded view had overlapping parts and missing labels. Software checks missed both. Watch for class collisions and test every 3D view and mode in WebGL.

Before finishing: screenshot your area at 1280x800 and 390x844, dark and light, into `ws-X/shots/`, look at every one with Read, fix what's off. Phone: text >= 14 px, tap targets >= 44 px, nothing overlapping, no horizontal scroll.

Reply in under 200 words: files changed, what improved, self-test result, screenshot paths, anything left undone.
