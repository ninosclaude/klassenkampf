"""Wave 7: on-screen retro gamepad for touch play (hidden by dev.build when a real pad connects).

In the spirit of a 1987 8-bit pad, but our own: light-grey case, black faceplate, grey
stripes, cross D-pad, SELECT/START pills, round red B/A.  NO Nintendo logo or lettering;
own branding = red 'KLASSEN KAMPF' + a small red star.

The pad is split into two narrow wings for the iPad side docks (38 logical px wide =
152 CSS px at 4x).  Everything is 1x pixel art; dev.build scales by an integer factor.

  controller.png / controller.json   wings, parts with idle + pressed frames, hit rects
  btn9.png, btn9-primary.png, btn9-down.png   9-slice frames for the HTML overlay buttons,
      pre-scaled 4x (48x48, slice 16) for CSS border-image
"""
import numpy as np
from PIL import Image
from px import Layer, IDX, pack

WW, WH = 38, 132        # wing size (logical px)
FACE_Y = (32, 126)      # black faceplate rows

# tiny 3x5 caps for the pad labels (only the letters we need)
TINY = {
    'A': ["###", "#.#", "###", "#.#", "#.#"], 'B': ["##.", "#.#", "##.", "#.#", "##."],
    'C': ["###", "#..", "#..", "#..", "###"], 'E': ["###", "#..", "##.", "#..", "###"],
    'F': ["###", "#..", "##.", "#..", "#.."], 'K': ["#.#", "#.#", "##.", "#.#", "#.#"],
    'L': ["#..", "#..", "#..", "#..", "###"], 'M': ["#...#", "##.##", "#.#.#", "#...#", "#...#"],
    'N': ["##.", "#.#", "#.#", "#.#", "#.#"], 'O': ["###", "#.#", "#.#", "#.#", "###"],
    'P': ["###", "#.#", "###", "#..", "#.."], 'R': ["##.", "#.#", "##.", "#.#", "#.#"],
    'S': ["###", "#..", "###", "..#", "###"], 'T': ["###", ".#.", ".#.", ".#.", ".#."],
    'U': ["#.#", "#.#", "#.#", "#.#", "###"], ' ': ["..", "..", "..", "..", ".."],
}


def tiny(l, s, x, y, c):
    for ch in s:
        g = TINY[ch]
        for gy, row in enumerate(g):
            for gx, v in enumerate(row):
                if v == '#':
                    l._set(x + gx, y + gy, c)
        x += len(g[0]) + 1


def tiny_w(s):
    return sum(len(TINY[ch][0]) + 1 for ch in s) - 1


def L(w, h):
    return Layer(w, h, 0, 0)


def rrect(l, x0, y0, x1, y1, c, r=1):
    l._rect(x0 + r, y0, x1 - r, y1, c)
    l._rect(x0, y0 + r, x1, y1 - r, c)


def outline(l):
    a = l.a
    f = a != 0
    m = np.zeros_like(f)
    m[1:, :] |= f[:-1, :]; m[:-1, :] |= f[1:, :]; m[:, 1:] |= f[:, :-1]; m[:, :-1] |= f[:, 1:]
    a[m & ~f] = IDX['K']


