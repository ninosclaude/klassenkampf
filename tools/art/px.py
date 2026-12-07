"""Tiny pixel-art toolkit: palette-indexed layers, shape primitives, auto-outline.

Every part of a figure is drawn into its own Layer, outlined in black, then
composited.  That gives the bold NES-style outlines *between* overlapping parts
(glove over face, arm over torso) for free.

Coordinates are local to an anchor (0,0) = feet / bottom-center.
"""
import math
import numpy as np
from PIL import Image

# ---------------------------------------------------------------- palette
# Limited, NES-flavoured, flat.  One char per colour so poses stay readable.
PAL = {
    '.': None,                # transparent
    'K': (0, 0, 0),           # outline / black
    'W': (252, 252, 252),     # white (beard, snow, trim)
    'L': (188, 188, 188),     # light grey (beard shade)
    'D': (116, 116, 116),     # mid grey
    'H': (44, 40, 60),        # near-black hair / shoes (reads as dark, not outline)
    'R': (216, 40, 0),        # red (hat, gloves, trunks)
    'r': (136, 20, 0),        # dark red
    'S': (252, 188, 148),     # skin
    's': (204, 116, 76),      # skin shade
    'Y': (248, 184, 0),       # gold
    'y': (172, 112, 0),       # dark gold
    'P': (120, 68, 220),      # purple
    'p': (64, 32, 140),       # dark purple
    'G': (0, 168, 0),         # green
    'g': (0, 88, 0),          # dark green
    'C': (60, 188, 252),      # light blue / glint
    'B': (0, 88, 248),        # blue
    'N': (16, 28, 80),        # navy (night / HUD band)
    'n': (32, 52, 120),       # crowd navy
    'F': (40, 80, 168),       # ring floor (calm flat blue)
    'f': (52, 96, 188),       # ring floor edge highlight
    'O': (120, 72, 24),       # brown
    'o': (172, 116, 60),      # light brown
    'c': (152, 104, 88),      # crowd faces (muted skin)
    'M': (252, 116, 180),     # pink (mouth inside, cheeks)
    'X': (228, 0, 20),        # logo red (hosts' logo, slightly purer than R)
    'V': (124, 0, 156),       # logo purple
}
KEYS = list(PAL.keys())
IDX = {k: i for i, k in enumerate(KEYS)}
RGBA = np.zeros((len(KEYS), 4), dtype=np.uint8)
for k, i in IDX.items():
    if PAL[k] is not None:
        RGBA[i] = (*PAL[k], 255)
T = 0
K = IDX['K']


