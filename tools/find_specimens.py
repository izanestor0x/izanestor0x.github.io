# Finds separate figures on a plate: threshold a small copy, dilate, label connected blobs.
import sys
from PIL import Image, ImageFilter
path, thresh = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 150
im = Image.open(path).convert('L')
W, H = im.size
s = 200 / W
sm = im.resize((200, int(H * s)))
mask = sm.point(lambda v: 255 if v < thresh else 0).filter(ImageFilter.MaxFilter(5))
w, h = mask.size
px = mask.load()
seen = set()
boxes = []
for y in range(h):
    for x in range(w):
        if px[x, y] and (x, y) not in seen:
            st = [(x, y)]; seen.add((x, y)); x0 = x1 = x; y0 = y1 = y; n = 0
            while st:
                cx, cy = st.pop(); n += 1
                x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                for nx, ny in ((cx+1, cy), (cx-1, cy), (cx, cy+1), (cx, cy-1)):
                    if 0 <= nx < w and 0 <= ny < h and px[nx, ny] and (nx, ny) not in seen:
                        seen.add((nx, ny)); st.append((nx, ny))
            if n > 40:
                boxes.append([int(v / s) for v in (x0, y0, x1, y1)] + [n])
for b in boxes: print(b)