# ------------------------------------------------------------------ wings
def wing(side):
    l = L(WW, WH)
    rrect(l, 1, 1, WW - 2, WH - 2, 'L', r=3)              # light-grey case
    l._rect(2, WH - 4, WW - 3, WH - 3, 'D')               # case bottom shade
    l._rect(3, 2, WW - 4, 2, 'W')                          # top highlight
    outline(l)
    f0, f1 = FACE_Y
    l._rect(2, f0, WW - 3, f1, 'H')                        # faceplate
    l._rect(2, f0, WW - 3, f0, 'K'); l._rect(2, f1, WW - 3, f1, 'K')
    l._rect(2, f0, 2, f1, 'K'); l._rect(WW - 3, f0, WW - 3, f1, 'K')
    # grey stripes (behind SELECT/START), like the classic pad, but our own proportions
    for y in (84, 88, 92):
        l._rect(5, y, WW - 6, y + 1, 'D')
    if side == 'left':                                     # branding on the case
        for i, word in enumerate(('KLASSEN', 'KAMPF')):
            tiny(l, word, (WW - tiny_w(word)) // 2, 17 + i * 7, 'X')
    else:
        star(l, WW // 2, 23, 'X')
    return l


def star(l, cx, cy, c):
    rows = ["...#...", "...#...", "#######", ".#####.", "..###..", ".##.##.", "##...##"]
    for y, row in enumerate(rows):
        for x, v in enumerate(row):
            if v == '#':
                l._set(cx - 3 + x, cy - 4 + y, c)


# ------------------------------------------------------------------ parts
DP = 33          # D-pad size, arms 11 wide (44 CSS px at 4x)


def dpad(pressed=None):
    l = L(DP, DP)
    a, b = 11, 21                                          # arm band
    l._rect(a, 0, b, DP - 1, 'K'); l._rect(0, a, DP - 1, b, 'K')
    l._rect(a + 1, 1, b - 1, DP - 2, 'H'); l._rect(1, a + 1, DP - 2, b - 1, 'H')
    # top-left highlight on every arm (plastic sheen)
    l._rect(a + 1, 1, b - 1, 1, 'D'); l._rect(1, a + 1, 1, b - 1, 'D')
    l._rect(1, a + 1, a, a + 1, 'D'); l._rect(b, a + 1, DP - 2, a + 1, 'D')
    l._rect(a + 1, DP - 2, b - 1, DP - 2, 'K'); l._rect(DP - 2, a + 1, DP - 2, b - 1, 'K')
    # embossed arrows
    m = DP // 2
    for d, (x, y, dx, dy) in {'up': (m, 3, 0, 1), 'down': (m, DP - 4, 0, -1),
                             'left': (3, m, 1, 0), 'right': (DP - 4, m, -1, 0)}.items():
        c = 'R' if d == pressed else 'D'
        for i in range(3):
            for j in range(-i, i + 1):
                l._set(x + dx * i + dy * j, y + dy * i + dx * j, c)
    l.ell(m, m, 3, 3, 'K'); l._set(m, m, 'H')            # centre dimple
    if pressed:                                             # pressed arm sinks: darker + shadow
        box = {'up': (a + 1, 1, b - 1, a - 1), 'down': (a + 1, b + 1, b - 1, DP - 2),
               'left': (1, a + 1, a - 1, b - 1), 'right': (b + 1, a + 1, DP - 2, b - 1)}[pressed]
        x0, y0, x1, y1 = box
        sub = l.a[y0:y1 + 1, x0:x1 + 1]
        sub[sub == IDX['D']] = IDX['K']
        sub[sub == IDX['H']] = IDX['K']
    return l


BR = 16          # round button diameter


def round_btn(pressed):
    l = L(BR + 4, BR + 4)
    rrect(l, 0, 0, BR + 3, BR + 3, 'L', r=3)               # grey square socket
    l._rect(1, BR + 2, BR + 2, BR + 2, 'D'); l._rect(BR + 2, 1, BR + 2, BR + 2, 'D')
    c = (BR + 3) / 2
    l.ell(c, c + 0.5, BR / 2, BR / 2, 'K')
    if pressed:
        l.ell(c, c + 1, BR / 2 - 1, BR / 2 - 1, 'r')
        l.ell(c, c + 1.5, BR / 2 - 3, BR / 2 - 3, 'R')
    else:
        l.ell(c, c, BR / 2 - 1, BR / 2 - 1, 'r')
        l.ell(c - 0.5, c - 0.5, BR / 2 - 1.5, BR / 2 - 1.5, 'R')
        l._rect(int(c) - 4, int(c) - 5, int(c) - 2, int(c) - 5, 'W')
        l._set(int(c) - 5, int(c) - 4, 'W')
    return l


def pill(pressed, gold=False):
    l = L(16, 7)
    rrect(l, 0, 0, 15, 6, 'K', r=2)
    fill, hi = ('y' if pressed else 'Y', 'W') if gold else ('N' if pressed else 'D', 'L')
    rrect(l, 1, 1, 14, 5, fill, r=1)
    if not pressed:
        l._rect(3, 1, 12, 1, hi)
    return l


def mini(label, pressed, off=False):
    l = L(22, 11)
    rrect(l, 0, 0, 21, 10, 'K', r=1)
    rrect(l, 1, 1, 20, 9, 'D' if pressed else 'L', r=1)
    if not pressed:
        l._rect(2, 1, 19, 1, 'W'); l._rect(2, 9, 19, 9, 'D')
    col = 'D' if off else 'H'
    dy = 1 if pressed else 0
    if label == 'PAUSE':                                   # two bars, no text
        l._rect(8, 3, 9, 7, col); l._rect(12, 3, 13, 7, col)
    elif label in ('FULL', 'EXIT'):                        # 4 corner brackets: out = enter, in = exit
        x0, y0, x1, y1 = 5, 2 + dy, 16, 8 + dy             # 12x7 box, arms 3 wide / 2 high
        for cx, cy, sx, sy in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)):
            if label == 'FULL':                            # vertex on the outside corner
                vx, vy = cx, cy
                hx, hy = 1, 1                              # arms run inward
            else:                                          # vertex on the inside, arms run outward
                vx, vy = cx + 2 * sx, cy + sy
                hx, hy = -1, -1
            for i in range(3):
                l._set(vx + hx * sx * i, vy, col)
            for i in range(2):
                l._set(vx, vy + hy * sy * i, col)
    else:
        tiny(l, label, (22 - tiny_w(label)) // 2, 3 + (1 if pressed else 0), col)
        if off:
            l.line(4, 8, 17, 2, 'R')
    return l


# ------------------------------------------------------------------ layout
def build():
    frames = {
        'wing_left': wing('left'), 'wing_right': wing('right'),
        'dpad': dpad(), 'dpad_up': dpad('up'), 'dpad_down': dpad('down'),
        'dpad_left': dpad('left'), 'dpad_right': dpad('right'),
        'a': round_btn(False), 'a_down': round_btn(True),
        'b': round_btn(False), 'b_down': round_btn(True),
        'select': pill(False), 'select_down': pill(True),
        'start': pill(False), 'start_down': pill(True),
        'start_star': pill(False, gold=True), 'start_star_down': pill(True, gold=True),
        'ton': mini('TON', False), 'ton_down': mini('TON', True),
        'ton_off': mini('TON', False, off=True), 'ton_off_down': mini('TON', True, off=True),
        'pause': mini('PAUSE', False), 'pause_down': mini('PAUSE', True),
        'fs_enter': mini('FULL', False), 'fs_enter_down': mini('FULL', True),
        'fs_exit': mini('EXIT', False), 'fs_exit_down': mini('EXIT', True),
    }
    # labels are baked into the wings (they never change)
    wl, wr = frames['wing_left'], frames['wing_right']
    tiny(wl, 'SELECT', (WW - tiny_w('SELECT')) // 2, 97, 'X')
    tiny(wr, 'START', (WW - tiny_w('START')) // 2, 97, 'X')
    tiny(wr, 'A', 31, 57, 'X'); tiny(wr, 'B', 21, 77, 'X')
    dx = (WW - DP) // 2
    left = {'w': WW, 'h': WH, 'base': 'wing_left', 'parts': [
        {'id': 'ton', 'frame': 'ton', 'pressed': 'ton_down', 'x': 8, 'y': 4,
         'hit': dict(x=2, y=1, w=34, h=15),
         'note': 'sound off: frames ton_off / ton_off_down'},
        {'id': 'dpad', 'frame': 'dpad', 'x': dx, 'y': 44,
         'pressed': {d: f'dpad_{d}' for d in ('up', 'down', 'left', 'right')},
         'center': dict(x=dx + DP // 2, y=44 + DP // 2), 'deadzone': 3,
         'area': dict(x=0, y=33, w=38, h=60),
         'hits': {'up': dict(x=0, y=33, w=38, h=24), 'down': dict(x=0, y=66, w=38, h=27),
                  'left': dict(x=0, y=40, w=16, h=46), 'right': dict(x=22, y=40, w=16, h=46)},
         'note': 'graphic arms are 11 px (44 CSS px); use the whole area (much larger than the '
                 'graphic) and resolve the direction by angle from center (dominant axis), ignore '
                 'inside deadzone; a sliding thumb may change direction. hits = same split as rects'},
        {'id': 'select', 'frame': 'select', 'pressed': 'select_down', 'x': 11, 'y': 105,
         'hit': dict(x=2, y=95, w=34, h=24)},
    ]}
    right = {'w': WW, 'h': WH, 'base': 'wing_right', 'parts': [
        {'id': 'pause', 'frame': 'pause', 'pressed': 'pause_down', 'x': 8, 'y': 4,
         'hit': dict(x=2, y=1, w=34, h=15)},
        {'id': 'a', 'frame': 'a', 'pressed': 'a_down', 'x': 16, 'y': 36,
         'hit': dict(x=15, y=33, w=23, h=29)},
        {'id': 'b', 'frame': 'b', 'pressed': 'b_down', 'x': 2, 'y': 56,
         'hit': dict(x=0, y=62, w=23, h=28)},
        {'id': 'start', 'frame': 'start', 'pressed': 'start_down', 'x': 11, 'y': 105,
         'hit': dict(x=2, y=95, w=34, h=24),
         'note': 'Marx has >=1 star: frames start_star / start_star_down (gold)'},
    ]}
    return frames, {'left': left, 'right': right}


def nine(kind):
    """12x12 NES-style button frame (slice 4), scaled 4x -> 48x48 (slice 16)."""
    l = L(12, 12)
    fill, hi, lo = {'normal': ('H', 'L', 'K'), 'primary': ('R', 'W', 'r'),
                    'down': ('K', 'H', 'D')}[kind]
    rrect(l, 0, 0, 11, 11, 'K', r=1)
    l._rect(1, 1, 10, 10, fill)
    l._rect(2, 1, 9, 1, hi); l._rect(1, 2, 1, 9, hi)          # 1px bevel light (top/left)
    l._rect(2, 10, 9, 10, lo); l._rect(10, 2, 10, 9, lo)      # 1px bevel shade (bottom/right)
    l._rect(2, 9, 9, 9, 'D' if kind == 'normal' else fill)
    im = l.to_image()
    return im.resize((48, 48), Image.NEAREST)


def sheet():
    frames, wings = build()
    ims = {k: v.to_image() for k, v in frames.items()}
    sh, rects = pack(ims, max_w=256)
    meta = {
        'image': 'controller.png',
        'note': 'Logical 1x pixel art. Draw each wing on its own canvas, imageSmoothingEnabled=false, '
                'integer scale (4x on iPad landscape = 152 CSS px wide). Part x/y and hit rects are '
                'relative to the wing top-left. Draw base, then each part (pressed frame while held). '
                'Hide both wings when a real gamepad is connected.',
        'frames': {k: dict(x=r[0], y=r[1], w=r[2], h=r[3]) for k, r in sorted(rects.items())},
        'wings': wings,
        'mapping': {'dpad.left/right': 'dodge', 'dpad.down': 'block (2x = duck)',
                    'dpad.up + a/b': 'head punch', 'b': 'left punch', 'a': 'right punch',
                    'start': 'star punch / menu start', 'select': 'pause / between-round boost',
                    'note': 'same NES mapping as the real gamepad (input.js)'},
    }
    return sh, meta


def preview(scale=4):
    """Both wings with parts placed, idle and all-pressed, for review."""
    frames, wings = build()
    out = Image.new('RGBA', ((WW * 4 + 24) * scale, (WH + 8) * scale), (11, 16, 36, 255))
    for col, (side, pressed) in enumerate((('left', False), ('right', False),
                                          ('left', True), ('right', True))):
        w = wings[side]
        base = frames[w['base']].to_image()
        img = base.copy()
        for p in w['parts']:
            f = p['frame']
            if pressed:
                f = p['pressed']['up'] if isinstance(p['pressed'], dict) else p['pressed']
            img.alpha_composite(frames[f].to_image(), (p['x'], p['y']))
        img = img.resize((WW * scale, WH * scale), Image.NEAREST)
        out.alpha_composite(img, ((col * (WW + 6) + 3) * scale, 4 * scale))
    return out