class Layer:
    """Palette-indexed canvas with an anchor-relative coordinate system."""

    def __init__(self, w, h, ax, ay, S=1.0):
        self.a = np.zeros((h, w), dtype=np.uint8)
        self.ax, self.ay = ax, ay  # array position of local (0,0)
        self.S = S                 # geometry scale: shapes are *drawn* bigger, never pixel-doubled

    @classmethod
    def like(cls, other):
        return cls(other.a.shape[1], other.a.shape[0], other.ax, other.ay, other.S)

    # -- raw pixel ops (pixel coords relative to anchor, unscaled)
    def _set(self, X, Y, c):
        X, Y = int(X) + self.ax, int(Y) + self.ay
        if 0 <= Y < self.a.shape[0] and 0 <= X < self.a.shape[1]:
            self.a[Y, X] = IDX[c]

    def _rect(self, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self._set(x, y, c)

    def _ell(self, cx, cy, rx, ry, c):
        if rx <= 0 or ry <= 0:
            return
        for y in range(int(math.floor(cy - ry)) - 1, int(math.ceil(cy + ry)) + 2):
            for x in range(int(math.floor(cx - rx)) - 1, int(math.ceil(cx + rx)) + 2):
                if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0:
                    self._set(x, y, c)

    # -- primitives in design coords (scaled by S)
    def _cell(self, v):
        return int(math.floor(v * self.S + 1e-6))

    def px(self, x, y, c):
        if self.S == 1:
            self._set(round(x), round(y), c)
            return
        x, y = round(x), round(y)
        x0, y0 = self._cell(x), self._cell(y)
        x1, y1 = max(x0, self._cell(x + 1) - 1), max(y0, self._cell(y + 1) - 1)
        self._rect(x0, y0, x1, y1, c)

    def rect(self, x0, y0, x1, y1, c):
        x0, x1 = sorted((int(round(x0)), int(round(x1))))
        y0, y1 = sorted((int(round(y0)), int(round(y1))))
        if self.S == 1:
            self._rect(x0, y0, x1, y1, c)
            return
        self._rect(self._cell(x0), self._cell(y0),
                   max(self._cell(x0), self._cell(x1 + 1) - 1),
                   max(self._cell(y0), self._cell(y1 + 1) - 1), c)

    def ell(self, cx, cy, rx, ry, c):
        S = self.S
        self._ell(cx * S, cy * S, rx * S, ry * S, c)

    def poly(self, pts, c):
        S = self.S
        pts = [(p[0] * S, p[1] * S) for p in pts]
        xs = [p[0] for p in pts]
        ys = [p[1] for p in pts]
        for y in range(int(math.floor(min(ys))), int(math.ceil(max(ys))) + 1):
            for x in range(int(math.floor(min(xs))), int(math.ceil(max(xs))) + 1):
                if _inside(x, y, pts):
                    self._set(x, y, c)

    def line(self, x0, y0, x1, y1, c, w=1):
        S = self.S
        x0, y0, x1, y1 = x0 * S, y0 * S, x1 * S, y1 * S
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1):
            t = i / max(n, 1)
            x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
            if w <= 1:
                self._set(round(x), round(y), c)
            else:
                self._ell(x, y, w * S / 2, w * S / 2, c)

    def text(self, s, x, y, c, scale=1, spacing=1):
        """Draw text with the 5x7 font, top-left at (x,y).  Pixel coords, never geometry-scaled."""
        cx = x
        for ch in s:
            g = FONT.get(ch, FONT['?'])
            for gy, row in enumerate(g):
                for gx, v in enumerate(row):
                    if v == '#':
                        self._rect(cx + gx * scale, y + gy * scale,
                                   cx + gx * scale + scale - 1, y + gy * scale + scale - 1, c)
            cx += (5 + spacing) * scale

    # -- whole-layer ops
    def outline(self, c='K', diag=False):
        a = self.a
        filled = a != T
        m = np.zeros_like(filled)
        m[1:, :] |= filled[:-1, :]
        m[:-1, :] |= filled[1:, :]
        m[:, 1:] |= filled[:, :-1]
        m[:, :-1] |= filled[:, 1:]
        if diag:
            m[1:, 1:] |= filled[:-1, :-1]
            m[:-1, :-1] |= filled[1:, 1:]
            m[1:, :-1] |= filled[:-1, 1:]
            m[:-1, 1:] |= filled[1:, :-1]
        a[m & ~filled] = IDX[c]
        return self

    def paste(self, other, dx=0, dy=0):
        """Composite other on top (non-transparent pixels win)."""
        oh, ow = other.a.shape
        for_y0 = self.ay - other.ay + dy
        for_x0 = self.ax - other.ax + dx
        ys, xs = np.nonzero(other.a)
        Y, X = ys + for_y0, xs + for_x0
        ok = (Y >= 0) & (Y < self.a.shape[0]) & (X >= 0) & (X < self.a.shape[1])
        self.a[Y[ok], X[ok]] = other.a[ys[ok], xs[ok]]
        return self

    def recolor(self, mapping):
        out = self.a.copy()
        for src, dst in mapping.items():
            out[self.a == IDX[src]] = IDX[dst]
        self.a = out
        return self

    def copy(self):
        l = Layer.like(self)
        l.a = self.a.copy()
        return l

    def flipx(self):
        """Mirror around the anchor column."""
        h, w = self.a.shape
        l = Layer(w, h, w - 1 - self.ax, self.ay)
        l.a = self.a[:, ::-1].copy()
        return l

    def rot90(self, k=1):
        """Rotate around the anchor (used for lying-on-the-floor frames)."""
        h, w = self.a.shape
        l = Layer(1, 1, 0, 0)
        l.a = np.rot90(self.a, k).copy()
        # anchor follows the rotation
        x, y = self.ax, self.ay
        for _ in range(k % 4):
            x, y = y, (w - 1 - x)
            h, w = w, h
        l.ax, l.ay = x, y
        return l

    def bbox(self):
        ys, xs = np.nonzero(self.a)
        if len(xs) == 0:
            return None
        return xs.min(), ys.min(), xs.max(), ys.max()

    def to_image(self):
        return Image.fromarray(RGBA[self.a], 'RGBA')


def _inside(x, y, pts):
    x += 0.5
    y += 0.5
    ins = False
    n = len(pts)
    j = n - 1
    for i in range(n):
        xi, yi = pts[i]
        xj, yj = pts[j]
        if (yi > y) != (yj > y):
            if x < (xj - xi) * (y - yi) / (yj - yi) + xi:
                ins = not ins
        j = i
    return ins


def part(base, draw, outline=True):
    """Draw a part on a fresh layer (callback gets the layer), outline, return it."""
    l = Layer.like(base)
    draw(l)
    if outline:
        l.outline()
    return l


def whiten(layer, keep_outline=True):
    """Hit-flash: every coloured pixel becomes white."""
    l = layer.copy()
    m = (l.a != T) & (l.a != K)
    l.a[m] = IDX['W']
    return l


