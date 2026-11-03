"""Render Callback Desk PWA icons: white handset + due dot on the app's teal."""
import os, re, sys
from PIL import Image, ImageDraw

OUT = sys.argv[1]
TEAL = (11, 110, 112, 255)      # --accent (light theme)
DOT = (76, 194, 192, 255)       # --accent (dark theme)
WHITE = (255, 255, 255, 255)
SS = 4                          # supersampling factor

# Material "call" glyph (Apache 2.0), 24x24 viewBox.
PATH = ("M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97"
        "c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02"
        "-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99"
        " 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z")


def path_points(d, steps=24):
    toks = re.findall(r"[MmLlHhVvCcZz]|-?(?:\d+\.\d*|\.\d+|\d+)", d)
    pts, i, cmd, x, y = [], 0, None, 0.0, 0.0
    def num():
        nonlocal i
        v = float(toks[i]); i += 1; return v
    while i < len(toks):
        if toks[i].isalpha():
            cmd = toks[i]; i += 1
            if cmd in "Zz":
                continue
        rel = cmd.islower()
        c = cmd.upper()
        if c in "ML":
            nx, ny = num(), num()
            x, y = (x + nx, y + ny) if rel else (nx, ny)
            pts.append((x, y))
            if cmd == "M": cmd = "L"
            if cmd == "m": cmd = "l"
        elif c == "H":
            v = num(); x = x + v if rel else v; pts.append((x, y))
        elif c == "V":
            v = num(); y = y + v if rel else v; pts.append((x, y))
        elif c == "C":
            a = [num() for _ in range(6)]
            if rel:
                a = [a[0] + x, a[1] + y, a[2] + x, a[3] + y, a[4] + x, a[5] + y]
            x0, y0 = x, y
            for s in range(1, steps + 1):
                t = s / steps; u = 1 - t
                px = u**3 * x0 + 3 * u * u * t * a[0] + 3 * u * t * t * a[2] + t**3 * a[4]
                py = u**3 * y0 + 3 * u * u * t * a[1] + 3 * u * t * t * a[3] + t**3 * a[5]
                pts.append((px, py))
            x, y = a[4], a[5]
    return pts


GLYPH = path_points(PATH)


def icon(size, glyph_frac, rounded, transparent):
    S = size * SS
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0) if transparent else TEAL)
    d = ImageDraw.Draw(img)
    if rounded:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=TEAL)
    # Glyph spans x,y in [3,21] of 24 units; centre it, nudged a little down-left
    # so the due dot sits in the top-right without crowding.
    g = S * glyph_frac / 18.0
    ox = S / 2 - 12 * g - S * 0.02
    oy = S / 2 - 12 * g + S * 0.02
    d.polygon([(ox + px * g, oy + py * g) for px, py in GLYPH], fill=WHITE)
    r = S * glyph_frac * 0.17
    cx, cy = ox + 19.0 * g, oy + 5.0 * g
    d.ellipse([cx - r * 1.35, cy - r * 1.35, cx + r * 1.35, cy + r * 1.35], fill=TEAL)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=DOT)
    return img.resize((size, size), Image.LANCZOS)


os.makedirs(OUT, exist_ok=True)
icon(192, 0.58, True, True).save(os.path.join(OUT, "icon-192.png"), optimize=True)
icon(512, 0.58, True, True).save(os.path.join(OUT, "icon-512.png"), optimize=True)
# Maskable: full bleed, glyph inside the 80% safe circle.
icon(512, 0.46, False, False).save(os.path.join(OUT, "icon-maskable-512.png"), optimize=True)
# iOS rounds the corners itself and ignores transparency.
icon(180, 0.52, False, False).convert("RGB").save(os.path.join(OUT, "apple-touch-icon.png"), optimize=True)
icon(32, 0.66, True, True).save(os.path.join(OUT, "favicon-32.png"), optimize=True)
print("ok")
