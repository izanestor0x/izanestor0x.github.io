# Traces a filled silhouette (dark on light) into an SVG path on a 100 × 100 sheet.
# usage: python3 tools/trace_profile.py image.png [x0 x1]   (optional column range to isolate one figure)
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('L')
W, H = im.size
cx0, cx1 = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (0, W)
px = im.load()
rows = []
for y in range(H):
    xs = [x for x in range(cx0, cx1) if px[x, y] < 110]
    if xs: rows.append((y, min(xs), max(xs) + 1))
pts = [(l, y) for y, l, r in rows] + [(r, y + 1) for y, l, r in reversed(rows)]

def rdp(p, eps):
    if len(p) < 3: return p
    (x1, y1), (x2, y2) = p[0], p[-1]
    dx, dy = x2 - x1, y2 - y1
    n = (dx * dx + dy * dy) ** .5 or 1
    d = [abs(dy * (x - x1) - dx * (y - y1)) / n for x, y in p[1:-1]]
    i = max(range(len(d)), key=d.__getitem__)
    if d[i] > eps:
        return rdp(p[:i + 2], eps)[:-1] + rdp(p[i + 1:], eps)
    return [p[0], p[-1]]

pts = rdp(pts, .7)
xs = [x for x, _ in pts]; ys = [y for _, y in pts]
bx0, by0, bw, bh = min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys)
s = 100 / max(bw, bh)
ox = (100 - bw * s) / 2
d = 'M' + ' L'.join(f'{(x - bx0) * s + ox:.1f} {(y - by0) * s:.1f}' for x, y in pts) + ' Z'
print(len(pts), 'points')
print(d)
