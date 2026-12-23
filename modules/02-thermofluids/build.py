#!/usr/bin/env python3
"""Assemble src/ into index.html for the Thermofluids module ("One Duct").

Usage:
  python3 build.py                  build; fail on any missing source
  python3 build.py --allow-missing  stub missing concept files (and shared files) so the page still builds
  python3 build.py --test           build, then run node tools/selftest.js
  python3 build.py --math=runtime   leave TeX in place for runtime KaTeX (last resort, see DESIGN.md 5.6)
  python3 build.py --no-minify      skip esbuild minification (readable index.html for debugging)
Minification: JS and CSS go through esbuild (tools/node_modules, `cd tools && npm ci`) after every check has run on the
readable sources. If esbuild is missing the build warns and ships unminified.

Standard library only. Node is used for syntax checks and maths pre-rendering.
"""
import json, os, re, subprocess, sys, tempfile, html as _html

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'src')
ROUTE = ['t4', 't1', 't2', 't3', 't5', 't11', 't6', 't8', 't9', 't10', 't13', 't12', 't7', 't14']
# the course's progress and a concept's unit card (kit/course), from the repository root: classic scripts, each a UMD global, first in the page
KIT = ['kit/story/story.js', 'kit/course/concepts.js', 'kit/course/course.js', 'kit/course/unit-card.js']
KIT_CSS = ['kit/course/unit-card.css']
CORE_FILES = ['core.js', 'gas.js', 'ui.js', 'plot.js', 'stage-sim.js', 'stage2d.js']
SHARED = ['concepts/_shared-b.js', 'concepts/_shared-c.js']
# build order of concept files (DESIGN.md 5.2)
CONCEPT_ORDER = ['t4', 't1', 't2', 't3', 't5', 't11', 't6', 't8', 't9', 't10', 't13', 't12', 't7', 't14']
CSS_FILES = ['styles.css', 'styles-b.css', 'styles-c.css']
CSS_PREFIX = {'styles-b.css': ['t1', 't2', 't3', 't4', 't5', 't11', 't13'],
              'styles-c.css': ['t6', 't7', 't8', 't9', 't10', 't12', 't14']}

IMPORTMAP = '''<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"
} }
</script>'''

