"""Generic front-view opponent rig.

All opponents share the same pose table and therefore the same frame IDs
(dev.build's list).  A `Look` supplies what makes a character unique: head,
head-top silhouette, torso build, chest extras, trunks, glove colours and the
flash recolouring used for the uppercut tell.

Faces every head() must handle: grin, glint, smug, ouch, oof, dizzy, flash.
"""
from px import Layer, part, whiten

HS = 1.3  # geometry scale: drawn bigger, not pixel-doubled
CW, CH, AX, AY = 250, 236, 125, 220


class Look:
    def __init__(self, **kw):
        self.skin = ('S', 's')
        self.limb = None          # arm/leg colours, defaults to skin
        self.sock, self.shoe = 'W', 'H'
        self.glove = ('Y', 'y')
        self.shoulder = 20
        self.arm_w = (8, 7)
        self.torso = torso_athletic
        self.chest = None
        self.chest_outline = False
        self.trunks = None
        self.head_top = None
        self.head = None
        self.over_arms = None     # drawn after the back arm, before head (e.g. pauldrons, cape)
        self.flash = {'S': 'W', 's': 'L', 'P': 'C', 'p': 'B'}
        self.__dict__.update(kw)
        if self.limb is None:
            self.limb = self.skin


def torso_athletic(l, look, bx, sx, T0, lean):
    S, s = look.skin
    l.poly([(bx - 15, T0), (bx + 15, T0), (sx + 22, T0 - 26), (sx + 18, T0 - 31),
            (sx - 18, T0 - 31), (sx - 22, T0 - 26)], S)
    l.line(sx - 13, T0 - 18, sx - 3, T0 - 16, s)
    l.line(sx + 13, T0 - 18, sx + 3, T0 - 16, s)
    l.line(bx + lean * .5, T0 - 14, bx, T0 - 4, s)
    l.px(bx - 4, T0 - 9, s); l.px(bx + 4, T0 - 9, s)
    l.px(bx - 4, T0 - 5, s); l.px(bx + 4, T0 - 5, s)
    l.rect(sx - 5, T0 - 36, sx + 5, T0 - 30, S)
    l.line(sx - 5, T0 - 31, sx + 5, T0 - 31, s)


def boxer(look, bx=0, by=0, hx=0, hy=0, lg=(-13, -82, 8), rg=(13, -82, 8), face='grin',
          stance='stand', lean=0, glasses_dy=0, front=('l', 'r'), spark=None):
    b = Layer(CW, CH, AX, AY, S=HS)
    T0 = -46 + by
    sx = bx + lean
    LS, Ls = look.limb

    def legs(l):
        for s in (-1, 1):
            if stance == 'kneel':
                if s == -1:
                    l.poly([(bx - 12, T0 + 12), (bx - 3, T0 + 12), (-4, -6), (-16, -6)], LS)
                    l.rect(-20, -6, -6, -1, LS)
                else:
                    l.poly([(bx + 3, T0 + 12), (bx + 12, T0 + 12), (16, -9), (8, -9)], LS)
                    l.rect(8, -9, 16, -7, look.sock)
                    l.rect(7, -6, 17, -1, look.shoe)
                continue
            spread = 3 if stance == 'wide' else 0
            top = s * 8 + bx * .6
            fx = s * (9 + spread)
            l.poly([(top - 5, T0 + 12), (top + 5, T0 + 12), (fx + 4, -8), (fx - 4, -8)], LS)
            l.line(top, T0 + 18, fx, -12, Ls)
            l.rect(fx - 4, -9, fx + 4, -7, look.sock)
            l.rect(fx - 6, -6, fx + 5, -1, look.shoe)
            l.px(fx - 3, -5, 'D')
    b.paste(part(b, legs))
    b.paste(part(b, lambda l: look.trunks(l, bx, T0)))
    b.paste(part(b, lambda l: look.torso(l, look, bx, sx, T0, lean)))
    if look.chest:
        b.paste(part(b, lambda l: look.chest(l, sx, T0), outline=look.chest_outline))

    hc = (sx + hx, T0 - 44 + hy)
    shL, shR = (sx - look.shoulder, T0 - 26), (sx + look.shoulder, T0 - 26)

    def arm(sh, g, s):
        def d(l):
            ex = (sh[0] + g[0]) / 2 + s * 7
            ey = (sh[1] + g[1]) / 2 + 8
            l.line(sh[0], sh[1], ex, ey, LS, w=look.arm_w[0])
            l.line(ex, ey, g[0], g[1], LS, w=look.arm_w[1])
            l.line(sh[0] + s * 2, sh[1] + 2, ex, ey, Ls)
        return part(b, d)

    def glove(g):
        G, g2 = look.glove
        def d(l):
            x, y, r = g
            l.ell(x, y, r, r * .95, G)
            l.ell(x + r * .25, y + r * .3, r * .7, r * .55, g2)
            l.ell(x - r * .1, y - r * .05, r * .7, r * .6, G)
            l.ell(x - r * .4, y - r * .4, r * .22 + .4, r * .22 + .4, 'W')
            l.ell(x, y + r * .85, r * .6, r * .3 + .6, 'W')
        return part(b, d)

    for side, sh, g, s in (('l', shL, lg, -1), ('r', shR, rg, 1)):
        if side not in front:
            b.paste(arm(sh, g, s)); b.paste(glove(g))
    if look.over_arms:
        b.paste(part(b, lambda l: look.over_arms(l, sx, T0)))
    if look.head_top:
        b.paste(part(b, lambda l: look.head_top(l, hc, face)))
    b.paste(part(b, lambda l: look.head(l, hc, face, glasses_dy)))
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
        b.recolor(look.flash)
    return b


