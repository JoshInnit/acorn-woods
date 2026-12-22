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
r = lambda x: round(x, 6)

def png_size(path):
    import struct
    d = open(path, 'rb').read(24); return struct.unpack('>II', d[16:24])

def face_pct(canvas, bounds):
    """Offsets (as % of the flap zone) that place an image so its opaque bounds fill the zone."""
    (cw, ch), (ox, oy, ow, oh) = canvas, bounds
    return dict(left=-ox / ow * 100, top=-oy / oh * 100, width=cw / ow * 100, height=ch / oh * 100)

mirror = False
if 'closedPlacement' in p:          # second packaging: source visible bounds + placement in base pixels
    W, H = p['rightBaseCanvas']['width'], p['rightBaseCanvas']['height']
    z = p['closedPlacement']
    v = dict(x=z['x'], y=z['y'], width=z['width'], height=z['height'])
    def sb(name):
        b = p[name + 'SourceVisibleBounds']
        return face_pct(png_size(os.path.join(dest, f'flap-{name}.png')), (b['left'], b['top'], b['right'] - b['left'], b['bottom'] - b['top']))
    front, reverse = sb('front'), sb('reverse')
    hinge = p['hinge']['edge']
    mirror = bool(p.get('mirrorSourceX'))
else:                                # first packaging
    W, H = p['baseCanvas']['width'], p['baseCanvas']['height']
    v = p['flapVisibleBounds']
    front, reverse = face_pct(p['front']['canvas'], p['front']['opaqueBounds']), face_pct(p['reverse']['canvas'], p['reverse']['opaqueBounds'])
    hinge = p['hinge']['edge']

outline, _ = trace(os.path.join(dest, 'flap-front.png'), front['left'], front['top'], front['width'], front['height'])
front = {k: r(x) for k, x in front.items()}; reverse = {k: r(x) for k, x in reverse.items()}
if mirror:                           # the art is drawn for the other hinge: flip the faces (the reader applies scaleX(-1) when mirror is set)
    import re
    for f in (front, reverse): f['left'] = r(100 - f['left'] - f['width'])
    nums = iter(re.findall(r'-?\d+\.?\d*|[A-Za-z]', outline)); toks = []
    flip = True
    for t in nums:
        if t.isalpha(): toks.append(t); flip = True
        else: toks.append('%.2f' % (100 - float(t)) if flip else t); flip = not flip
    outline = ' '.join(toks)
open(os.path.join(dest, 'outline.path'), 'w').write(outline + '\n')
flap = dict(outline=outline, hinge=hinge, left=r(v['x'] / W * 100), top=r(v['y'] / H * 100), width=r(v['width'] / W * 100), height=r(v['height'] / H * 100), front=front, reverse=reverse)
if mirror: flap['mirror'] = True
print(json.dumps(flap, indent=2))
if 'signText' in p: sys.stderr.write('signText: %s\n' % json.dumps(p['signText']))
