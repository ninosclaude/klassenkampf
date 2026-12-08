"""Ring background, title screen, HUD overlay, portraits."""
import random
from px import Layer, part, IDX

W, H = 256, 240
HUD_H = 40
LIGHTS = 'RYGC'
BAND_Y = (40, 51)      # place-name band 'UNTERSCHLEISSHEIM' (fight screen)
LOGO_Y = 52            # top of the two mini logos on the rope


def screen():
    return Layer(W, H, 0, 0)


def candy_hline(l, x0, x1, y, seg=4, thick=2):
    for x in range(x0, x1 + 1):
        c = 'R' if ((x - x0) // seg) % 2 == 0 else 'W'
        for t in range(thick):
            l.px(x, y + t, c)
    l.line(x0, y - 1, x1, y - 1, 'K')
    l.line(x0, y + thick, x1, y + thick, 'K')


def candy_diag(l, x0, y0, x1, y1, seg=4):
    n = int(max(abs(x1 - x0), abs(y1 - y0)))
    for i in range(n + 1):
        t = i / n
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        c = 'R' if (i // seg) % 2 == 0 else 'W'
        l.px(x, y - 1, 'K'); l.px(x, y, c); l.px(x, y + 1, c); l.px(x, y + 2, 'K')


def ring():
    l = screen()
    l.rect(0, 0, W - 1, HUD_H - 1, 'N')            # HUD band (HUD overlay goes here)
    l.rect(0, HUD_H, W - 1, 99, 'N')               # back wall / dark hall
    # ---- crowd: calm, two tones, a few santa hats.  deterministic.
    rnd = random.Random(7)
    for row, (y0, col) in enumerate(((60, 'n'), (70, 'n'), (80, 'n'))):
        x = -4 + row * 5
        while x < W + 6:
            hx = x + rnd.randint(-1, 1)
            hy = y0 + rnd.randint(-1, 1)
            l.rect(hx - 4, hy + 4, hx + 4, hy + 12, col)  # shoulders
            l.ell(hx, hy, 2.6, 3, 'c')                      # face
            hat = rnd.random()
            if hat < .22:
                l.rect(hx - 3, hy - 3, hx + 3, hy - 3, 'W')
                l.poly([(hx - 3, hy - 3), (hx + 3, hy - 3), (hx + 1, hy - 7)], 'r')
            elif hat < .45:
                l.rect(hx - 3, hy - 3, hx + 3, hy - 2, 'O')
            elif hat < .6:
                l.rect(hx - 3, hy - 3, hx + 3, hy - 2, 'g')
            else:
                l.rect(hx - 3, hy - 3, hx + 3, hy - 2, 'H')
            if rnd.random() < .12:   # someone cheering
                l.rect(hx + 5, hy - 4, hx + 6, hy + 4, col)
                l.rect(hx + 5, hy - 6, hx + 6, hy - 5, 'c')
            x += 11
    # ---- string of lights along the top of the hall
    for x in range(0, W):
        y = 54 + int(2.5 * abs(((x % 64) - 32) / 32.0) ** 2 * -1 + 2.5)
        l.px(x, y, 'g')
        if x % 8 == 4:
            c = LIGHTS[(x // 8) % 4]
            l.rect(x - 1, y + 1, x, y + 2, c)
    # ---- apron at the back edge of the ring
    l.rect(0, 92, W - 1, 99, 'r')
    l.line(0, 92, W - 1, 92, 'K')
    for x in range(10, W, 16):
        l.px(x, 95, 'W'); l.px(x - 1, 96, 'W'); l.px(x + 1, 96, 'W'); l.px(x, 97, 'W')
    # ---- floor: flat & calm
    l.rect(0, 100, W - 1, H - 1, 'F')
    l.line(0, 100, W - 1, 100, 'K')
    l.line(0, 101, W - 1, 101, 'f')
    # ---- ropes (back) + side ropes to the screen edges
    for i, y in enumerate((64, 74, 84)):
        candy_hline(l, 18, 237, y)
        candy_diag(l, 15, y, -2, y + 46 + i * 10)
        candy_diag(l, 240, y, 257, y + 46 + i * 10)
    # ---- hosts' logo: two banners hung on the top rope, left + right, clear of the opponent's head
    import logo as _logo
    plate = _logo.logo_small()
    pw = plate.a.shape[1]
    for px0 in (22, W - 22 - pw):
        l.paste(plate, dx=px0 + plate.ax, dy=LOGO_Y + plate.ay)
    # ---- place-name band right under the HUD (y40..51), logo purple, name twice: left + right.
    # Highest opponent pixel over all frames is y44 at x120..152, so both names stay clear;
    # the quote strip / callouts must keep out of this band (agreed with dev.build).
    by0, by1 = BAND_Y
    l.rect(0, by0, W - 1, by1, 'V')
    l.line(0, by0, W - 1, by0, 'K'); l.line(0, by1, W - 1, by1, 'K')
    l.line(0, by0 + 1, W - 1, by0 + 1, 'P')            # top highlight
    name = 'UNTERSCHLEISSHEIM'
    tw = len(name) * 6 - 1
    for cx in (59, W - 59):
        x0 = cx - tw // 2
        l.text(name, x0 + 1, by0 + 3, 'p')               # drop shadow
        l.text(name, x0, by0 + 2, 'W')
    for x in (4, 117, 138, W - 5):                        # small red studs between/after the names
        l.rect(x - 1, by0 + 4, x, by0 + 7, 'X')
    # posts (candy cane) with snow cap
    for px0 in (12, 238):
        for y in range(58, 104):
            for x in range(px0, px0 + 6):
                l.px(x, y, 'R' if ((y + (x - px0)) // 3) % 2 == 0 else 'W')
        l.rect(px0 - 1, 58, px0 - 1, 103, 'K'); l.rect(px0 + 6, 58, px0 + 6, 103, 'K')
        l.rect(px0 - 1, 104, px0 + 6, 104, 'K')
        l.rect(px0 - 1, 55, px0 + 6, 57, 'W'); l.rect(px0, 54, px0 + 5, 54, 'W')
        l.rect(px0 - 2, 55, px0 - 2, 57, 'K'); l.rect(px0 + 7, 55, px0 + 7, 57, 'K')
        l.rect(px0 - 1, 53, px0 + 6, 53, 'K')
    return l


# ------------------------------------------------------------------ portraits
def portrait_marx(s=1.0, bg='R'):
    """Front-facing Marx bust in a 48*s square.  Signature features first, santa hat second:
    wild grey-white lion mane bulging out under the hat, bushy grey beard with darker streaks,
    heavy dark brows, dark frock coat with white collar."""
    n = int(round(48 * s))
    l = Layer(n, n, 0, 0)
    def P(x, y): return x * s, y * s
    def E(lay, x, y, rx, ry, c): lay.ell(x * s, y * s, rx * s, ry * s, c)
    def streak(q, x, y, dx, dy, c): q.line(x * s, y * s, (x + dx) * s, (y + dy) * s, c)
    if bg:
        l.rect(0, 0, n - 1, n - 1, bg)
        for i in range(0, n, max(2, int(4 * s))):   # sun-ray stripes
            l.line(n / 2, n / 2, i, 0, 'r'); l.line(n / 2, n / 2, 0, i, 'r')
            l.line(n / 2, n / 2, n - 1, i, 'r')
    def body(q):
        q.poly([P(1, 48), P(7, 38), P(41, 38), P(47, 48)], 'H')        # dark frock coat
        q.poly([P(18, 38), P(30, 38), P(27, 48), P(21, 48)], 'W')      # shirt
        q.poly([P(15, 38), P(21, 40), P(19, 48), P(13, 48)], 'D')      # lapels
        q.poly([P(33, 38), P(27, 40), P(29, 48), P(35, 48)], 'D')
    l.paste(part(l, body))
    def mane(q):
        # lion mane: wide, bulging out sideways under the hat, down onto the shoulders
        E(q, 24, 24, 19, 15, 'W')
        for (x, y, r) in ((5, 18, 4.5), (43, 18, 4.5), (4, 26, 5), (44, 26, 5), (6, 34, 5),
                          (42, 34, 5), (9, 39, 4), (39, 39, 4)):
            E(q, x, y, r, r, 'W')
        for (x, y, dx) in ((3, 17, 3), (2, 24, 3), (3, 31, 3), (6, 36, 2), (6, 21, 2), (8, 29, 2),
                           (45, 17, -3), (46, 24, -3), (45, 31, -3), (42, 36, -2), (42, 21, -2), (40, 29, -2)):
            streak(q, x, y, dx, 4, 'L')
        for (x, y, dx) in ((4, 28, 2), (44, 28, -2), (7, 19, 2), (41, 19, -2)):
            streak(q, x, y, dx, 3, 'D')
    l.paste(part(l, mane))
    def face(q):
        E(q, 24, 22, 9.5, 10, 'S')
        q.line(*P(15.5, 16.5), *P(22, 18.5), 'H', w=max(1, 2.6 * s))   # heavy dark brows
        q.line(*P(26, 18.5), *P(32.5, 16.5), 'H', w=max(1, 2.6 * s))
        E(q, 20, 21.5, 1.1, 1.3, 'K'); E(q, 28, 21.5, 1.1, 1.3, 'K')
        q.line(*P(24, 21), *P(23, 26), 's'); q.line(*P(22, 26), *P(25, 26), 's')
    l.paste(part(l, face))
    def beard(q):
        # bushy full beard: grey base, white highlights, dark streaks
        q.poly([P(12, 23), P(17, 27), P(24, 28), P(31, 27), P(36, 23), P(39, 32),
                P(35, 41), P(28, 46), P(20, 46), P(13, 41), P(9, 32)], 'L')
        for (x, y) in ((13, 29), (17, 33), (22, 36), (27, 34), (31, 30), (34, 35), (19, 40), (25, 41), (30, 39)):
            streak(q, x, y, 1, 4, 'W')
        for (x, y) in ((15, 34), (21, 31), (24, 38), (29, 37), (33, 31), (18, 42), (28, 43)):
            streak(q, x, y, 0, 3, 'D')
        # moustache (dark grey) + grim mouth
        q.poly([P(16, 28), P(24, 26), P(32, 28), P(29, 30.5), P(24, 29), P(19, 30.5)], 'D')
        q.rect(*P(21, 31), *P(27, 32), 'K')
    l.paste(part(l, beard))
    def hat(q):
        q.poly([P(11, 14), P(37, 14), P(32, 3), P(24, 0), P(16, 3)], 'R')
        q.poly([P(28, 2), P(33, 4), P(42, 11), P(40, 13)], 'R')
        q.line(*P(18, 9), *P(23, 4), 'r')
        q.rect(*P(10, 12), *P(38, 15), 'W')
        for x in (13, 21, 30, 35):
            q.px(x * s, 14 * s, 'L')
    l.paste(part(l, hat))
    l.paste(part(l, lambda q: E(q, 42, 12, 3.4, 3.4, 'W')))
    return l


def portrait_miethai(s=1.0, bg='p'):
    n = int(round(48 * s))
    l = Layer(n, n, 0, 0)
    def P(x, y): return x * s, y * s
    def E(q, x, y, rx, ry, c): q.ell(x * s, y * s, rx * s, ry * s, c)
    if bg:
        l.rect(0, 0, n - 1, n - 1, bg)
        for y in range(0, n, max(2, int(6 * s))):
            l.line(0, y, n - 1, y, 'P')
    def body(q):
        q.poly([P(4, 48), P(10, 38), P(38, 38), P(44, 48)], 'S')
        for t in range(10):
            q.px((16 + t * .8) * s, (39 + t * .7) * s, 'Y')
            q.px((32 - t * .8) * s, (39 + t * .7) * s, 'Y')
        E(q, 24, 46.5, 2, 2, 'Y')
    l.paste(part(l, body))
    l.paste(part(l, lambda q: q.poly([P(20, 10), P(26, -2), P(31, 0), P(30, 10)], 'D')))
    def head(q):
        E(q, 11, 24, 2.5, 4, 'S'); E(q, 37, 24, 2.5, 4, 'S')
        E(q, 24, 17, 14, 10, 'H')
        E(q, 24, 24, 13, 13, 'S')
        q.rect(*P(11, 15), *P(13, 23), 'H'); q.rect(*P(35, 15), *P(37, 23), 'H')
        q.line(*P(15, 11), *P(31, 10), 'D')
        q.rect(*P(12, 19), *P(22, 24), 'N'); q.rect(*P(26, 19), *P(36, 24), 'N')
        q.rect(*P(11, 18), *P(37, 18), 'K'); q.line(*P(22, 20), *P(26, 20), 'K')
        q.rect(*P(13, 20), *P(15, 20), 'C'); q.rect(*P(27, 20), *P(29, 20), 'C')
        q.line(*P(24, 25), *P(23, 28), 's')
        q.rect(*P(15, 30), *P(33, 34), 'W')
        for i in range(15, 34, 2):
            q.rect(*P(i + 1, 34), *P(i + 1, 34), 'K'); q.rect(*P(i, 30), *P(i, 30), 'K')
        q.rect(*P(14, 35), *P(34, 35), 'K'); q.rect(*P(14, 29), *P(34, 29), 'K')
    l.paste(part(l, head))
    def glove(q):
        E(q, 41, 40, 7, 7, 'Y'); E(q, 43, 42, 4.5, 4, 'y'); E(q, 39, 37, 1.8, 1.8, 'W')
    l.paste(part(l, glove))
    return l


def portrait_trainer(s=1.0, bg='g'):
    """Fictional corner coach: flat cap, grey mutton chops, red scarf, towel."""
    n = int(round(48 * s))
    l = Layer(n, n, 0, 0)
    def P(x, y): return x * s, y * s
    def E(q, x, y, rx, ry, c): q.ell(x * s, y * s, rx * s, ry * s, c)
    if bg:
        l.rect(0, 0, n - 1, n - 1, bg)
        for y in range(0, n, max(2, int(6 * s))):
            l.line(0, y, n - 1, y, 'G')
    def body(q):
        q.poly([P(5, 48), P(10, 38), P(38, 38), P(43, 48)], 'O')
        q.poly([P(14, 36), P(34, 36), P(30, 42), P(18, 42)], 'R')
        q.rect(*P(28, 40), *P(32, 48), 'R')
        q.poly([P(36, 40), P(44, 38), P(46, 48), P(38, 48)], 'W')  # towel
    l.paste(part(l, body))
    def head(q):
        E(q, 24, 24, 11, 12, 'S')
        q.poly([P(12, 22), P(15, 20), P(17, 33), P(14, 32)], 'L')
        q.poly([P(36, 22), P(33, 20), P(31, 33), P(34, 32)], 'L')
        q.line(*P(18, 31), *P(30, 31), 'L', w=max(1, 2 * s))
        E(q, 20, 23, 1, 1.2, 'K'); E(q, 28, 23, 1, 1.2, 'K')
        q.line(*P(17, 19.5), *P(22, 20), 'L'); q.line(*P(26, 20), *P(31, 19.5), 'L')
        q.line(*P(24, 23), *P(23, 28), 's')
        q.line(*P(21, 34), *P(27, 34), 'K')
    l.paste(part(l, head))
    def cap(q):
        E(q, 24, 15, 13, 6, 'D'); q.rect(*P(11, 15), *P(37, 18), 'D')
        q.poly([P(10, 17), P(38, 17), P(40, 20), P(8, 20)], 'H')
        q.line(*P(14, 13), *P(30, 11), 'L')
    l.paste(part(l, cap))
    return l


def border(l, c1='W', c2='K'):
    """2px frame in raw array coordinates (independent of anchor and geometry scale)."""
    from px import IDX as _I
    h, w = l.a.shape
    l.a[0, :] = l.a[h - 1, :] = l.a[:, 0] = l.a[:, w - 1] = _I[c2]
    l.a[1, 1:w - 1] = l.a[h - 2, 1:w - 1] = _I[c1]
    l.a[1:h - 1, 1] = l.a[1:h - 1, w - 2] = _I[c1]
    return l


# ------------------------------------------------------------------ title
def big_text(l, txt, x, y, scale, fill, shade, rim='K'):
    t = Layer.like(l)
    t.text(txt, x, y, fill, scale=scale)
    # lower third of each glyph row darker for a chunky bevel
    ys, xs = (t.a == IDX[fill]).nonzero()
    for yy, xx in zip(ys, xs):
        if (yy - y) % scale == scale - 1:
            t.a[yy, xx] = IDX[shade]
    t.outline(rim)
    t.outline(rim)
    l.paste(t)
    return t


def title():
    l = screen()
    l.rect(0, 0, W - 1, H - 1, 'N')
    rnd = random.Random(3)
    for _ in range(70):
        x, y = rnd.randrange(W), rnd.randrange(150)
        l.px(x, y, 'W' if rnd.random() < .5 else 'L')
    for _ in range(14):
        x, y = rnd.randrange(8, W - 8), rnd.randrange(8, 140)
        l.px(x, y, 'W'); l.px(x - 1, y, 'L'); l.px(x + 1, y, 'L'); l.px(x, y - 1, 'L'); l.px(x, y + 1, 'L')
    # town skyline with snow
    sky = Layer.like(l)
    x = 0
    rnd = random.Random(11)
    while x < W:
        w = rnd.randint(14, 24); h = rnd.randint(14, 26)
        sky.rect(x, 214 - h, x + w, 239, 'n')
        sky.poly([(x - 1, 214 - h), (x + w + 1, 214 - h), (x + w // 2, 214 - h - 8)], 'n')
        for wx in range(x + 3, x + w - 2, 5):
            if rnd.random() < .6:
                sky.rect(wx, 214 - h + 5, wx + 1, 214 - h + 6, 'Y')
        x += w + 1
    # church tower
    # (church tower removed: its spire collided with the game's menu text line at y~170-182)
    sky.outline('K')
    l.paste(sky)
    # snowy rooftops + ground
    ys, xs = (sky.a == IDX['n']).nonzero()
    top = {}
    for yy, xx in zip(ys, xs):
        top[xx] = min(top.get(xx, 999), yy)
    for xx, yy in top.items():
        l.px(xx, yy, 'W')
    l.rect(0, 226, W - 1, 239, 'W'); l.line(0, 225, W - 1, 225, 'L')
    # tree
    tr = Layer.like(l)
    for i, (w2, y0) in enumerate(((7, 196), (10, 204), (13, 212))):
        tr.poly([(28 - w2, y0 + 8), (28 + w2, y0 + 8), (28, y0 - 4)], 'G')
    tr.rect(26, 220, 30, 225, 'O')
    tr.outline()
    for (bx, by_) in ((25, 202), (31, 207), (23, 214), (33, 216), (28, 210)):
        tr.px(bx, by_, 'R' if bx % 2 else 'Y')
    tr.px(28, 190, 'Y'); tr.px(27, 191, 'Y'); tr.px(29, 191, 'Y'); tr.px(28, 189, 'W')
    l.paste(tr)
    tr2 = tr.copy()
    l.paste(tr2, dx=200)
    # lights border
    for x in range(0, W, 2):
        l.px(x, 3, 'g'); l.px(x, H - 4 if False else 3, 'g')
    for i, x in enumerate(range(4, W, 10)):
        l.rect(x, 4, x + 1, 6, LIGHTS[i % 4])
    # logo
    big_text(l, 'KLASSENKAMPF', 20, 16, 3, 'R', 'r', 'K')
    snow = Layer.like(l)
    ys, xs = (l.a == IDX['R']).nonzero()
    for yy, xx in zip(ys, xs):
        if yy < 40 and l.a[yy - 1, xx] == IDX['K'] and l.a[yy - 2, xx] in (IDX['K'], IDX['N']):
            snow.px(xx, yy - 1, 'W')
            if xx % 3 == 0:
                snow.px(xx, yy - 2, 'W')
    l.paste(snow)
    # ribbon: WEIHNACHTSEDITION
    txt = 'WEIHNACHTSEDITION'
    tw = len(txt) * 12 - 2
    x0 = (W - tw) // 2
    rb = Layer.like(l)
    rb.rect(x0 - 8, 46, x0 + tw + 7, 63, 'Y')
    rb.poly([(x0 - 8, 48), (x0 - 18, 48), (x0 - 13, 55), (x0 - 18, 63), (x0 - 8, 63)], 'y')
    rb.poly([(x0 + tw + 7, 48), (x0 + tw + 17, 48), (x0 + tw + 12, 55), (x0 + tw + 17, 63),
             (x0 + tw + 7, 63)], 'y')
    rb.outline()
    l.paste(rb)
    l.rect(x0 - 7, 47, x0 + tw + 6, 47, 'W')
    l.text(txt, x0, 48, 'r', scale=2)
    # marx portrait with glow frame
    pm = portrait_marx(s=1.5, bg='R')
    border(pm, 'Y', 'K')
    l.paste(pm, dx=(W - 72) // 2, dy=72)
    # gloves left/right of portrait
    for gx, flip in ((70, -1), (186, 1)):
        g = Layer.like(l)
        g.ell(gx, 108, 11, 10, 'R')
        g.ell(gx + flip * 3, 111, 6, 5, 'r')
        g.ell(gx - 3, 103, 2.5, 2, 'W')
        g.rect(gx - flip * 4 - 5, 117, gx - flip * 4 + 5, 124, 'W')
        g.outline()
        l.paste(g)
    # (y 150..182 left free for PRESS-START text drawn by the game)
    # hosts' logo (replaces the old text banner); y 182..221, between hint line and footer
    import logo as _logo
    lg = _logo.logo_big()
    l.paste(lg, dx=(W - lg.a.shape[1]) // 2 + lg.ax, dy=182 + lg.ay)
    return l


# ------------------------------------------------------------------ HUD
def icon_heart(l, x, y, c='R'):
    rows = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."]
    for j, r in enumerate(rows):
        for i, v in enumerate(r):
            if v == '#':
                l.px(x + i, y + j, c)
    l.px(x + 1, y + 1, 'W')


def icon_star(l, x, y, c='Y'):
    rows = ["...#...", "...#...", "#######", ".#####.", "..###..", ".##.##.", ".#...#."]
    for j, r in enumerate(rows):
        for i, v in enumerate(r):
            if v == '#':
                l.px(x + i, y + j, c)


ICON_MARX = [
    "....RRR....",
    "...RRRRRW..",
    "..WWWWWWW..",
    ".WSSSSSSSW.",
    ".WDDSSSDDW.",
    ".WSKSSSKSW.",
    ".WSSSsSSSW.",
    ".WWDDDDDWW.",
    ".WWWKKKWWW.",
    "..WLWWWLW..",
    "...WWLWW...",
]
ICON_HAI = [
    ".....DD....",
    "....DDD....",
    "..HHHHHHH..",
    ".HHHHHHHHH.",
    "SHSSSSSSSHS",
    ".NNNNKNNNN.",
    ".SSSSsSSSS.",
    ".WKWKWKWKW.",
    ".KWKWKWKWK.",
    "..SSSSSSS..",
    "...YYYYY...",
]


def icon_layer(rows):
    l = Layer(len(rows[0]) + 2, len(rows) + 2, 1, 1)
    for j, r in enumerate(rows):
        for i, v in enumerate(r):
            if v != '.':
                l.px(i, j, v)
    return l.outline()


def panel(l, x0, y0, x1, y1):
    l.rect(x0, y0, x1, y1, 'K')
    l.rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, 'W')
    l.rect(x0 + 2, y0 + 2, x1 - 2, y1 - 2, 'K')


def hud():
    """Static HUD overlay (256x40) + slot rects.  No text in the image."""
    l = Layer(W, HUD_H, 0, 0)
    l.rect(0, 0, W - 1, HUD_H - 1, 'N')
    slots = {}
    # left: hearts + stars, stacked
    panel(l, 3, 3, 52, 36)
    hh = Layer.like(l); icon_heart(hh, 8, 9); hh.outline(); l.paste(hh)
    ss = Layer.like(l); icon_star(ss, 8, 22); ss.outline(); l.paste(ss)
    slots['hearts'] = dict(x=19, y=9, w=30, h=7, align='left')
    slots['stars'] = dict(x=19, y=22, w=30, h=7, align='left')
    # centre: mini heads + two bars + points row
    panel(l, 56, 3, 199, 36)
    mm = icon_layer(ICON_MARX)
    mh = icon_layer(ICON_HAI)
    l.paste(mm, dx=61, dy=4)
    slots['oppIcon'] = dict(x=60, y=16, w=12, h=12)
    slots['barPlayer'] = dict(x=76, y=7, w=118, h=6, color='#d82800', empty='#101c50')
    slots['barOpp'] = dict(x=76, y=19, w=118, h=6, color='#f8b800', empty='#101c50')
    for k in ('barPlayer', 'barOpp'):
        s = slots[k]
        l.rect(s['x'] - 1, s['y'] - 1, s['x'] + s['w'], s['y'] + s['h'], 'W')
        l.rect(s['x'], s['y'], s['x'] + s['w'] - 1, s['y'] + s['h'] - 1, 'N')
    l.paste(mh, dx=61, dy=16)
    slots['points'] = dict(x=76, y=28, w=118, h=7, align='right', labelAlign='left')
    # right: timer + round
    panel(l, 203, 3, 252, 36)
    slots['timer'] = dict(x=208, y=9, w=40, h=7, align='center')
    slots['round'] = dict(x=208, y=22, w=40, h=7, align='center')
    return l, slots
