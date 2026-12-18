#!/usr/bin/env python3
"""Trace the outer alpha outline of a flap PNG into an SVG path (pure stdlib, no deps).

usage: trace_flap.py <flap-front.png> <placement.json-ish: left top width height of the <img> as % of the flap zone>
Prints a path in 0..100 flap-zone coordinates (for viewBox="0 0 100 100" preserveAspectRatio="none").
"""
import struct, sys, zlib

def read_png(path):
    d = open(path, 'rb').read()
    assert d[:8] == b'\x89PNG\r\n\x1a\n'
    pos, idat, w = 8, b'', None
    while pos < len(d):
        n, t = struct.unpack('>I4s', d[pos:pos+8]); body = d[pos+8:pos+8+n]; pos += 12 + n
        if t == b'IHDR':
            w, h, bd, ct, _, _, il = struct.unpack('>IIBBBBB', body)
            assert bd == 8 and ct == 6 and il == 0, 'need 8-bit RGBA non-interlaced'
        elif t == b'IDAT': idat += body
    raw = zlib.decompress(idat); bpp = 4; stride = w * bpp
    rows, prev = [], bytearray(stride)
    for y in range(h):
        f = raw[y*(stride+1)]; line = bytearray(raw[y*(stride+1)+1:(y+1)*(stride+1)])
        for i in range(stride):
            a = line[i-bpp] if i >= bpp else 0; b = prev[i]; c = prev[i-bpp] if i >= bpp else 0
            if f == 1: line[i] = (line[i] + a) & 255
            elif f == 2: line[i] = (line[i] + b) & 255
            elif f == 3: line[i] = (line[i] + ((a + b) >> 1)) & 255
            elif f == 4:
                p = a + b - c; pa, pb, pc = abs(p-a), abs(p-b), abs(p-c)
                line[i] = (line[i] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        rows.append(line); prev = line
    return w, h, [bytes(r[3::4]) for r in rows]   # alpha rows

def trace(path, left, top, width, height, step=4, thresh=128, eps=0.8):
    w, h, A = read_png(path)
    gw, gh = w // step, h // step
    g = [[0]*(gw+2) for _ in range(gh+2)]        # 1px padding
    for gy in range(gh):
        for gx in range(gw):
            c = sum(1 for y in range(gy*step, gy*step+step, 2) for x in range(gx*step, gx*step+step, 2) if A[y][x] > thresh)
            g[gy+1][gx+1] = 1 if c >= 2 else 0
    # largest component
    seen, best = set(), []
    for y in range(1, gh+1):
        for x in range(1, gw+1):
            if g[y][x] and (x, y) not in seen:
                comp, st = [], [(x, y)]; seen.add((x, y))
                while st:
                    cx, cy = st.pop(); comp.append((cx, cy))
                    for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                        n = (cx+dx, cy+dy)
                        if g[n[1]][n[0]] and n not in seen: seen.add(n); st.append(n)
                if len(comp) > len(best): best = comp
    inb = set(best)
    # directed boundary edges of the component (clockwise around filled cells), linked into loops
    nxt = {}
    for (x, y) in inb:
        if (x, y-1) not in inb: nxt.setdefault((x, y), []).append((x+1, y))
        if (x+1, y) not in inb: nxt.setdefault((x+1, y), []).append((x+1, y+1))
        if (x, y+1) not in inb: nxt.setdefault((x+1, y+1), []).append((x, y+1))
        if (x-1, y) not in inb: nxt.setdefault((x, y+1), []).append((x, y))
    loops = []
    while nxt:
        a0 = next(iter(nxt)); loop = [a0]; cur = a0
        while True:
            outs = nxt[cur]; n = outs.pop()
            if not outs: del nxt[cur]
            if n == a0: break
            loop.append(n); cur = n
            if cur not in nxt: break
        loops.append(loop)
    contour = max(loops, key=len)
    pts = [((x-1)*step, (y-1)*step) for x, y in contour]
    def rdp(P, e):
        if len(P) < 3: return P
        (x1,y1),(x2,y2) = P[0], P[-1]; dx, dy = x2-x1, y2-y1; L = (dx*dx+dy*dy) ** .5 or 1
        dm, im = 0, 0
        for i in range(1, len(P)-1):
            d = abs(dy*(P[i][0]-x1) - dx*(P[i][1]-y1)) / L
            if d > dm: dm, im = d, i
        if dm > e: return rdp(P[:im+1], e)[:-1] + rdp(P[im:], e)
        return [P[0], P[-1]]
    # smooth the stair-stepped contour (closed moving average) before simplifying
    n_ = len(pts); k_ = 3
    pts = [(sum(pts[(i+j) % n_][0] for j in range(-k_, k_+1))/(2*k_+1), sum(pts[(i+j) % n_][1] for j in range(-k_, k_+1))/(2*k_+1)) for i in range(n_)]
    # closed loop: split at the point farthest from the start so RDP has a real baseline
    far = max(range(len(pts)), key=lambda i: (pts[i][0]-pts[0][0])**2 + (pts[i][1]-pts[0][1])**2)
    A_, B_ = pts[:far+1], pts[far:] + [pts[0]]
    pts = rdp(A_, eps*step)[:-1] + rdp(B_, eps*step)[:-1]
    out = [(left + width*x/w, top + height*y/h) for x, y in pts]
    # smooth closed path: quadratic curves between edge midpoints, vertices as control points
    m = [((out[i][0]+out[(i+1) % len(out)][0])/2, (out[i][1]+out[(i+1) % len(out)][1])/2) for i in range(len(out))]
    d = f'M{m[-1][0]:.2f} {m[-1][1]:.2f}' + ''.join(f' Q{out[i][0]:.2f} {out[i][1]:.2f} {m[i][0]:.2f} {m[i][1]:.2f}' for i in range(len(out))) + ' Z'
    return d, len(out)

if __name__ == '__main__':
    png = sys.argv[1]; l, t, wd, ht = map(float, sys.argv[2:6])
    d, n = trace(png, l, t, wd, ht)
    sys.stderr.write(f'{n} points\n'); print(d)
