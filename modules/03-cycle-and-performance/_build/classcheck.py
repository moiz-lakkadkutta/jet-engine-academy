"""Build-time class-collision check (critique 2, P0-2).

A class is a collision when
  (a) it is used as a bare top-level selector (the first compound selector is classes only, no id or
      element scope), and it is assigned both in stage-chrome markup and in lesson/lab-content markup,
      unless it is a deliberately shared component listed in SHARED; or
  (b) it is a page-mode class (styled as #app.x or .x#app) and any markup also assigns it to an element.
Stage chrome = the #stage part of shell.html (outside the lab panel and hero dock), stage.js, gl3d.js and
the chip class toggles in app.js. Content = the #sheet part of shell.html, render.js, content.js,
instr*.js, toys.js and the rest of app.js.
"""
import re, sys

# components that are meant to look the same on the stage and in the lesson (sliders, buttons, icons, budget)
SHARED = set('''ico bud dk ro'''.split())   # icons, energy-budget bar, control desk, readout: the same component on the stage and in sheet cards

def strip_comments(t):
    return re.sub(r'/\*.*?\*/', '', t, flags=re.S)

def css_classes(css):
    css = strip_comments(css)
    bare, modes = {}, set()
    for group in re.findall(r'([^{}]+)\{', css):
        g = group.strip()
        if not g or g.startswith('@') or re.fullmatch(r'[\d.%\s,fromto]+', g):
            continue
        for sel in g.split(','):
            sel = sel.strip()
            if not sel:
                continue
            first = re.split(r'\s*[\s>+~]\s*', sel)[0]
            for m in re.findall(r'#app((?:\.[\w-]+)+)', sel) + re.findall(r'((?:\.[\w-]+)+)#app', sel):
                modes |= set(x for x in m.split('.') if x)
            if first.startswith('.') and '#' not in first:
                base = re.sub(r'(:{1,2}[\w-]+(\((?:[^()]|\([^()]*\))*\))?)|(\[[^\]]*\])', '', first)
                cl = re.findall(r'\.([\w-]+)', base)
                if len(cl) == 1:          # .a.b only matches elements with both, so it is scoped by itself
                    bare.setdefault(cl[0], sel)
    return bare, modes

def js_classes(src, markup_only=False):
    out = set()
    lit = lambda s: re.sub(r'\$\{(?:[^{}]|\{[^{}]*\})*\}', ' ', s)
    for m in re.finditer(r'class(?:Name)?\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|\\"([^"]*)\\")', src):
        for c in lit(next(x for x in m.groups() if x is not None)).split():
            if re.fullmatch(r'[a-zA-Z][\w-]*', c):
                out.add(c)
    for m in ([] if markup_only else re.finditer(r'classList\.(?:add|remove|toggle)\(\s*([\'"])([\w-]+)\1', src)):
        out.add(m.group(2))
    return out

def check(S):
    css = open(S + 'style.css').read() + '\n' + (open(S + 'stage.css').read() if __import__('os').path.exists(S + 'stage.css') else '')
    bare, modes = css_classes(css)
    shell = open(S + 'shell.html').read()
    st0, sh0 = shell.index('<div id="stage">'), shell.index('<aside id="sheet"')
    stage_html = re.sub(r'<section id="labPanel".*?</section>', '', shell[st0:sh0], flags=re.S)
    stage = js_classes(stage_html) | js_classes(open(S + 'stage.js').read()) | js_classes(open(S + 'gl3d.js').read())
    app = open(S + 'app.js').read()
    chip_lines = '\n'.join(l for l in app.split('\n') if 'CHIP.' in l)
    stage |= js_classes(chip_lines)
    content = js_classes(shell[sh0:]) | js_classes('\n'.join(l for l in app.split('\n') if 'CHIP.' not in l))
    for f in ['render.js', 'content.js', 'instr.js', 'instr2.js', 'instr3.js', 'instr4.js', 'toys.js']:
        content |= js_classes(open(S + f).read())
    errs = []
    for c in sorted((set(bare) & stage & content) - SHARED):
        errs.append(f'class "{c}" has a bare rule ({bare[c]}) and is assigned both on the stage and in lesson content')
    markup = js_classes(shell[st0:], True)
    for f in ['stage.js', 'gl3d.js', 'app.js', 'render.js', 'content.js', 'instr.js', 'instr2.js', 'instr3.js', 'instr4.js', 'toys.js']:
        markup |= js_classes(open(S + f).read(), True)
    for c in sorted(modes & markup):
        errs.append(f'page-mode class "{c}" (#app.{c}) is also assigned to an element')
    return errs

if __name__ == '__main__':
    e = check(sys.argv[1] if len(sys.argv) > 1 else __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'src')+'/')
    print('\n'.join(e) or 'class check: clean')
    sys.exit(1 if e else 0)