def anchored_frame(layer, pad=1):
    """Crop to content but keep the anchor exactly at bottom-center.

    Returns (PIL image, w, h).  Width is symmetric around the anchor column,
    the bottom row is the anchor row (feet line), so the consumer draws at
    (anchorX - w/2, anchorY - h).
    """
    x0, y0, x1, y1 = layer.bbox()
    half = max(layer.ax - x0, x1 - layer.ax) + pad
    top = min(y0, layer.ay) - pad
    bottom = max(layer.ay, y1)  # content below the feet line (shouldn't happen) is kept
    # make width even with anchor between the two middle columns: [ax-half, ax+half)
    left, right = layer.ax - half, layer.ax + half  # exclusive right
    h, w = layer.a.shape
    out = np.zeros((layer.ay + 1 - top, right - left), dtype=np.uint8)
    for yy in range(top, layer.ay + 1):
        if 0 <= yy < h:
            for_x0 = max(left, 0)
            for_x1 = min(right, w)
            out[yy - top, for_x0 - left:for_x1 - left] = layer.a[yy, for_x0:for_x1]
    img = Image.fromarray(RGBA[out], 'RGBA')
    return img, out.shape[1], out.shape[0]


def reanchor_floor(layer):
    """For lying/rotated frames: anchor = bottom-center of the content."""
    x0, y0, x1, y1 = layer.bbox()
    layer.ax, layer.ay = (x0 + x1 + 1) // 2, y1
    return layer


def pack(frames, max_w=1024, gap=2):
    """Shelf-pack {name: PIL.Image} -> (sheet, {name: rect})."""
    items = sorted(frames.items(), key=lambda kv: -kv[1].size[1])
    x = y = shelf_h = 0
    rects = {}
    for name, im in items:
        w, h = im.size
        if x + w > max_w:
            x, y, shelf_h = 0, y + shelf_h + gap, 0
        rects[name] = (x, y, w, h)
        x += w + gap
        shelf_h = max(shelf_h, h)
    W = max_w
    H = y + shelf_h
    sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for name, im in frames.items():
        x, y, w, h = rects[name]
        sheet.paste(im, (x, y))
    # trim unused width
    used_w = max(r[0] + r[2] for r in rects.values())
    sheet = sheet.crop((0, 0, used_w, H))
    return sheet, rects


# ---------------------------------------------------------------- 5x7 font
_F = {
    'A': [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    'B': ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
    'C': [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
    'D': ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
    'E': ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
    'F': ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
    'G': [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".####"],
    'H': ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    'I': [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
    'J': ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
    'K': ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
    'L': ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
    'M': ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
    'N': ["#...#", "#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#"],
    'O': [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    'P': ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
    'Q': [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
    'R': ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
    'S': [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
    'T': ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
    'U': ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    'V': ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
    'W': ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
    'X': ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
    'Y': ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
    'Z': ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
    'Ä': [".#.#.", ".###.", "#...#", "#...#", "#####", "#...#", "#...#"],
    'Ö': [".#.#.", ".###.", "#...#", "#...#", "#...#", "#...#", ".###."],
    'Ü': [".#.#.", ".....", "#...#", "#...#", "#...#", "#...#", ".###."],
    'ß': [".##..", "#..#.", "#..#.", "#.##.", "#...#", "#...#", "#.##."],
    '0': [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
    '1': ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
    '2': [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
    '3': ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
    '4': ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
    '5': ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
    '6': [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
    '7': ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
    '8': [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
    '9': [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
    '.': [".....", ".....", ".....", ".....", ".....", "..#..", "....."],
    ',': [".....", ".....", ".....", ".....", ".....", "..#..", ".#..."],
    '!': ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
    '?': [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
    ':': [".....", "..#..", ".....", ".....", ".....", "..#..", "....."],
    ';': [".....", "..#..", ".....", ".....", ".....", "..#..", ".#..."],
    '-': [".....", ".....", ".....", ".###.", ".....", ".....", "....."],
    '+': [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
    '=': [".....", ".....", "#####", ".....", "#####", ".....", "....."],
    "'": ["..#..", "..#..", ".....", ".....", ".....", ".....", "....."],
    '"': [".#.#.", ".#.#.", ".....", ".....", ".....", ".....", "....."],
    '/': ["....#", "....#", "...#.", "..#..", ".#...", "#....", "#...."],
    '(': ["...#.", "..#..", ".#...", ".#...", ".#...", "..#..", "...#."],
    ')': [".#...", "..#..", "...#.", "...#.", "...#.", "..#..", ".#..."],
    '·': [".....", ".....", ".....", "..#..", ".....", ".....", "....."],
    '€': ["..###", ".#...", "####.", ".#...", "####.", ".#...", "..###"],
    '*': [".....", "#.#.#", ".###.", "#####", ".###.", "#.#.#", "....."],
    '%': ["##..#", "##..#", "...#.", "..#..", ".#...", "#..##", "#..##"],
    '>': ["#....", ".#...", "..#..", "...#.", "..#..", ".#...", "#...."],
    '<': ["....#", "...#.", "..#..", ".#...", "..#..", "...#.", "....#"],
    '#': [".#.#.", ".#.#.", "#####", ".#.#.", "#####", ".#.#.", ".#.#."],
    '&': [".##..", "#..#.", "#.#..", ".#...", "#.#.#", "#..#.", ".##.#"],
    ' ': ["....."] * 7,
}
FONT = _F
FONT_CHARS = ''.join(_F.keys())
