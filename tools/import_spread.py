#!/usr/bin/env python3
"""Import one spread's artwork into a book and print its `flap` entry for books/<slug>/book.js.

usage: import_spread.py <spread-dir> <book-slug> <page-number> [--right-base FILE]

<spread-dir> holds spread-NN-{left,right-base,flap-front,flap-reverse}.png and placement.json (the artist's drop).
--right-base substitutes a replacement base image (e.g. spread-02-right-base-new.png).
Re-run it whenever the art is refreshed, then paste the printed `flap` object over the old one.
"""
import glob, json, os, shutil, sys
sys.path.insert(0, os.path.dirname(__file__))
from trace_flap import trace

args = sys.argv[1:]
override = None
if '--right-base' in args:
    i = args.index('--right-base'); override = args[i + 1]; del args[i:i + 2]
src, slug, num = args[0], args[1], int(args[2])
dest = os.path.join(os.path.dirname(__file__), '..', 'books', slug, 'pages', f'page-{num}')
os.makedirs(dest, exist_ok=True)

def pick(kind):
    hits = glob.glob(os.path.join(src, f'*{kind}.png'))
    assert len(hits) == 1, f'expected one *{kind}.png in {src}, got {hits}'
    return hits[0]

for kind, name in (('left', 'left'), ('right-base', 'right-base'), ('flap-front', 'flap-front'), ('flap-reverse', 'flap-reverse')):
    shutil.copyfile(override if (kind == 'right-base' and override) else pick(kind), os.path.join(dest, name + '.png'))
shutil.copyfile(os.path.join(src, 'placement.json'), os.path.join(dest, 'placement.json'))

p = json.load(open(os.path.join(src, 'placement.json')))
W, H = p['baseCanvas']['width'], p['baseCanvas']['height']
v = p['flapVisibleBounds']
r = lambda x: round(x, 6)
def face(f):
    (cw, ch), (ox, oy, ow, oh) = f['canvas'], f['opaqueBounds']
    return dict(left=r(-ox / ow * 100), top=r(-oy / oh * 100), width=r(cw / ow * 100), height=r(ch / oh * 100))
front, reverse = face(p['front']), face(p['reverse'])
outline, _ = trace(os.path.join(dest, 'flap-front.png'), front['left'], front['top'], front['width'], front['height'])
open(os.path.join(dest, 'outline.path'), 'w').write(outline + '\n')
hinge = p['hinge']['edge']
flap = dict(outline=outline, hinge=hinge, left=r(v['x'] / W * 100), top=r(v['y'] / H * 100), width=r(v['width'] / W * 100), height=r(v['height'] / H * 100), front=front, reverse=reverse)
print(json.dumps(flap, indent=2))
