"""Gegner #1 'Miet-Hai' — fictional landlord shark, front view.

Identity in one glance: dorsal-fin mohawk, sunglasses, shark-tooth grin,
gold chain with a house key, purple trunks with a gold € belt, gold gloves.
Telegraphs (distinct per attack so players learn them):
  jab      -> glasses lift + small glint
  hook     -> arm pulled far back + big glasses glint (alternating frames)
  uppercut -> crouch + whole body flashes pale (alternating frames)
"""
from px import Layer, part, whiten

HS = 1.3  # geometry scale: drawn bigger, not pixel-doubled
CW, CH, AX, AY = 250, 236, 125, 220


def base():
    return Layer(CW, CH, AX, AY, S=HS)


def hai(bx=0, by=0, hx=0, hy=0, lg=(-13, -82, 8), rg=(13, -82, 8), face='grin',
        stance='stand', lean=0, glasses_dy=0, front=('l', 'r'), spark=None):
    b = base()
    T0 = -46 + by
    sx = bx + lean

    # ---- legs, socks, shoes
    def legs(l):
        for s in (-1, 1):
            if stance == 'kneel':
                if s == -1:  # knee on floor
                    l.poly([(bx - 12, T0 + 12), (bx - 3, T0 + 12), (-4, -6), (-16, -6)], 'S')
                    l.rect(-20, -6, -6, -1, 'S')
                else:
                    l.poly([(bx + 3, T0 + 12), (bx + 12, T0 + 12), (16, -9), (8, -9)], 'S')
                    l.rect(8, -9, 16, -7, 'W')
                    l.rect(7, -6, 17, -1, 'H')
                continue
            spread = 3 if stance == 'wide' else 0
            top = s * 8 + bx * .6
            fx = s * (9 + spread)
            l.poly([(top - 5, T0 + 12), (top + 5, T0 + 12), (fx + 4, -8), (fx - 4, -8)], 'S')
            l.line(top, T0 + 18, fx, -12, 's')
            l.rect(fx - 4, -9, fx + 4, -7, 'W')
            l.rect(fx - 6, -6, fx + 5, -1, 'H')
            l.px(fx - 3, -5, 'D')
    b.paste(part(b, legs))

    # ---- trunks
    def trunks(l):
        l.poly([(bx - 17, T0), (bx + 17, T0), (bx + 19, T0 + 15), (bx + 2, T0 + 16),
                (bx, T0 + 13), (bx - 2, T0 + 16), (bx - 19, T0 + 15)], 'P')
        l.rect(bx - 17, T0, bx + 17, T0 + 2, 'Y')
        l.line(bx - 16, T0 + 2, bx - 16, T0 + 2, 'y')
        # gold € on the screen-left leg
        e = [(1, 0), (2, 0), (3, 0), (0, 1), (0, 2), (1, 2), (2, 2), (0, 3), (0, 4),
             (1, 4), (2, 4), (1, 5), (2, 5), (3, 5)]
        e = [(1, 0), (2, 0), (3, 0), (0, 1), (-1, 2), (0, 2), (1, 2), (2, 2), (0, 3),
             (1, 4), (2, 4), (3, 4)]
        for (dx, dy) in e:
            l.px(bx - 12 + dx, T0 + 6 + dy, 'Y')
        l.line(bx + 10, T0 + 5, bx + 12, T0 + 14, 'p')
    b.paste(part(b, trunks))

    # ---- torso
    def torso(l):
        l.poly([(bx - 15, T0), (bx + 15, T0), (sx + 22, T0 - 26), (sx + 18, T0 - 31),
                (sx - 18, T0 - 31), (sx - 22, T0 - 26)], 'S')
        # pecs + abs
        l.line(sx - 13, T0 - 18, sx - 3, T0 - 16, 's')
        l.line(sx + 13, T0 - 18, sx + 3, T0 - 16, 's')
        l.line(bx + lean * .5, T0 - 14, bx, T0 - 4, 's')
        l.px(bx - 4, T0 - 9, 's'); l.px(bx + 4, T0 - 9, 's')
        l.px(bx - 4, T0 - 5, 's'); l.px(bx + 4, T0 - 5, 's')
        # neck
        l.rect(sx - 5, T0 - 36, sx + 5, T0 - 30, 'S')
        l.line(sx - 5, T0 - 31, sx + 5, T0 - 31, 's')
    b.paste(part(b, torso))

    # ---- gold chain + house key (landlord!)
    def chain(l):
        for t in range(0, 11):
            x = sx - 9 + t * .9
            y = T0 - 30 + t * 1.2
            l.px(x, y, 'Y' if t % 2 else 'y')
            l.px(2 * sx - x, y, 'Y' if t % 2 else 'y')
        kx, ky = sx, T0 - 17
        l.ell(kx, ky, 2.5, 2.5, 'Y'); l.px(kx, ky, 'S')
        l.rect(kx, ky + 2, kx, ky + 8, 'Y')
        l.px(kx + 1, ky + 6, 'Y'); l.px(kx + 1, ky + 8, 'Y')
    b.paste(part(b, chain, outline=False))

    hc = (sx + hx, T0 - 44 + hy)
    shL, shR = (sx - 20, T0 - 26), (sx + 20, T0 - 26)

    def arm(sh, g, s):
        def d(l):
            ex = (sh[0] + g[0]) / 2 + s * 7
            ey = (sh[1] + g[1]) / 2 + 8
            l.line(sh[0], sh[1], ex, ey, 'S', w=8)
            l.line(ex, ey, g[0], g[1], 'S', w=7)
            l.line(sh[0] + s * 2, sh[1] + 2, ex, ey, 's')
        return part(b, d)

    def glove(g):
        def d(l):
            x, y, r = g
            l.ell(x, y, r, r * .95, 'Y')
            l.ell(x + r * .25, y + r * .3, r * .7, r * .55, 'y')
            l.ell(x - r * .1, y - r * .05, r * .7, r * .6, 'Y')
            l.ell(x - r * .4, y - r * .4, r * .22 + .4, r * .22 + .4, 'W')
            l.ell(x, y + r * .85, r * .6, r * .3 + .6, 'W')  # cuff
        return part(b, d)

    for side, sh, g, s in (('l', shL, lg, -1), ('r', shR, rg, 1)):
        if side not in front:
            b.paste(arm(sh, g, s)); b.paste(glove(g))

    # ---- head
    def fin(l):
        x, y = hc
        l.poly([(x - 5, y - 9), (x + 1, y - 24), (x + 4, y - 22), (x + 6, y - 9)], 'D')
        l.line(x + 1, y - 21, x - 2, y - 11, 'L')
        l.px(x + 2, y - 21, 'W')
    b.paste(part(b, fin))

    def head(l):
        x, y = hc
        l.ell(x - 12, y + 1, 2.5, 3.5, 'S')  # ears
        l.ell(x + 12, y + 1, 2.5, 3.5, 'S')
        l.ell(x, y - 4, 11.5, 8.5, 'H')      # slick hair
        l.ell(x, y + 2, 10.5, 10.5, 'S')     # face
        l.rect(x - 10, y - 4, x - 9, y + 1, 'H')  # sideburns
        l.rect(x + 9, y - 4, x + 10, y + 1, 'H')
        l.line(x - 8, y - 7, x + 7, y - 8, 'D')   # hair shine
        l.px(x, y + 3, 's'); l.px(x + 1, y + 4, 's')  # nose
        gy = y - 1 + glasses_dy
        # ---- eyes / glasses
        if face == 'dizzy':
            # glasses slid down, swirly X eyes above
            for ex in (x - 5, x + 5):
                l.px(ex - 1, y - 3, 'K'); l.px(ex + 1, y - 1, 'K'); l.px(ex, y - 2, 'K')
                l.px(ex + 1, y - 3, 'K'); l.px(ex - 1, y - 1, 'K')
            gy = y + 2
        if face == 'smug':
            # glasses lowered: eyes peek above, half-closed
            for ex in (x - 5, x + 5):
                l.line(ex - 2, y - 3, ex + 2, y - 3, 'K')
                l.px(ex, y - 2, 'K')
            gy = y + 1
        lens = 'W' if face == 'glint' else 'N'
        tilt = 1 if face in ('ouch', 'dizzy') else 0
        l.rect(x - 10, gy, x - 2, gy + 3, lens)
        l.rect(x + 2, gy + tilt, x + 10, gy + 3 + tilt, lens)
        l.line(x - 2, gy, x + 2, gy + tilt, 'K')
        if lens == 'N':
            l.px(x - 9, gy, 'C'); l.px(x - 8, gy, 'C')
            l.px(x + 3, gy + tilt, 'C'); l.px(x + 4, gy + tilt, 'C')
        l.rect(x - 11, gy - 1, x + 11, gy - 1, 'K')  # frame top
        # ---- mouth
        my = y + 6
        if face in ('grin', 'glint', 'smug', 'flash'):
            l.rect(x - 7, my, x + 7, my + 3, 'W')
            for i in range(-7, 8):          # shark teeth zigzag
                if i % 2 == 0:
                    l.px(x + i, my + 3, 'K')
                else:
                    l.px(x + i, my, 'K')
            l.line(x - 8, my - 1, x - 7, my - 1, 'K'); l.line(x + 7, my - 1, x + 8, my - 1, 'K')
            l.rect(x - 7, my + 4, x + 7, my + 4, 'K')
        elif face == 'ouch':
            l.ell(x, my + 2, 3, 3, 'K'); l.ell(x, my + 2.5, 1.6, 1.6, 'M')
            l.px(x - 1, my, 'W'); l.px(x + 1, my, 'W')
        elif face == 'oof':
            l.ell(x, my + 2, 4, 2.2, 'K'); l.rect(x - 3, my + 1, x + 3, my + 1, 'W')
        elif face == 'dizzy':
            l.line(x - 5, my + 2, x + 5, my + 1, 'K'); l.px(x + 4, my + 3, 'M')
    b.paste(part(b, head))

    for side, sh, g, s in (('l', shL, lg, -1), ('r', shR, rg, 1)):
        if side in front:
            b.paste(arm(sh, g, s)); b.paste(glove(g))

    if spark:
        def sp(l):
            x, y = spark
            for d in range(1, 4):
                l.px(x + d, y, 'W'); l.px(x - d, y, 'W'); l.px(x, y + d, 'W'); l.px(x, y - d, 'W')
            l.px(x, y, 'Y')
        b.paste(part(b, sp, outline=False))
    if face == 'flash':
        b.recolor({'S': 'W', 's': 'L', 'P': 'C', 'p': 'B'})
    return b


