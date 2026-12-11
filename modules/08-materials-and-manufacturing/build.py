#!/usr/bin/env python3
"""Assemble index.html from src/ parts.

Usage:  python3 build.py            (minifies the JS if terser is available)
        python3 build.py --plain    (no minification: readable output, about 30% bigger)

Order: 00-head.html, src/1*.css in name order, 20-body.html, then a <script> with
models/x-sims.js and a <script> with src/*.js in name order (one block scope).
terser is looked up as $TERSER, then `terser` on PATH, then `npx --no-install terser`.
Pass --out PATH to write somewhere other than index.html.
Install it once with `npm i -g terser` if you want the small build.
"""
import os, pathlib, re, shutil, subprocess, sys
here = pathlib.Path(__file__).resolve().parent
src = here / 'src'
def read(p): return p.read_text(encoding='utf-8')

css = '\n'.join(read(p) for p in sorted(src.glob('1*.css')))
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
css = '\n'.join(l.strip() for l in css.splitlines() if l.strip())
models = read(here / 'models' / 'x-sims.js')
app = '"use strict";\n{\n' + '\n'.join(read(p) for p in sorted(src.glob('*.js'))) + '\n}\n'

def terser_cmd():
    if os.environ.get('TERSER'): return [os.environ['TERSER']]
    if shutil.which('terser'): return ['terser']
    if shutil.which('npx'):
        try:
            subprocess.run(['npx', '--no-install', 'terser', '--version'], check=True, capture_output=True, timeout=60)
            return ['npx', '--no-install', 'terser']
        except Exception: return None
    return None

def minify(code):
    cmd = terser_cmd()
    if not cmd or '--plain' in sys.argv: return code, False
    r = subprocess.run(cmd + ['--compress', 'passes=1', '--mangle', '--ecma', '2018'], input=code.encode('utf-8'), capture_output=True)
    if r.returncode != 0:
        print('terser failed, writing plain build:\n', r.stderr.decode()[:2000]); return code, False
    return r.stdout.decode('utf-8'), True

models_m, m1 = minify(models)
app_m, m2 = minify(app)
for s in (models_m, app_m): assert '</script' not in s, 'script terminator inside JS'
out = (read(src / '00-head.html') + css + '\n' + read(src / '20-body.html')
       + '<script>\n' + models_m + '\n</script>\n<script>\n' + app_m + '\n</script>\n</body>\n</html>\n')
outp = pathlib.Path(sys.argv[sys.argv.index('--out')+1]) if '--out' in sys.argv else here / 'index.html'
outp.write_text(out, encoding='utf-8')
print('index.html', len(out.encode('utf-8')) // 1024, 'KB', '(minified)' if (m1 and m2) else '(plain)')
