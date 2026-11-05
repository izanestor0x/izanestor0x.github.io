# Cuts specimens out of the plates into transparent PNGs (paper becomes alpha).
from PIL import Image, ImageOps, ImageFilter
import os, json
RAW = 'assets/raw'; OUT = 'assets/specimens'
os.makedirs(OUT, exist_ok=True)

def keep_largest(a):
    # neighbouring figures bleed into a crop; keep only the biggest blob
    k = 4
    sm = a.resize((a.width // k, a.height // k)).point(lambda v: 255 if v > 25 else 0).filter(ImageFilter.MaxFilter(5))
    w, h = sm.size; px = sm.load(); seen = set(); best = set()
    for y in range(h):
        for x in range(w):
            if px[x, y] and (x, y) not in seen:
                st = [(x, y)]; seen.add((x, y)); comp = set()
                while st:
                    c = st.pop(); comp.add(c); cx, cy = c
                    for n in ((cx+1, cy), (cx-1, cy), (cx, cy+1), (cx, cy-1)):
                        if 0 <= n[0] < w and 0 <= n[1] < h and px[n] and n not in seen:
                            seen.add(n); st.append(n)
                if len(comp) > len(best): best = comp
    m = Image.new('L', (w, h), 0); mp = m.load()
    for c in best: mp[c] = 255
    m = m.filter(ImageFilter.MaxFilter(3)).resize(a.size).filter(ImageFilter.GaussianBlur(2))
    return Image.composite(a, Image.new('L', a.size, 0), m)

def paper_key(src, box, name, pad=14, lo=40, maxw=520):
    im = Image.open(os.path.join(RAW, src)).convert('RGB')
    x0, y0, x1, y1 = box
    im = im.crop((max(0, x0-pad), max(0, y0-pad), x1+pad, y1+pad))
    L = ImageOps.grayscale(im)
    # paper tone = bright percentile of the crop
    hist = L.histogram(); tot = sum(hist); acc = 0; bg = 255
    for v in range(255, -1, -1):
        acc += hist[v]
        if acc > tot * 0.25: bg = v; break
    bg -= 6
    a = L.point(lambda v: 0 if v >= bg else min(255, int(((bg - v) / max(1, bg - lo)) ** 0.8 * 255)))
    a = keep_largest(a)
    rgba = im.copy(); rgba.putalpha(a)
    bbox = a.point(lambda v: 255 if v > 18 else 0).getbbox()
    rgba = rgba.crop(bbox)
    if rgba.width > maxw: rgba = rgba.resize((maxw, int(rgba.height * maxw / rgba.width)), Image.LANCZOS)
    rgba.save(os.path.join(OUT, name + '.webp'), quality=84, method=6)
    return rgba.size

def dark_key(src, box, name, maxw=520):
    im = Image.open(os.path.join(RAW, src)).convert('RGB').crop(box)
    L = ImageOps.grayscale(im)
    a = L.point(lambda v: 0 if v < 22 else min(255, int((v - 22) * 3)))
    a = a.filter(ImageFilter.GaussianBlur(1))
    rgba = im.copy(); rgba.putalpha(a)
    rgba = rgba.crop(a.point(lambda v: 255 if v > 30 else 0).getbbox())
    if rgba.width > maxw: rgba = rgba.resize((maxw, int(rgba.height * maxw / rgba.width)), Image.LANCZOS)
    rgba.save(os.path.join(OUT, name + '.webp'), quality=84, method=6)
    return rgba.size

P5 = 'five-butterflies-and-a-moth-from-diversae.jpg'
PM = 'a-moth-butterflies-and-bees-from-diversae.jpg'
P3 = 'three-caterpillars-a-moth-and-four-butterflies.jpg'
sizes = {}
for name, src, box in [
    ('swallowtail-a', P5, (12, 16, 383, 206)),
    ('swallowtail-b', P5, (434, 8, 826, 269)),
    ('tiger-moth', P5, (341, 122, 472, 282)),
    ('ringlet', P5, (12, 286, 307, 404)),
    ('fritillary', P5, (539, 290, 809, 404)),
    ('skipper', P5, (324, 303, 501, 404)),
    ('emperor-moth', PM, (422, 345, 1545, 806)),
    ('hawk-moth', PM, (1142, 76, 1776, 288)),
    ('peacock', PM, (48, 86, 624, 384)),
    ('small-moth', PM, (748, 86, 1036, 288)),
    ('brown-butterfly', PM, (124, 864, 768, 1142)),
    ('lace-moth', PM, (1363, 806, 1833, 1104)),
    ('owlet-moth', P3, (177, 126, 640, 332)),
]:
    sizes[name] = paper_key(src, box, name, maxw=900 if name == 'emperor-moth' else 520)
sizes['amanita'] = paper_key('studieblad-met-paddestoelen-de-amanita-rubescens-en.jpg', (580, 300, 1220, 1290), 'amanita', lo=60, maxw=600)
sizes['nautilus'] = dark_key('nautilus-by-edward-weston.jpg', (380, 150, 1540, 2415), 'nautilus', maxw=600)
print(json.dumps(sizes))
