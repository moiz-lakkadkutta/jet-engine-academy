#!/usr/bin/env python3
"""Put the course's current progress code into ../index.html, between the two pairs of markers; everything else of the page is written by hand.
   python3 modules/06-combustion-fuels-emissions/tools/build.py     (after a change to kit/course: a new lesson, for example)"""
import os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.join(D, '..', '..', '..'); OUT = os.path.join(D, '..', 'index.html')
read = lambda f: open(os.path.join(REPO, f), encoding='utf-8').read()
KIT = ['kit/story/story.js', 'kit/course/concepts.js', 'kit/course/course.js', 'kit/course/unit-card.js']   # order matters
js = ''.join('<script>\n' + re.sub(r'</script', r'<\\/script', read(k), flags=re.I).replace('<!--', '<\\!--') + '\n</script>\n' for k in KIT)   # as tools/build.mjs safeJs
css = '\n' + read('kit/course/unit-card.css') + '.ucard{--focus:var(--s-focus)}\n'
page = open(OUT, encoding='utf-8').read()
for a, z, text in (('/*<unit-card>*/', '/*</unit-card>*/', css), ('<!--<course-kit>-->', '<!--</course-kit>-->', '\n' + js)):
    if page.count(a) != 1 or page.count(z) != 1 or page.index(a) > page.index(z): sys.exit(f'index.html: markers {a} … {z} not found once, in order')
    page = page[:page.index(a) + len(a)] + text + page[page.index(z):]
open(OUT, 'w', encoding='utf-8').write(page); print('index.html', len(page.encode('utf-8')), 'bytes')
