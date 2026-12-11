#!/usr/bin/env python3
"""Fail (exit 1) if the combustor model inlined in index.html differs from models/combustor.js."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
MOD = os.path.dirname(HERE)
A, Z = '/*<combustor-model>*/', '/*</combustor-model>*/'

def block(text, name):
    i, j = text.find(A), text.find(Z)
    if i < 0 or j < i:
        sys.exit(f'{name}: markers not found')
    return text[i + len(A):j].strip()

page = open(os.path.join(MOD, 'index.html'), encoding='utf-8').read()
model = open(os.path.join(MOD, 'models', 'combustor.js'), encoding='utf-8').read()
a, b = block(page, 'index.html'), block(model, 'models/combustor.js')
if a != b:
    for k, (x, y) in enumerate(zip(a.splitlines(), b.splitlines()), 1):
        if x != y:
            sys.exit(f'inline model differs from models/combustor.js at line {k}')
    sys.exit('inline model differs from models/combustor.js (length)')
print(f'ok: inline model matches models/combustor.js ({len(b)} characters)')
