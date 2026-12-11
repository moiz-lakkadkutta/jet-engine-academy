#!/usr/bin/env python3
"""Assemble modules/04-inlets-nozzles-acoustics/index.html from the parts in this folder.
The concept text (hook, intuition, engine, maths, deeper, quizzes) is parsed from the
learning designer's spec so the page carries the final copy verbatim."""
import re, json, html, sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
SPEC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'design', 'i-spec.md')
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'index.html')
spec = open(SPEC, encoding='utf-8').read()

NOTE = re.compile(r'\s*\[(?:Stage|for the interactive|interactive|Label it|builder)[^\]]*\]')

def inline(s):
    out = []
    parts = re.split(r'(`[^`]*`)', s)
    for p in parts:
        if p.startswith('`') and p.endswith('`') and len(p) > 1:
            out.append('<code>' + html.escape(p[1:-1], quote=False) + '</code>')
        else:
            p = NOTE.sub('', p)
            p = html.escape(p, quote=False)
            p = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', p)
            p = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<i>\1</i>', p)
            out.append(p)
    return ''.join(out).strip()

def block(md):
    """paragraphs, '- ' lists and pipe tables -> html"""
    lines = md.strip('\n').split('\n')
    out, i = [], 0
    while i < len(lines):
        ln = lines[i].rstrip()
        if not ln.strip():
            i += 1; continue
        if ln.lstrip().startswith('|'):
            rows = []
            while i < len(lines) and lines[i].lstrip().startswith('|'):
                rows.append([c.strip() for c in lines[i].strip().strip('|').split('|')]); i += 1
            head, body = rows[0], [r for r in rows[2:]]
            t = '<table class="tbl stack"><thead><tr>' + ''.join('<th>' + inline(h) + '</th>' for h in head) + '</tr></thead><tbody>'
            for r in body:
                t += '<tr>' + ''.join('<td data-h="%s">%s</td>' % (html.escape(head[j] if j < len(head) else '', quote=True), inline(c)) for j, c in enumerate(r)) + '</tr>'
            out.append(t + '</tbody></table>'); continue
        if ln.lstrip().startswith('- '):
            items = []
            while i < len(lines) and (lines[i].lstrip().startswith('- ') or (lines[i].startswith('  ') and lines[i].strip() and items)):
                if lines[i].lstrip().startswith('- '): items.append(lines[i].lstrip()[2:])
                else: items[-1] += ' ' + lines[i].strip()
                i += 1
            out.append('<ul>' + ''.join('<li>' + inline(x) + '</li>' for x in items) + '</ul>'); continue
        para = [ln]; i += 1
        while i < len(lines) and lines[i].strip() and not lines[i].lstrip().startswith(('|', '- ')):
            para.append(lines[i].strip()); i += 1
        out.append('<p>' + inline(' '.join(para)) + '</p>')
    return ''.join(out)

LVMAP = {'Beg': 1, 'Int': 2, 'Adv': 3, 'Grad': 4, 'PhD': 5}
def parse_quiz(md):
    qs = []
    for m in re.finditer(r'^\d+\.\s+\((\w+),\s*(\w+)\)\s+(.*)$', md, re.M):
        kind, lv, rest = m.group(1), m.group(2), m.group(3).strip()
        segs = rest.split(' / ')
        first = segs[0]
        # split question from the first option at the last '? ' or ': '
        k = max(first.rfind('? '), first.rfind(': '))
        q = first[:k + 1].strip(); segs[0] = first[k + 2:].strip()
        opts = []
        for s in segs:
            s = s.strip().rstrip('.') if s.strip().endswith('.') and '→' not in s and '✓' not in s else s.strip()
            if '✓' in s:
                opts.append({'t': inline(s.replace('✓', '').strip()), 'ok': True, 'x': ''})
            else:
                t, _, x = s.partition('→')
                x = x.strip()
                if x.endswith('.'): x = x[:-1]
                opts.append({'t': inline(t.strip()), 'ok': False, 'x': inline(x[:1].upper() + x[1:]) + '.' if x else ''})
        qs.append({'kind': kind, 'lv': LVMAP.get(lv, 3), 'q': inline(q), 'o': opts})
    return qs