# Concept metadata (DESIGN.md 5.8 + tree.json names) used for --allow-missing stubs.
META = {
 't4': (1, 1, 'Fluid statics & Bernoulli', 'Bernoulli', 35, 'Pressure, buoyancy and the trade between pressure and velocity in a flow.', 'Hold your hand out of a car window: faster air means lower pressure, and your hand lifts.', 'Your hand pushed back out of a car window', 'Moving air carries a pressure you can trade for speed', ['f5'], ['t5', 't11', 'i1'], {'scene': 'duct', 'pose': 'threeQuarter', 'params': {'shape': 'venturi', 'mode': 'incompressible', 'throat': 0.6, 'Min': 0.12, 'T0': 288, 'overlay': 'gauges'}}),
 't1': (1, 2, 'First law & thermodynamic properties', 'First law', 40, 'Energy conservation, enthalpy, work and heat in open and closed systems.', 'A bank account for energy: whatever comes in as heat or work must show up somewhere.', 'A bicycle pump getting hot in your hand', 'Work you put into a gas shows up as temperature', ['f2'], ['t2', 't3', 'c2'], {'scene': 'piston', 'pose': 'threeQuarter', 'params': {'V': 1, 'T': 293, 'insulated': True}}),
 't2': (1, 2, 'Second law & entropy', 'Entropy', 45, 'Why real processes lose work, and how entropy measures it.', 'A room never tidies itself; mess spreads, and entropy keeps the score.', 'Hot coffee always cools; a room never tidies itself', 'Some changes only run one way', ['t1'], ['t13', 'c5'], {'scene': 'piston', 'pose': 'threeQuarter', 'params': {'V': 1, 'T': 293, 'insulated': False}}),
 't3': (1, 2, 'Ideal gas & gas properties', 'Gas properties', 35, 'Specific heats, gamma, and how they change with temperature and fuel-air ratio.', 'Air is a springy crowd of molecules, and how springy it is changes as it heats up.', 'A football going soft on a frosty day', 'Gas pressure is molecules hitting the walls, harder when hot', ['t1'], ['t8', 'c6'], {'scene': 'piston', 'pose': 'threeQuarter', 'params': {'V': 0.6, 'T': 293, 'insulated': True}}),
 't5': (2, 2, 'Control-volume conservation laws', 'Control volumes', 40, 'Mass, momentum and energy balances on a box drawn around any component.', 'Counting people walking in and out of a shop to know how many are inside.', 'A garden hose kicking back in your hand', 'Throwing stuff one way pushes you the other', ['t1', 't4', 'f3'], ['c1', 't6', 't8'], {'scene': 'duct', 'pose': 'threeQuarter', 'params': {'shape': 'converging', 'throat': 0.5, 'pb': 0.75, 'T0': 600, 'overlay': 'cv', 'cvX0': -3, 'cvX1': 5}}),
 't11': (2, 2, 'Airfoil & cascade aerodynamics', 'Airfoils & cascades', 45, 'Lift, drag, incidence and how blades in a row behave like wings.', 'Tilt your hand out of a car window and you feel it lift: every blade is a little wing.', 'Your tilted hand lifting out of the car window', 'Tilt a surface in a flow and it is pushed sideways', ['t4'], ['m1', 'm3'], {'scene': 'cascade', 'pose': 'threeQuarter', 'params': {'mode': 'single', 'incidence': 4, 'camber': 0.05, 'thick': 0.08, 'overlay': 'pressure'}}),
 't6': (2, 3, 'Viscous flow & boundary layers', 'Boundary layers', 50, 'Friction near walls, laminar and turbulent layers, separation and adverse pressure gradients.', 'Honey on a spoon: the layer touching the metal barely moves.', 'Dust that stays on a spinning fan blade; honey on a spoon', 'Fluid touching a surface is stuck to it', ['t5', 'f4'], ['t7', 'm7', 'h2'], {'scene': 'plate', 'pose': 'wall', 'params': {'U': 20, 'L': 1, 'dpdx': 0, 'trip': 'auto', 'yScale': 40, 'overlay': 'profiles'}}),
 't8': (3, 3, 'Compressible flow & isentropic relations', 'Fast air', 50, 'Mach number, stagnation properties, area-velocity relation and choking.', 'Pinch a hose and the water speeds up, until in air you hit the speed of sound and can\'t go faster.', 'A crowd squeezing through a stadium gate', 'A gap can only pass so much, however hard you push', ['t3', 't5'], ['t9', 't10', 'i4'], {'scene': 'duct', 'pose': 'threeQuarter', 'params': {'shape': 'converging', 'throat': 0.5, 'pb': 0.9, 'T0': 600, 'p0': 200, 'overlay': 'gauges'}}),
 't9': (3, 3, 'Shocks & expansion waves', 'Shocks', 55, 'Normal and oblique shocks and Prandtl-Meyer expansions.', 'A traffic jam that appears suddenly on a motorway: the flow changes in an instant.', 'A traffic jam that appears from nowhere', 'Flow that cannot be warned changes all at once', ['t8'], ['i2', 'i4'], {'scene': 'duct', 'pose': 'throat', 'params': {'shape': 'cd', 'throat': 0.5, 'exitRatio': 2, 'pb': 0.75, 'T0': 900, 'p0': 300, 'plume': True}}),
 't10': (3, 3, 'Fanno & Rayleigh flow', 'Friction & heat', 45, 'Compressible flow with friction and with heat addition: the physics of ducts and combustors.', 'Water slowing in a long rough pipe, or changing as you heat the pipe.', 'A packed corridor where people keep joining from side doors', 'To get more through the same gap, everyone must move faster', ['t8'], ['i5', 'a7'], {'scene': 'duct', 'pose': 'threeQuarter', 'params': {'shape': 'straight', 'Min': 0.3, 'T0': 600, 'rough': 0, 'heat': 0}}),
 't13': (4, 4, 'Exergy & loss accounting', 'Exergy', 45, 'Tracing where useful work is destroyed across an engine, component by component.', 'Tracking where your salary goes each month, but for useful energy.', 'Working out where your salary went this month', 'Money in equals money out, but not all of it bought something', ['t2'], ['c5', 'm7'], {'scene': 'engine', 'pose': 'engine', 'params': {'focus': 'all', 'flow': True, 'stations': True}}),
 't12': (5, 3, 'CFD fundamentals', 'CFD', 55, 'Finite-volume discretisation, meshing, boundary conditions and verifying results.', 'Weather forecasting for a tiny world: chop the air into boxes and solve each one.', 'Tomorrow\'s weather forecast', 'Chop the air into boxes and work out each one', ['t5', 'f8', 'f9'], ['t14', 'm10'], {'scene': 'duct', 'pose': 'threeQuarter', 'params': {'shape': 'cd', 'throat': 0.3, 'exitRatio': 3.3, 'pb': 0.68, 'T0': 600, 'overlay': 'mesh', 'cells': 20}}),
 't7': (5, 4, 'Turbulence & its modelling', 'Turbulence', 55, 'Turbulent energy cascade and RANS, LES and DNS approaches to predicting it.', 'Smoke rising from a candle: smooth at first, then breaking into swirls.', 'Smoke curling up from a blown-out candle; milk stirred into tea', 'Smooth flow breaks into swirls, and swirls mix things fast', ['t6', 'f12'], ['t14', 'm10'], {'scene': 'plate', 'pose': 'wall', 'params': {'U': 40, 'L': 1, 'trip': 'turbulent', 'yScale': 30, 'overlay': 'eddies', 'resolve': 'dns'}}),
 't14': (5, 5, 'High-fidelity CFD: LES & DNS', 'LES & DNS', 50, 'Scale-resolving simulation, high-order schemes and exascale computing for turbomachinery.', 'Filming turbulence frame by frame in ultra-high definition instead of a blurry average.', 'A long-exposure photo of a waterfall against a slow-motion film of it', 'The same thing can be captured as an average blur or frame by frame', ['t7', 't12'], ['m10', 'm13'], {'scene': 'plate', 'pose': 'wall', 'params': {'U': 40, 'L': 1, 'trip': 'turbulent', 'yScale': 30, 'overlay': 'eddies', 'resolve': 'les', 'cut': 0.2}}),
}
BUILDER = {k: ('B' if k in ('t4', 't1', 't2', 't3', 't5', 't11', 't13') else 'C') for k in ROUTE}


