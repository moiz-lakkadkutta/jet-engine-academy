# Build

`index.html` is generated from `src/` (head.html, body.html, js/*). To rebuild:

    npm install --no-save terser clean-css
    node tools/build.js

`lint.js` is the syntax/globals check used during the build rounds.