def concept_sections():
    res = {}
    heads = list(re.finditer(r'^### (i\d+) (.+?) · (.+?) · Set (\w) pose `([^`]+)`.*$', spec, re.M))
    for n, h in enumerate(heads):
        cid = h.group(1)
        end = heads[n + 1].start() if n + 1 < len(heads) else spec.index('## 6. Apply it')
        body = spec[h.end():end]
        body = re.sub(r'\n---\s*$', '', body.strip())
        def grab(start_pat, end_pats):
            m = re.search(start_pat, body)
            if not m: return None, None
            s = m.end()
            e = len(body)
            for ep in end_pats:
                mm = re.search(ep, body[s:])
                if mm: e = min(e, s + mm.start())
            return m, body[s:e].strip()
        _, hook = grab(r'\*\*Hook\.\*\*', [r'\n\*\*Intuition'])
        _, intu = grab(r'\*\*Intuition\.\*\*', [r'\n\*\*In the engine'])
        me, eng = grab(r'\*\*In the engine([^*]*)\.\*\*', [r'\n\*\*The maths'])
        _, maths = grab(r'\*\*The maths\.\*\*', [r'\n\*\*Try it'])
        mt, tryit = grab(r'\*\*Try it: "([^"]+)"\.\*\*', [r'\n\*\*Go deeper'])
        md_, deeper = grab(r'\*\*Go deeper \(([^)]*)\)\.\*\*', [r'\n\*\*Check yourself'])
        _, check = grab(r'\*\*Check yourself\.\*\*', [r'\Z'])
        # deeper: split open questions
        oq = ''
        mm = re.search(r'\s*(\*\*)?Open questions?:?(\*\*)?:?\s*', deeper)
        if mm:
            oq = deeper[mm.end():].strip(); deeper = deeper[:mm.start()].strip()
        refs = ''
        mr = re.search(r'\s(Texts?|Tools): ', deeper)
        if mr:
            refs = deeper[mr.start():].strip(); deeper = deeper[:mr.start()].strip()
        res[cid] = {
            'name': h.group(2).strip(), 'lvname': h.group(3).strip(), 'set': h.group(4), 'pose': h.group(5),
            'hook': block(hook), 'intu': block(intu), 'engT': (me.group(1).strip() if me else ''), 'eng': block(eng),
            'maths': block(maths), 'tryName': mt.group(1) if mt else '', 'deeper': block(deeper), 'refs': block(refs), 'oq': block(oq),
            'quiz': parse_quiz(check)
        }
    return res

def bridge():
    m = re.search(r'## 4\. Everyday-bridge table.*?\n\n(\|.*?)\n\n', spec, re.S)
    rows = [r for r in m.group(1).split('\n') if r.startswith('|')][2:]
    out = {}
    for r in rows:
        c = [x.strip() for x in r.strip().strip('|').split('|')]
        cid = c[0].split()[0]
        out[cid] = {'e': inline(c[1]), 'c': inline(c[2])}
    return out

data = {'C': concept_sections(), 'BR': bridge()}
assert len(data['C']) == 12, list(data['C'])
for k, v in data['C'].items():
    for f in ('hook', 'intu', 'eng', 'maths', 'deeper'):
        assert v[f], (k, f)
    assert len(v['quiz']) >= 3, k
    for q in v['quiz']:
        assert sum(o['ok'] for o in q['o']) == 1, (k, q)
        for o in q['o']:
            assert o['ok'] or o['x'], (k, q['q'], o)

parts = ['physics.js', 'content.js', 'app.js', 'tries.js', 'labs.js', 'scene.js', 'sceneB.js', 'handles.js', 'fallback.js', 'selftest.js', 'boot.js']
js = '\n'.join(open(os.path.join(HERE, p), encoding='utf-8').read() for p in parts if os.path.exists(os.path.join(HERE, p)))
datajs = 'const SPEC = ' + json.dumps(data, ensure_ascii=False).replace('</', '<\\/') + ';\n'
EXD = os.path.join(os.path.dirname(OUT), 'exercises')
pys = {}
if os.path.isdir(EXD):
    for f in sorted(os.listdir(EXD)):
        if f.endswith('.py'):
            pys[f] = open(os.path.join(EXD, f), encoding='utf-8').read()
datajs += 'const PYSRC = ' + json.dumps(pys, ensure_ascii=False).replace('</', '<\\/') + ';\n'
page = open(os.path.join(HERE, 'head.html'), encoding='utf-8').read()
page += '<script>\n{\n' + datajs + js + '\n}\n</script>\n</body>\n</html>\n'
open(OUT, 'w', encoding='utf-8').write(page)
print('wrote', OUT, len(page.encode('utf-8')), 'bytes')
if '--dump' in sys.argv:
    print(json.dumps(data, ensure_ascii=False, indent=1)[:6000])