def stub_concept(cid):
    ch, lv, title, short, mins, one, ana, felt, know, pre, uses, stage = META[cid]
    obj = {'id': cid, 'chapter': ch, 'level': lv, 'title': title, 'short': short, 'minutes': mins,
           'oneLine': one, 'analogy': ana, 'everyday': {'felt': felt, 'know': know},
           'prereqs': pre, 'uses': uses, 'stage': stage, 'stub': True}
    msg = ('<p class="stub-note">This concept is being built by Builder %s. The stage above already shows its scene.</p>' % BUILDER[cid])
    secs = {k: msg for k in ('hook', 'intuition', 'engine', 'maths', 'tryit', 'deeper')}
    obj['sections'] = secs
    return '/* STUB generated by build.py --allow-missing */\nTF.registerConcept(%s);\n' % json.dumps(obj, ensure_ascii=False)


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def wrap(rel, code, core=False):
    head = '/* ==== src/%s ==== */\n' % rel
    if core:
        return head + '(function(TF){\n' + code + '\n})(window.TF=window.TF||{});\n'
    return (head + 'try{(function(TF){\n' + code + '\n})(window.TF=window.TF||{})}catch(e){(window.TF&&TF.fail)?TF.fail(%s,e):console.error(e)}\n'
            % json.dumps(rel))


# ---------------- maths ----------------
MATH_OUT = 'mathml'
MATH_RE = re.compile(r'(\\{1,2})(\(|\[)(.+?)(\\{1,2})(\)|\])', re.S)


def find_math(code):
    out = []
    for m in MATH_RE.finditer(code):
        b1, o, body, b2, c = m.groups()
        if (o == '(' and c != ')') or (o == '[' and c != ']') or len(b1) != len(b2):
            continue
        tex = body
        if len(b1) == 2:  # written inside a normal JS string: unescape \\ -> \
            tex = tex.replace('\\\\', '\\')
        out.append((m.start(), m.end(), o == '[', tex.strip(), len(b1)))
    return out


def mkey(disp, tex):
    return ('K' if MATH_OUT == 'htmlAndMathml' else 'M') + ('D:' if disp else 'I:') + tex


def js_safe(s):
    return (s.replace('\\', '&#92;').replace('`', '&#96;').replace('$', '&#36;')
             .replace("'", '&#39;').replace('\n', ' '))


