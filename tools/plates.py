# Draws the two plates for the work section in the manner of the archival pictures around them:
#   assets/img/lamina-fibonacci.jpg  an engraved geometry plate on aged paper
#   assets/img/cianotipia-bloch.jpg  a cyanotype of a Bloch sphere and a two-qubit circuit
# usage: python3 tools/plates.py
import math, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

W, H = 2400, 3000          # drawn at twice the size, then halved for smooth lines
OUT = (1200, 1500)
FONTS = '/System/Library/Fonts/Supplemental/'
serif = lambda s: ImageFont.truetype(FONTS + 'STIXTwoText.ttf', s)
italic = lambda s: ImageFont.truetype(FONTS + 'STIXTwoText-Italic.ttf', s)
math_f = lambda s: ImageFont.truetype(FONTS + 'STIXTwoMath.otf', s)
random.seed(7)


def noise(size, scale, blur):
    """Smooth random field in 0..255, `scale` px per random sample."""
    w, h = max(2, size[0] // scale), max(2, size[1] // scale)
    small = Image.new('L', (w, h))
    small.putdata([random.randint(0, 255) for _ in range(w * h)])
    return small.resize(size, Image.BICUBIC).filter(ImageFilter.GaussianBlur(blur))


def dashed(d, p, q, fill, width, dash=26, gap=18):
    (x1, y1), (x2, y2) = p, q
    n = math.hypot(x2 - x1, y2 - y1)
    t = 0
    while t < n:
        a, b = t / n, min(t + dash, n) / n
        d.line([(x1 + (x2 - x1) * a, y1 + (y2 - y1) * a), (x1 + (x2 - x1) * b, y1 + (y2 - y1) * b)], fill=fill, width=width)
        t += dash + gap


def ellipse_pts(cx, cy, rx, ry, a0, a1, steps=180):
    return [(cx + rx * math.cos(a0 + (a1 - a0) * i / steps), cy + ry * math.sin(a0 + (a1 - a0) * i / steps)) for i in range(steps + 1)]


def dashed_path(d, pts, fill, width, every=6):
    for i in range(0, len(pts) - 1, every * 2):
        d.line(pts[i:i + every + 1], fill=fill, width=width)


def arrow(d, p, q, fill, width, head=34):
    d.line([p, q], fill=fill, width=width)
    ang = math.atan2(q[1] - p[1], q[0] - p[0])
    left = (q[0] - head * math.cos(ang - .38), q[1] - head * math.sin(ang - .38))
    right = (q[0] - head * math.cos(ang + .38), q[1] - head * math.sin(ang + .38))
    d.polygon([q, left, right], fill=fill)


def centred(d, xy, text, font, fill):
    l, t, r, b = d.textbbox((0, 0), text, font=font)
    d.text((xy[0] - (r - l) / 2, xy[1] - (b - t) / 2 - t), text, font=font, fill=fill)


# ——— Plate I: Fibonacci, the golden rectangle and friends, engraved on aged paper ———

def fibonacci_plate():
    paper = Image.new('RGB', (W, H), (236, 227, 207))
    # foxing and uneven tone, then a darker edge like an old leaf
    tone = noise((W, H), 70, 18).point(lambda v: int((v - 128) * .07))
    paper = ImageChops.add(paper, Image.merge('RGB', [tone] * 3), 1, 0)
    grain = Image.effect_noise((W, H), 22).point(lambda v: v // 10)
    paper = ImageChops.subtract(paper, Image.merge('RGB', [grain] * 3))
    edge = Image.new('L', (W, H), 0)
    ImageDraw.Draw(edge).rectangle([60, 60, W - 60, H - 60], fill=255)
    edge = edge.filter(ImageFilter.GaussianBlur(160))
    paper = Image.composite(paper, ImageChops.multiply(paper, Image.new('RGB', (W, H), (214, 198, 168))), edge)

    ink_c = (43, 40, 34)
    ink = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(ink)
    INK = 255
    # plate mark
    d.rectangle([150, 150, W - 150, H - 150], outline=INK, width=4)
    centred(d, (W / 2, 250), 'TAB. I.', serif(54), INK)

    # Fig. 1 — squares of 1, 1, 2, 3, 5, 8, 13 and the spiral through them
    u, x0, y0 = 88, 276, 380
    P = lambda x, y: (x0 + x * u, y0 + y * u)
    squares = [(0, 0, 13), (13, 0, 8), (16, 8, 5), (13, 10, 3), (13, 8, 2), (15, 8, 1), (15, 9, 1)]
    for x, y, s in squares:
        d.rectangle([*P(x, y), *P(x + s, y + s)], outline=INK, width=5)
    # hatch the square of five, as an engraver would
    x, y, s = 16, 8, 5
    for k in range(-s * u, s * u, 14):
        a = (max(0, k), max(0, -k)); b = (min(s * u, s * u + k), min(s * u, s * u - k))
        d.line([(x0 + x * u + a[0], y0 + y * u + a[1]), (x0 + x * u + b[0], y0 + y * u + b[1])], fill=110, width=2)
    arcs = [((13, 13), 13, 180, 270), ((13, 8), 8, 270, 360), ((16, 8), 5, 0, 90), ((16, 10), 3, 90, 180),
            ((15, 10), 2, 180, 270), ((15, 9), 1, 270, 360), ((15, 9), 1, 0, 90)]
    for (cx, cy), r, a0, a1 in arcs:
        c = P(cx, cy)
        d.arc([c[0] - r * u, c[1] - r * u, c[0] + r * u, c[1] + r * u], a0, a1, fill=INK, width=9)
    for (x, y, s), lab in zip(squares, ['13', '8', '5', '3', '2', '1', '1']):
        if s >= 2:
            cx, cy = P(x + s * .5, y + s * .5)
            centred(d, (cx + (s * u * .22 if s > 5 else 0), cy + (s * u * .25 if s > 5 else 0)), lab, italic(int(36 + s * 5)), INK)
    centred(d, (W / 2, y0 + 13 * u + 80), 'Fig. 1.', italic(44), INK)
    centred(d, (W / 2, y0 + 13 * u + 150), 'φ = (1 + √5) / 2 = 1,6180…', math_f(54), INK)

    # Fig. 2 — pentagram in a circle: the golden ratio again, in every crossing
    cx, cy, r = 560, 2230, 300
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=INK, width=5)
    pts = [(cx + r * math.cos(-math.pi / 2 + i * 2 * math.pi / 5), cy + r * math.sin(-math.pi / 2 + i * 2 * math.pi / 5)) for i in range(5)]
    d.polygon(pts, outline=INK, width=4)
    star = [pts[(i * 2) % 5] for i in range(5)]
    d.line(star + [star[0]], fill=INK, width=4, joint='curve')
    for i, (px, py) in enumerate(pts):
        d.ellipse([px - 8, py - 8, px + 8, py + 8], fill=INK)
        centred(d, (cx + (r + 46) * math.cos(-math.pi / 2 + i * 2 * math.pi / 5), cy + (r + 46) * math.sin(-math.pi / 2 + i * 2 * math.pi / 5)), 'ABCDE'[i], italic(40), INK)
    centred(d, (cx, cy + r + 120), 'Fig. 2.', italic(44), INK)

    # Fig. 3 — squares on the sides of a right triangle
    A, B, C = (1290, 2330), (1610, 2330), (1290, 2090)
    d.polygon([A, B, C], outline=INK, width=6)
    d.polygon([A, B, (B[0], B[1] + 320), (A[0], A[1] + 320)], outline=INK, width=4)
    d.polygon([A, C, (C[0] - 240, C[1]), (A[0] - 240, A[1])], outline=INK, width=4)
    d.polygon([B, C, (C[0] + 240, C[1] - 320), (B[0] + 240, B[1] - 320)], outline=INK, width=4)
    d.rectangle([A[0], A[1] - 36, A[0] + 36, A[1]], outline=INK, width=3)
    centred(d, (A[0] + 160, A[1] + 160), 'b²', italic(58), INK)
    centred(d, (A[0] - 120, A[1] - 120), 'a²', italic(58), INK)
    centred(d, (1650, 2010), 'c²', italic(58), INK)
    centred(d, (1600, 2760), 'Fig. 3.', italic(44), INK)

    # Fig. 4 — a sine, the shortest way to write a wave
    ax0, ax1, ay = 1960, 2210, 2470
    d.line([(ax0 - 20, ay), (ax1 + 20, ay)], fill=INK, width=3)
    d.line([(ax0, ay - 150), (ax0, ay + 150)], fill=INK, width=3)
    wave = [(ax0 + t, ay - 110 * math.sin(t / (ax1 - ax0) * 2 * math.pi)) for t in range(0, ax1 - ax0 + 1, 4)]
    d.line(wave, fill=INK, width=6, joint='curve')
    centred(d, (ax0 + 125, ay + 290), 'Fig. 4.', italic(44), INK)

    ink = ink.filter(ImageFilter.GaussianBlur(1.1))
    plate = Image.composite(Image.new('RGB', (W, H), ink_c), paper, ink)
    plate.resize(OUT, Image.LANCZOS).save('assets/img/lamina-fibonacci.jpg', quality=86, optimize=True, progressive=True)


# ——— Plate II: a cyanotype of a qubit ———

def bloch_plate():
    base = Image.new('RGB', (W, H), (10, 58, 108))
    mott = noise((W, H), 60, 16).point(lambda v: int((v - 128) * .13))
    base = ImageChops.add(base, Image.merge('RGB', [mott] * 3), 1, 0)
    grain = Image.effect_noise((W, H), 30).point(lambda v: v // 14)
    base = ImageChops.add(base, Image.merge('RGB', [grain] * 3), 1, -6)
    vign = Image.new('L', (W, H), 0)
    ImageDraw.Draw(vign).ellipse([-300, -200, W + 300, H + 200], fill=255)
    vign = vign.filter(ImageFilter.GaussianBlur(260))
    base = Image.composite(base, ImageChops.multiply(base, Image.new('RGB', (W, H), (150, 160, 175))), vign)

    light = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(light)
    L = 255
    cx, cy, R = 1200, 1180, 640

    # a faint glow inside the sphere, as if light had pooled on the paper
    glow = Image.new('L', (W, H), 0)
    ImageDraw.Draw(glow).ellipse([cx - R * .9, cy - R * .95, cx + R * .5, cy + R * .4], fill=46)
    glow = glow.filter(ImageFilter.GaussianBlur(160))

    d.ellipse([cx - R, cy - R, cx + R, cy + R], outline=L, width=8)
    # equator and one meridian: near halves drawn, far halves dashed
    d.line(ellipse_pts(cx, cy, R, R * .3, 0, math.pi), fill=L, width=6)
    dashed_path(d, ellipse_pts(cx, cy, R, R * .3, math.pi, 2 * math.pi), L, 4)
    d.line(ellipse_pts(cx, cy, R * .36, R, -math.pi / 2, math.pi / 2), fill=L, width=4)
    dashed_path(d, ellipse_pts(cx, cy, R * .36, R, math.pi / 2, 1.5 * math.pi), L, 3)
    # a latitude above the equator
    lat = .55
    d.line(ellipse_pts(cx, cy - R * lat, R * math.cos(math.asin(lat)), R * .3 * math.cos(math.asin(lat)), 0, math.pi), fill=170, width=3)

    # axes: z up to |0⟩, down to |1⟩; y to the right; x toward the viewer
    X = (-.52 * R, .40 * R)
    arrow(d, (cx, cy), (cx, cy - R - 150), L, 5)
    dashed(d, (cx, cy), (cx, cy + R + 110), L, 4)
    arrow(d, (cx, cy), (cx + R + 170, cy), L, 5)
    arrow(d, (cx, cy), (cx + X[0] * 1.45, cy + X[1] * 1.45), L, 5)
    f = math_f(78)
    centred(d, (cx, cy - R - 225), '|0⟩', f, L)
    centred(d, (cx, cy + R + 180), '|1⟩', f, L)
    centred(d, (cx + R + 225, cy), 'y', italic(70), L)
    centred(d, (cx + X[0] * 1.45 - 40, cy + X[1] * 1.45 + 50), 'x', italic(70), L)

    # the state |ψ⟩ at θ = 52°, φ = 38°
    th, ph = math.radians(52), math.radians(38)
    proj = lambda vx, vy, vz: (cx + vx * X[0] + vy * R, cy + vx * X[1] - vz * R)
    tip = proj(math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th))
    foot = proj(math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), 0)
    arrow(d, (cx, cy), tip, L, 10, head=46)
    d.ellipse([tip[0] - 16, tip[1] - 16, tip[0] + 16, tip[1] + 16], fill=L)
    dashed(d, tip, foot, L, 4, dash=18, gap=14)
    dashed(d, (cx, cy), foot, L, 4, dash=18, gap=14)
    centred(d, (tip[0] + 110, tip[1] - 50), '|ψ⟩', math_f(84), L)
    # θ between z and ψ, φ between x and the foot of ψ
    th_arc = [proj(math.sin(t) * math.cos(ph) * .32, math.sin(t) * math.sin(ph) * .32, math.cos(t) * .32) for t in [th * i / 40 for i in range(41)]]
    d.line(th_arc, fill=L, width=4)
    centred(d, (th_arc[20][0] - 46, th_arc[20][1] - 64), 'θ', italic(62), L)
    ph_arc = [proj(math.cos(p) * .3, math.sin(p) * .3, 0) for p in [ph * i / 40 for i in range(41)]]
    d.line(ph_arc, fill=L, width=4)
    centred(d, (ph_arc[20][0] + 10, ph_arc[20][1] + 62), 'φ', italic(62), L)
    centred(d, (cx - R - 40, cy + R + 40), 'Fig. 1.', italic(46), L)

    # Fig. 2 — two qubits entangled: Hadamard, then CNOT, then measure
    y1, y2, xa, xb = 2300, 2520, 430, 1990
    for y, lab in ((y1, '|0⟩'), (y2, '|0⟩')):
        d.line([(xa, y), (xb, y)], fill=L, width=5)
        centred(d, (xa - 95, y), lab, math_f(64), L)
    d.rectangle([660, y1 - 70, 800, y1 + 70], fill=(0), outline=L, width=6)
    centred(d, (730, y1 + 4), 'H', serif(76), L)
    d.ellipse([1110 - 20, y1 - 20, 1110 + 20, y1 + 20], fill=L)
    d.line([(1110, y1), (1110, y2 + 52)], fill=L, width=5)
    d.ellipse([1110 - 52, y2 - 52, 1110 + 52, y2 + 52], outline=L, width=5)
    d.line([(1110 - 52, y2), (1110 + 52, y2)], fill=L, width=5)
    for y in (y1, y2):
        d.rectangle([1520, y - 70, 1690, y + 70], fill=0, outline=L, width=6)
        d.arc([1545, y - 30, 1665, y + 90], 200, 340, fill=L, width=5)
        d.line([(1605, y + 30), (1650, y - 45)], fill=L, width=5)
    centred(d, (W / 2, 2720), 'Fig. 2.', italic(46), L)
    # the hand-written name in the corner, like a specimen label
    d.text((1430, 2780), '|ψ⟩ = α|0⟩ + β|1⟩', font=math_f(66), fill=L)

    light = light.filter(ImageFilter.GaussianBlur(1.6))
    light = ImageChops.lighter(light.point(lambda v: int(v * .93)), glow)
    plate = Image.composite(Image.new('RGB', (W, H), (232, 240, 244)), base, light)
    plate.resize(OUT, Image.LANCZOS).save('assets/img/cianotipia-bloch.jpg', quality=86, optimize=True, progressive=True)


fibonacci_plate()
bloch_plate()
print('ok')