def frames(look):
    """Shared pose table -> dev.build's frame IDs."""
    f = lambda **kw: boxer(look, **kw)  # noqa: E731
    F = {}
    F['idle_1'] = f()
    F['idle_2'] = f(by=1, hy=1, lg=(-13, -80, 8), rg=(13, -80, 8))
    F['guard_high'] = f(lg=(-7, -88, 8), rg=(7, -88, 8))
    F['guard_low'] = f(lg=(-10, -56, 8), rg=(10, -56, 8))
    F['blocked'] = f(by=1, lg=(-7, -88, 8), rg=(7, -89, 8), spark=(0, -100))
    F['taunt_1'] = f(lean=-2, lg=(-24, -92, 8), rg=(14, -66, 8), face='smug')
    F['taunt_2'] = f(lean=-2, hx=-1, lg=(-27, -98, 8), rg=(14, -66, 8), face='grin')
    F['jab_telegraph'] = f(bx=-1, lg=(-19, -72, 8), rg=(13, -82, 8), face='glint',
                           glasses_dy=-2, spark=(-12, -94))
    F['jab_strike'] = f(bx=-3, lean=-2, lg=(-2, -26, 11), rg=(14, -80, 8), front=('l',))
    F['hook_telegraph_1'] = f(bx=5, lean=3, hx=2, lg=(-36, -82, 9), rg=(12, -82, 8),
                              face='grin', front=('r',))
    F['hook_telegraph_2'] = f(bx=5, lean=3, hx=2, lg=(-36, -82, 9), rg=(12, -82, 8),
                              face='glint', spark=(-4, -95), front=('r',))
    F['hook_strike'] = f(bx=-6, lean=-5, hx=-3, lg=(-3, -26, 12), rg=(16, -78, 8),
                         stance='wide', front=('l',))
    F['uppercut_telegraph_1'] = f(by=9, hy=1, lg=(-13, -72, 8), rg=(24, -18, 9),
                                  stance='wide', face='grin')
    F['uppercut_telegraph_2'] = f(by=9, hy=1, lg=(-13, -72, 8), rg=(24, -18, 9),
                                  stance='wide', face='flash')
    F['uppercut_strike'] = f(by=-3, bx=2, lean=2, lg=(-14, -80, 8), rg=(3, -30, 12),
                             face='grin', front=('r',))
    F['hit_head_left'] = f(bx=-1, hx=-6, hy=1, lean=-2, lg=(-24, -70, 8), rg=(17, -66, 8),
                           face='ouch')
    F['hit_head_right'] = f(bx=1, hx=6, hy=1, lean=2, lg=(-17, -66, 8), rg=(24, -70, 8),
                            face='ouch')
    F['hit_body'] = f(by=6, hy=3, lg=(-11, -50, 8), rg=(11, -50, 8), face='oof', stance='wide')
    F['hit_flash'] = whiten(F['hit_head_left'])
    F['stunned_1'] = f(bx=-3, lean=-4, hx=-2, hy=2, lg=(-20, -52, 8), rg=(12, -48, 8),
                       face='dizzy', stance='wide')
    F['stunned_2'] = f(bx=3, lean=4, hx=2, hy=2, lg=(-12, -48, 8), rg=(20, -52, 8),
                       face='dizzy', stance='wide')
    F['kd_fall'] = f(by=6, hy=-1, lean=-3, lg=(-28, -96, 8), rg=(26, -100, 8), face='ouch',
                     stance='wide')
    F['kd_down'] = f(lg=(-26, -64, 8), rg=(26, -64, 8), face='dizzy').rot90(1)
    F['kd_rise'] = f(by=16, hy=1, lg=(-6, -30, 8), rg=(13, -28, 8), face='oof', stance='kneel')
    F['win'] = f(by=-2, lg=(-22, -104, 8), rg=(22, -104, 8), face='grin')
    return F


def portrait(look, bg, stripe, S=1.35, dy=0):
    """48x48 bust from the same head() the sprite uses, drawn at a larger geometry scale.
    dy shifts the bust down (for tall headwear)."""
    n = 48
    l = Layer(n, n, 24, 22, S=S)
    l._rect(-24, -22, 23, 25, bg)
    for y in range(-22, 26, 6):
        l._rect(-24, y, 23, y, stripe)
    hc = (0, dy)
    T0 = 46 + dy
    body = Layer.like(l)
    look.torso(body, look, 0, 0, T0, 0)
    if look.chest:
        c = Layer.like(body)
        look.chest(c, 0, T0)
        if look.chest_outline:
            c.outline()
        body.outline(); body.paste(c)
    else:
        body.outline()
    l.paste(body)
    if look.over_arms:
        l.paste(part(l, lambda q: look.over_arms(q, 0, T0)))
    if look.head_top:
        l.paste(part(l, lambda q: look.head_top(q, hc, 'grin')))
    l.paste(part(l, lambda q: look.head(q, hc, 'grin', 0)))
    return l