def do_math(sources, mode, report):
    """sources: dict rel -> code for concept files. Returns new dict."""
    cache_path = os.path.join(SRC, 'math-cache.json')
    cache = json.loads(read(cache_path)) if os.path.exists(cache_path) else {}
    needed = []
    found = {}
    for rel, code in sources.items():
        found[rel] = find_math(code)
        for (_, _, disp, tex, _) in found[rel]:
            key = mkey(disp, tex)
            if key not in cache and mode == 'prerender':
                needed.append({'key': key, 'tex': tex, 'display': disp, 'file': rel})
    if needed:
        uniq = {n['key']: n for n in needed}
        tool = os.path.join(HERE, 'tools', 'prerender-math.js')
        env = dict(os.environ, TF_MATH_OUTPUT=MATH_OUT)
        p = subprocess.run(['node', tool], input=json.dumps(list(uniq.values())), capture_output=True, text=True, env=env)
        if p.returncode != 0:
            raise SystemExit('Maths pre-render failed:\n' + p.stderr.strip())
        cache.update(json.loads(p.stdout))
        with open(cache_path, 'w', encoding='utf-8') as f:
            json.dump(dict(sorted(cache.items())), f, ensure_ascii=False, indent=0)
    out = {}
    n = 0
    for rel, code in sources.items():
        parts = []
        last = 0
        for (s, e, disp, tex, nb) in found[rel]:
            parts.append(code[last:s])
            if mode == 'runtime':
                h = '<span class="tex%s" data-tex="%s">%s</span>' % (' tex-d' if disp else '', _html.escape(tex, quote=True), _html.escape(tex))
            else:
                h = cache[mkey(disp, tex)]
                h = ('<span class="eqd">%s</span>' % h) if disp else h
            parts.append(js_safe(h))
            last = e
            n += 1
        parts.append(code[last:])
        out[rel] = ''.join(parts)
    report['math'] = {'mode': mode, 'output': MATH_OUT, 'expressions': n, 'cache': len(cache)}
    return out


# ---------------- checks ----------------
FONT_RE = [re.compile(r'font(?:-size)?:\s*(\d+(?:\.\d+)?)px'), re.compile(r'font:\s*(?:\d+\s+)?(\d+(?:\.\d+)?)px')]
CANVAS_FONT_RE = re.compile(r"""(?:\.font\s*=\s*|font\s*:\s*)['"`][^'"`]*?(\d+(?:\.\d+)?)px""")


def strip_css_comments(css):
    return re.sub(r'/\*.*?\*/', '', css, flags=re.S)


def css_selectors(css):
    css = strip_css_comments(css)
    sels = []
    for m in re.finditer(r'([^{};]+)\{', css):
        s = m.group(1).strip()
        if not s or s.startswith('@'):
            continue
        sels.extend([x.strip() for x in s.split(',') if x.strip()])
    return sels


STATE_PREFIX = re.compile(r'^(?:(?:html|body|#app)?(?:\.(?:theme-light|theme-dark|phone|pane|wide|rm|flat|focus-open|sheet-hidden|intro))*\s+)*')


def check_prefix(sel, allowed):
    if re.match(r'^(from|to|\d+(\.\d+)?%)$', sel):
        return True
    rest = STATE_PREFIX.sub('', sel)
    return any(re.match(r'^\.%s-' % re.escape(a), rest) for a in allowed)


ESBUILD = os.path.join(HERE, 'tools', 'node_modules', '.bin', 'esbuild')
def minify(code, loader, module=False):
    """esbuild transform: whitespace, syntax and local identifiers. Top-level names of classic scripts are kept
    (they are not renamed outside a bundle), template literal contents (the lesson HTML and MathML) are untouched."""
    if not os.path.exists(ESBUILD):
        return None
    args = [ESBUILD, '--loader=' + loader, '--minify', '--charset=utf8', '--legal-comments=none', '--log-level=error']
    if module:
        args.append('--format=esm')
    p = subprocess.run(args, input=code, capture_output=True, text=True, encoding='utf-8')
    if p.returncode != 0:
        raise SystemExit('esbuild failed (%s):\n%s' % (loader, p.stderr.strip()[:2000]))
    return p.stdout
