#!/usr/bin/env python3
"""Build modules/00-foundations/index.html from src/.

  python3 build.py          -> writes index.html next to this file

The page is one self-contained file: CSS and every script are inlined, and the
concept data for module F (plus the "unlocks" chips) is generated from
knowledge-tree/tree.json so the page can never drift from the tree.
ESN 011's numbers come from JetRef: kit/reference/reference.js is inlined ahead of
the page's own scripts (the module 03 pattern), so 00-core.js reads them with
JetRef.get() and no page file types them. It is listed in page.json "deps".
"""
import json, os, glob

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
tree = json.load(open(os.path.join(ROOT, 'knowledge-tree', 'tree.json')))

mods = tree['modules']
F = next(m for m in mods if m['key'] == 'F')
cons = [[c['id'], c['name'], c['level'], c['prerequisites'], c['summary'], c['analogy'], c.get('handsOn')] for c in F['concepts']]
unl = {c['id']: [] for c in F['concepts']}
for m in mods:
    for c in m['concepts']:
        for p in c.get('prerequisites', []):
            if p in unl and c['id'] not in unl:
                unl[p].append([c['id'], c['name']])
nextmod = mods[1]['tagline'] if len(mods) > 1 else ''
gen = ('const TREE_F=' + json.dumps(cons, ensure_ascii=False, separators=(',', ':')) + ';\n'
       'const UNLOCKS=' + json.dumps(unl, ensure_ascii=False, separators=(',', ':')) + ';\n'
       'const NEXT_MODULE=' + json.dumps(nextmod) + ';\n')

# kit files, inlined first, each a UMD global (window.JetRef; JetStory, JetConcepts, JetCourse and JetUnitCard for a concept's unit card)
KIT = ['kit/reference/reference.js', 'kit/story/story.js', 'kit/course/concepts.js', 'kit/course/course.js', 'kit/course/unit-card.js']
js = ['/* ---- ' + k + ' ---- */\n' + open(os.path.join(ROOT, k), encoding='utf-8').read().replace('</script', '<\\/script') for k in KIT]
js.append(gen)
for f in sorted(glob.glob(os.path.join(HERE, 'src', 'js', '*.js'))):
    js.append('/* ---- ' + os.path.basename(f) + ' ---- */\n' + open(f, encoding='utf-8').read())
css = open(os.path.join(HERE, 'src', 'style.css'), encoding='utf-8').read() + open(os.path.join(ROOT, 'kit/course/unit-card.css'), encoding='utf-8').read()
page = open(os.path.join(HERE, 'src', 'page.html'), encoding='utf-8').read()
out = page.replace('{{CSS}}', css).replace('{{JS}}', '\n'.join(js))
open(os.path.join(HERE, 'index.html'), 'w', encoding='utf-8').write(out)
print('index.html', len(out.encode('utf-8')) // 1024, 'KB')
