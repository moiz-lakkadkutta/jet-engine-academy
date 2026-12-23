#!/usr/bin/env python3
"""Concatenate the part files into one self-contained page: ../index.html"""
import glob, os, re
D = os.path.dirname(os.path.abspath(__file__))
read = lambda f: open(os.path.join(D, f), encoding='utf-8').read()
js = [f for f in sorted(os.listdir(D)) if f.endswith('.js')]
CDN = 'https://cdn.jsdelivr.net/npm/three@0.147.0/'
css = ''.join(read(f) for f in sorted(os.listdir(D)) if f.endswith('.css')) + open(os.path.join(D, '..', '..', '..', 'kit/course/unit-card.css'), encoding='utf-8').read()
head = read('00-head.html')
# the course's progress (kit/course, plan P2): inlined so the concept card can read a unit's status. Order matters.
KIT = ['kit/story/story.js', 'kit/course/concepts.js', 'kit/course/course.js', 'kit/course/unit-card.js']
REPO = os.path.join(D, '..', '..', '..')
kit = ''
for k in KIT:
    t = open(os.path.join(REPO, k), encoding='utf-8').read()
    t = re.sub(r'</script', r'<\\/script', t, flags=re.I).replace('<!--', '<\\!--')   # as tools/build.mjs safeJs
    kit += '<script>\n' + t + '\n</script>\n'
if css: head = head.replace('</style>\n</head>', css + '\n</style>\n</head>', 1)
head = head.replace('</head>', kit + '</head>', 1)
body = head + read('10-body.html')
script = '\n'.join(read(f) for f in js)
assert '</script' not in script.lower()
out = (body + '\n<script>\n{\n' + script + '\n}\n</script>\n'
       + ''.join(f'<script src="{CDN}{p}" onerror="window.__noThree=true"></script>\n'
                 for p in ['build/three.min.js', 'examples/js/controls/OrbitControls.js', 'examples/js/environments/RoomEnvironment.js'])
       + '</body>\n</html>\n')
open(os.path.join(D, '..', 'index.html'), 'w', encoding='utf-8').write(out)
print('index.html', len(out.encode('utf-8')), 'bytes;', len(js), 'js parts')