def node_check(code, module=False):
    suffix = '.mjs' if module else '.js'
    with tempfile.NamedTemporaryFile('w', suffix=suffix, delete=False, encoding='utf-8') as f:
        f.write(code)
        name = f.name
    try:
        p = subprocess.run(['node', '--check', name], capture_output=True, text=True)
        return p.returncode == 0, p.stderr.strip()
    finally:
        os.unlink(name)


def main():
    args = sys.argv[1:]
    allow = '--allow-missing' in args
    test = '--test' in args
    mode = 'runtime' if '--math=runtime' in args else 'prerender'
    global MATH_OUT
    MATH_OUT = 'htmlAndMathml' if '--math=katex' in args else 'mathml'
    report = {'missing': [], 'stubs': [], 'sizes': {}, 'checks': {}, 'errors': []}
    errors = report['errors']

    def need(rel):
        p = os.path.join(SRC, rel)
        if os.path.exists(p):
            return read(p)
        return None

    shell = need('shell.html')
    if shell is None:
        raise SystemExit('src/shell.html is missing')
    # CSS
    css_parts = []
    for rel in CSS_FILES:
        c = need(rel)
        if c is None:
            if allow and rel != 'styles.css':
                report['missing'].append(rel)
                continue
            raise SystemExit('Missing src/%s (use --allow-missing to stub it)' % rel)
        report['sizes'][rel] = len(c.encode())
        if rel in CSS_PREFIX:
            bad = [s for s in css_selectors(c) if not check_prefix(s, CSS_PREFIX[rel])]
            if bad:
                errors.append('%s: selectors outside the allowed prefixes: %s' % (rel, ', '.join(bad[:8])))
        css_parts.append('/* ==== src/%s ==== */\n%s' % (rel, c))
    css_parts += ['/* ==== %s ==== */\n%s' % (k, read(os.path.join(HERE, '..', '..', k))) for k in KIT_CSS]
    css = '\n'.join(css_parts)
    for rx in FONT_RE:
        for m in rx.finditer(strip_css_comments(css)):
            if float(m.group(1)) < 14:
                errors.append('CSS font size under 14px: "%s"' % m.group(0))

    # classic scripts
    classic = []
    concept_src = {}
    for rel in CORE_FILES:
        c = need(rel)
        if c is None:
            raise SystemExit('Missing src/%s' % rel)
        classic.append((rel, c))
    for rel in SHARED:
        c = need(rel)
        if c is None:
            if not allow:
                raise SystemExit('Missing src/%s (use --allow-missing)' % rel)
            report['missing'].append(rel)
            c = '/* %s not written yet */\n' % rel
        concept_src[rel] = c
    for cid in CONCEPT_ORDER:
        rel = 'concepts/%s.js' % cid
        c = need(rel)
        if c is None:
            if not allow:
                raise SystemExit('Missing src/%s (use --allow-missing)' % rel)
            report['missing'].append(rel)
            report['stubs'].append(cid)
            c = stub_concept(cid)
        concept_src[rel] = c
    concept_src = do_math(concept_src, mode, report)
    for rel in SHARED + ['concepts/%s.js' % c for c in CONCEPT_ORDER]:
        classic.append((rel, concept_src[rel]))

    # source checks
    all_src = dict(classic)
    s3 = need('stage3d.js')
    if s3 is None:
        raise SystemExit('Missing src/stage3d.js')
    all_src['stage3d.js'] = s3
    for rel, code in all_src.items():
        report['sizes'][rel] = len(code.encode())
        if re.search(r'</script', code, re.I):
            errors.append('%s contains "</script"' % rel)
        if rel != 'core.js' and re.search(r'\blocalStorage\b', code):
            errors.append('%s uses localStorage (only core.js may; use ctx.store)' % rel)
        if re.search(r'location\.search', code):
            errors.append('%s reads location.search (hash routing only)' % rel)
        for m in CANVAS_FONT_RE.finditer(code):
            if float(m.group(1)) < 14:
                errors.append('%s: canvas/inline font under 14px: "%s"' % (rel, m.group(0)[:60]))
        for m in re.finditer(r'font-size\s*[:=]\s*[\'"`]?(\d+(?:\.\d+)?)px', code):
            if float(m.group(1)) < 14:
                errors.append('%s: font-size under 14px: "%s"' % (rel, m.group(0)[:60]))
    registered = set()
    for rel, code in classic:
        for m in re.finditer(r'''TF\.registerConcept\(\s*\{\s*(?:["']?id["']?)\s*:\s*['"](t\d+)['"]''', code):
            registered.add(m.group(1))
    miss_reg = [c for c in ROUTE if c not in registered]
    if miss_reg:
        errors.append('concepts not registered: ' + ', '.join(miss_reg))

    wrapped = []
    for rel, code in classic:
        w = wrap(rel, code, core=(rel == 'core.js'))
        ok, err = node_check(w)
        if not ok:
            errors.append('node --check failed for %s:\n%s' % (rel, err))
        wrapped.append(w)
    ok, err = node_check(s3, module=True)
    if not ok:
        errors.append('node --check failed for stage3d.js:\n' + err)
    report['checks'] = {'syntax': 'ok' if not any('node --check' in e for e in errors) else 'fail',
                        'registered': sorted(registered, key=lambda x: int(x[1:]))}

    kit_src = ''.join('/* ==== %s ==== */\n%s\n' % (k, re.sub(r'</script', r'<\\/script', read(os.path.join(HERE, '..', '..', k)), flags=re.I)) for k in KIT)
    classic_src = kit_src + ''.join(wrapped) + 'TF.boot();\n'
    report['minify'] = 'off'
    if '--no-minify' not in args and not errors:
        mc, mm, mcss = minify(classic_src, 'js'), minify(s3, 'js', module=True), minify(css, 'css')
        if mc is None:
            report.setdefault('warnings_pre', []).append('esbuild not installed (cd tools && npm ci): shipping unminified')
        else:
            ok, err = node_check(mc)
            if not ok:
                raise SystemExit('minified classic script fails node --check:\n' + err)
            report['minify'] = {'js_in': len(classic_src.encode()), 'js_out': len(mc.encode()), 'module_in': len(s3.encode()), 'module_out': len(mm.encode()), 'css_in': len(css.encode()), 'css_out': len(mcss.encode())}
            classic_src, s3, css = mc, mm, mcss
    classic_js = '<script>\n' + classic_src + '</script>'
    module_js = '<script type="module">\n' + s3 + '\n</script>'
    out = shell
    for slot, val in (('<!--@STYLES-->', '<style>\n' + css + '\n</style>'), ('<!--@IMPORTMAP-->', IMPORTMAP),
                      ('<!--@CLASSIC-->', classic_js), ('<!--@MODULE-->', module_js)):
        if out.count(slot) != 1:
            raise SystemExit('shell.html must contain %s exactly once' % slot)
        out = out.replace(slot, val)
    if mode == 'runtime':
        out = out.replace('<!--@KATEXJS-->', '<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>')
    else:
        out = out.replace('<!--@KATEXJS-->', '')
    size = len(out.encode())
    report['sizes']['index.html'] = size
    report['total'] = size
    import gzip
    gz = len(gzip.compress(out.encode(), 9))
    report['sizes']['index.html.gz'] = gz
    report['warnings'] = report.pop('warnings_pre', [])
    if gz > 320 * 1024:
        report['warnings'].append('index.html is %d KB gzipped, over the 320 KB gzip budget (BUILD-NOTES.md)' % (gz // 1024))
    if size > 900 * 1024:
        report['warnings'].append('index.html is %d KB raw, over the 900 KB raw ceiling (BUILD-NOTES.md)' % (size // 1024))
    with open(os.path.join(HERE, 'build-report.json'), 'w', encoding='utf-8') as f:
        json.dump(report, f, indent=1)
    if errors:
        print('BUILD FAILED')
        for e in errors:
            print(' - ' + e)
        sys.exit(1)
    with open(os.path.join(HERE, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(out)
    for w in report['warnings']:
        print('WARNING: ' + w)
    print('built index.html: %d KB (%d KB gzipped, minify %s), %d maths, %d stubs%s' % (size // 1024, gz // 1024, 'on' if isinstance(report['minify'], dict) else 'off', report['math']['expressions'], len(report['stubs']),
          (' (' + ', '.join(report['stubs']) + ')') if report['stubs'] else ''))
    if test:
        p = subprocess.run(['node', os.path.join(HERE, 'tools', 'selftest.js')])
        sys.exit(p.returncode)


if __name__ == '__main__':
    main()
