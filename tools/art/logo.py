"""Pixel adaptation of the hosts' own logo 'Die Linke Unterschleißheim'
(reference: docs/references/die-linke-unterschleissheim-logo.jpg, approved by the hosts).

Recognisable parts kept: slanted red bar with heavy white 'Die Linke', the white
arrow over the i, purple block bottom-right with 'Unterschleißheim'.
Built from shapes + thresholded type, never a downscaled bitmap.

  logo_big()   ~120x44  title screen
  logo_small() ~72x24   ring wall plates, result screen
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from px import Layer, IDX

BLACK_TTF = '/usr/share/fonts/noto/NotoSans-Black.ttf'
LOGO_RED, LOGO_PURPLE = 'X', 'V'

# hand-pixeled small lowercase for 'Unterschleißheim' (cap/ascender 5, x-height 3)
SMALL5 = {
    'U': ["#.#", "#.#", "#.#", "#.#", "###"],
    'n': ["...", "...", "##.", "#.#", "#.#"],
    't': [".#.", "###", ".#.", ".#.", ".##"],
    'e': ["...", "...", "###", "#..", "###"],   # tiny e: open mouth
    'r': ["..", "..", "##", "#.", "#."],
    's': ["...", "...", ".##", ".#.", "##."],
    'c': ["...", "...", "###", "#..", "###"],
    'h': ["#..", "#..", "##.", "#.#", "#.#"],
    'l': ["#", "#", "#", "#", "#"],
    'i': ["#", ".", "#", "#", "#"],
    'ß': ["##.", "#.#", "##.", "#.#", "##."],
    'm': [".....", ".....", "####.", "#.#.#", "#.#.#"],
}
SMALL5['e'] = ["...", "...", "###", "##.", "###"]

# a little larger version for the big logo (ascender 7, x-height 5)
SMALL7 = {
    'U': ["#..#", "#..#", "#..#", "#..#", "#..#", "#..#", ".##."],
    'n': ["...", "...", "##.", "#.#", "#.#", "#.#", "#.#"],
    't': [".#.", ".#.", "###", ".#.", ".#.", ".#.", "..#"],
    'e': ["...", "...", ".#.", "#.#", "###", "#..", ".##"],
    'r': ["..", "..", "##", "#.", "#.", "#.", "#."],
    's': ["...", "...", ".##", "#..", ".#.", "..#", "##."],
    'c': ["...", "...", ".##", "#..", "#..", "#..", ".##"],
    'h': ["#..", "#..", "##.", "#.#", "#.#", "#.#", "#.#"],
    'l': ["#", "#", "#", "#", "#", "#", "#"],
    'i': ["#", ".", "#", "#", "#", "#", "#"],
    'ß': [".#.", "#.#", "#.#", "##.", "#.#", "#.#", "##."],
    'm': [".....", ".....", "####.", "#.#.#", "#.#.#", "#.#.#", "#.#.#"],
}


HEAVY8 = {  # hand-pixeled heavy face for the small logo (cap 8, x-height 6, stroke 2)
    'D': ["#####.", "##..##", "##..##", "##..##", "##..##", "##..##", "##..##", "#####."],
    'i': ["##", "..", "##", "##", "##", "##", "##", "##"],
    'e': ["......", "......", ".####.", "##..##", "######", "##....", "##...#", ".####."],
    'L': ["##...", "##...", "##...", "##...", "##...", "##...", "##...", "#####"],
    '\u0131': ["..", "..", "##", "##", "##", "##", "##", "##"],
    'n': [".....", ".....", "####.", "##.##", "##.##", "##.##", "##.##", "##.##"],
    'k': ["##...", "##...", "##.##", "####.", "###..", "####.", "##.##", "##.##"],
    ' ': ["..", "..", "..", "..", "..", "..", "..", ".."],
}


def small_text_mask(txt, glyphs, gap=1):
    h = len(next(iter(glyphs.values())))
    cols = []
    for i, ch in enumerate(txt):
        g = glyphs[ch]
        w = len(g[0])
        block = np.array([[c == '#' for c in row] for row in g], dtype=bool)
        cols.append(block)
        if i < len(txt) - 1:
            cols.append(np.zeros((h, gap), dtype=bool))
    return np.concatenate(cols, axis=1)


def heavy_text_mask(txt, cap, ss=8):
    """Render with Noto Sans Black at ss x size, box-downsample, threshold -> crisp 1-bit."""
    font = ImageFont.truetype(BLACK_TTF, 100)
    capbox = font.getbbox('H')
    cap100 = capbox[3] - capbox[1]
    size = int(round(100 * cap * ss / cap100))
    font = ImageFont.truetype(BLACK_TTF, size)
    bbox = font.getbbox(txt)
    W = bbox[2] - bbox[0] + 2 * ss
    Hh = cap * ss + 2 * ss
    im = Image.new('L', (W, Hh), 0)
    d = ImageDraw.Draw(im)
    top = font.getbbox('H')[1]
    d.text((ss - bbox[0], ss - top), txt, font=font, fill=255)
    small = im.resize((W // ss, Hh // ss), Image.BOX)
    m = np.array(small) >= 118
    ys, xs = np.nonzero(m)
    m = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    # positions of each glyph start (for placing the arrow over the dotless i)
    starts = []
    for i in range(len(txt)):
        starts.append(font.getlength(txt[:i]) / ss - (bbox[0] / ss) - xs.min() + 1)
    return m, starts


def shear_paste(layer, mask, x0, base_y, slope, color):
    """Paste mask so that its bottom row sits on base_y - slope*x (column-wise shear)."""
    h, w = mask.shape
    for cx in range(w):
        X = x0 + cx
        off = int(round(slope * X))
        for cy in range(h):
            if mask[cy, cx]:
                Y = base_y - (h - 1 - cy) - off
                if 0 <= Y < layer.a.shape[0] and 0 <= X < layer.a.shape[1]:
                    layer.a[Y, X] = IDX[color]


def paste_mask(layer, mask, x0, y0, color):
    ys, xs = np.nonzero(mask)
    layer.a[ys + y0, xs + x0] = IDX[color]


def _logo(W, H, bar_left_bottom, bar_thick, rise, red_right, purple_x, purple_top,
          cap, sub_glyphs, sub_right_pad, sub_bottom_pad, arrow_len, sub_text=True):
    l = Layer(W + 2, H + 2, 1, 1)
    slope = rise / red_right
    # purple block (behind)
    l._rect(purple_x, purple_top, W - 1, H - 1, LOGO_PURPLE)
    # red slanted bar
    yb = bar_left_bottom
    l.poly([(0, yb - bar_thick), (red_right, yb - bar_thick - rise),
            (red_right, yb - rise), (0, yb)], LOGO_RED)
    # 'Die Lınke' (dotless i, the arrow replaces the dot)
    txt = 'Die Lınke'
    m, starts = heavy_text_mask(txt, cap)
    tw = m.shape[1]
    x0 = max(2, int(round((red_right - tw) / 2)))
    margin = int(round((bar_thick - cap) / 2))
    base = yb - margin - 1
    shear_paste(l, m, x0, base, slope, 'W')
    # arrow over the ı: hand-pixeled fat triangle pointing up-right (paper-plane tip),
    # bottom-left corner sits just above the stem, clipped to the red bar
    ix = x0 + int(round(starts[5])) + 1  # index 5 = the dotless i in 'Die Lınke'
    # measure the real top of the dotless-i stem (x-height, not cap height) in the pasted text
    col = l.a[:, ix + l.ax]
    stem_top = int(np.nonzero(col == IDX['W'])[0].min()) - l.ay
    ARROW = (["......#", ".....##", "....###", "...####", "..###..", ".##....", "#......"]
             if arrow_len >= 7 else [".....#", "...###", "..###.", ".##...", "#....."])
    ah = len(ARROW)
    ay0 = stem_top - 1 - ah
    for r, row in enumerate(ARROW):
        for c, v in enumerate(row):
            if v == '#':
                X, Y = ix - 1 + c, ay0 + r
                red_top = yb - bar_thick - slope * X
                if Y > red_top:
                    l._set(X, Y, 'W')
    # 'Unterschleißheim'
    if sub_text:   # the mini logo keeps the purple block without lettering (illegible at 5 px)
        sm = small_text_mask('Unterschleißheim', sub_glyphs)
        sx = W - sub_right_pad - sm.shape[1]
        sy = H - sub_bottom_pad - sm.shape[0]
        paste_mask(l, sm, sx + 1, sy + 1, 'W')
    # bold outer outline only (freigestellt on any background)
    filled = l.a != 0
    out = np.zeros_like(filled)
    out[1:, :] |= filled[:-1, :]; out[:-1, :] |= filled[1:, :]
    out[:, 1:] |= filled[:, :-1]; out[:, :-1] |= filled[:, 1:]
    l.a[out & ~filled] = IDX['K']
    return l


def logo_big():
    return _logo(W=112, H=38, bar_left_bottom=33, bar_thick=24, rise=13, red_right=100,
                 purple_x=24, purple_top=16, cap=12, sub_glyphs=SMALL7,
                 sub_right_pad=4, sub_bottom_pad=1, arrow_len=7)


def logo_small():
    # purple block without lettering: shape + colour carry the recognition at this size
    return _logo(W=70, H=24, bar_left_bottom=20, bar_thick=16, rise=7, red_right=60,
                 purple_x=14, purple_top=10, cap=8, sub_glyphs=SMALL5,
                 sub_right_pad=3, sub_bottom_pad=1, arrow_len=5, sub_text=False)


def logo_ring():
    """Ring banner (wave 7b): like the launch-screen logo, 'Unterschleißheim' inside the purple box."""
    return _logo(W=86, H=32, bar_left_bottom=22, bar_thick=18, rise=8, red_right=76,
                 purple_x=16, purple_top=12, cap=10, sub_glyphs=SMALL7,
                 sub_right_pad=3, sub_bottom_pad=1, arrow_len=5)