def frames():
    F = {}
    F['idle_1'] = hai()
    F['idle_2'] = hai(by=1, hy=1, lg=(-13, -80, 8), rg=(13, -80, 8))
    F['guard_high'] = hai(lg=(-7, -88, 8), rg=(7, -88, 8))
    F['guard_low'] = hai(lg=(-10, -56, 8), rg=(10, -56, 8))
    F['blocked'] = hai(by=1, lg=(-7, -88, 8), rg=(7, -89, 8), spark=(0, -100))
    F['taunt_1'] = hai(lean=-2, lg=(-24, -92, 8), rg=(14, -66, 8), face='smug')
    F['taunt_2'] = hai(lean=-2, hx=-1, lg=(-27, -98, 8), rg=(14, -66, 8), face='grin')
    # jab: small tell, fast
    F['jab_telegraph'] = hai(bx=-1, lg=(-19, -72, 8), rg=(13, -82, 8), face='glint',
                             glasses_dy=-2, spark=(-12, -94))
    F['jab_strike'] = hai(bx=-3, lean=-2, lg=(-2, -26, 11), rg=(14, -80, 8), front=('l',))
    # hook (screen-left arm swings in): arm far back + glasses glint, two alternating frames
    F['hook_telegraph_1'] = hai(bx=5, lean=3, hx=2, lg=(-36, -82, 9), rg=(12, -82, 8),
                                face='grin', front=('r',))
    F['hook_telegraph_2'] = hai(bx=5, lean=3, hx=2, lg=(-36, -82, 9), rg=(12, -82, 8),
                                face='glint', spark=(-4, -95), front=('r',))
    F['hook_strike'] = hai(bx=-6, lean=-5, hx=-3, lg=(-3, -26, 12), rg=(16, -78, 8),
                           stance='wide', front=('l',))
    # uppercut (screen-right arm from below): crouch, glove low, body flashes
    F['uppercut_telegraph_1'] = hai(by=9, hy=1, lg=(-13, -72, 8), rg=(24, -18, 9),
                                    stance='wide', face='grin')
    F['uppercut_telegraph_2'] = hai(by=9, hy=1, lg=(-13, -72, 8), rg=(24, -18, 9),
                                    stance='wide', face='flash')
    F['uppercut_strike'] = hai(by=-3, bx=2, lean=2, lg=(-14, -80, 8), rg=(3, -30, 12),
                               face='grin', front=('r',))
    F['hit_head_left'] = hai(bx=-1, hx=-6, hy=1, lean=-2, lg=(-24, -70, 8), rg=(17, -66, 8),
                             face='ouch')
    F['hit_head_right'] = hai(bx=1, hx=6, hy=1, lean=2, lg=(-17, -66, 8), rg=(24, -70, 8),
                              face='ouch')
    F['hit_body'] = hai(by=6, hy=3, lg=(-11, -50, 8), rg=(11, -50, 8), face='oof',
                        stance='wide')
    F['hit_flash'] = whiten(F['hit_head_left'])
    F['stunned_1'] = hai(bx=-3, lean=-4, hx=-2, hy=2, lg=(-20, -52, 8), rg=(12, -48, 8),
                         face='dizzy', stance='wide')
    F['stunned_2'] = hai(bx=3, lean=4, hx=2, hy=2, lg=(-12, -48, 8), rg=(20, -52, 8),
                         face='dizzy', stance='wide')
    F['kd_fall'] = hai(by=6, hy=-1, lean=-3, lg=(-28, -96, 8), rg=(26, -100, 8), face='ouch',
                       stance='wide')
    limp = hai(lg=(-26, -64, 8), rg=(26, -64, 8), face='dizzy')
    F['kd_down'] = limp.rot90(1)
    F['kd_rise'] = hai(by=16, hy=1, lg=(-6, -30, 8), rg=(13, -28, 8), face='oof',
                       stance='kneel')
    F['win'] = hai(by=-2, lg=(-22, -104, 8), rg=(22, -104, 8), face='grin')
    return F
