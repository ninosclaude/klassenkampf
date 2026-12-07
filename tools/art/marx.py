"""Karl Marx, back view (player).  Pose-parametric, every frame drawn fresh."""
from px import Layer, part, whiten

CW, CH, AX, AY = 170, 170, 85, 160
MS = 1.15  # geometry scale (1.15 agreed with orch-lead, 2026-12-07)


def base():
    return Layer(CW, CH, AX, AY, S=MS)


def marx(bx=0, by=0, hx=0, hy=0, lg=(-12, -55, 5), rg=(12, -55, 5),
         stance='stand', sweat=False, hat_tip=1, lean=0, glove_behind=None, lift=0):
    """bx/by: torso shift, hx/hy: extra head shift, lg/rg: (x,y,r) of the
    screen-left / screen-right glove in feet-local coords.
    stance: 'stand' | 'duck' | 'wide' | 'step_l' | 'step_r'."""
    b = base()
    T0 = -30 + by  # waist line

    # ---- legs + boots
    def legs(l):
        if stance == 'duck':
            # bent knees, wider
            for s in (-1, 1):
                l.poly([(s * 5 + bx * .3, T0 + 8), (s * 12 + bx * .3, T0 + 8),
                        (s * 13, -5), (s * 6, -5)], 'S')
        else:
            spread = 0
            for s in (-1, 1):
                sx = s * 6 + spread
                l.rect(sx - 3 + bx * .4 * (s == -1 and stance == 'step_l'),
                       T0 + 10, sx + 3, -5, 'S')
        for s in (-1, 1):
            off = 0
            if stance == 'step_l' and s == -1:
                off = -4
            if stance == 'step_r' and s == 1:
                off = 4
            l.rect(s * 7 - 4 + off, -5, s * 7 + 3 + off, -1, 'H')
            l.px(s * 7 - 2 + off, -4, 'D')

    def legs2(l):
        # lean legs follow the torso when dodging
        for s in (-1, 1):
            off = 0
            if stance == 'step_l' and s == -1:
                off = -10
            if stance == 'step_r' and s == 1:
                off = 10
            top_x = s * 6 + bx * 0.6
            l.poly([(top_x - 3, T0 + 10), (top_x + 3, T0 + 10),
                    (s * 7 + 3 + off, -5), (s * 7 - 3 + off, -5)], 'S')
            l.rect(s * 7 - 4 + off, -5, s * 7 + 3 + off, -1, 'H')
            l.px(s * 7 - 2 + off, -4, 'D')

    b.paste(part(b, legs2 if stance != 'duck' else legs))

    # ---- trunks (red, white waistband)
    def trunks(l):
        l.poly([(bx - 11, T0), (bx + 11, T0), (bx + 12, T0 + 11),
                (bx + 1, T0 + 12), (bx - 1, T0 + 12), (bx - 12, T0 + 11)], 'R')
        l.rect(bx - 11, T0, bx + 11, T0 + 1, 'W')
        l.rect(bx, T0 + 4, bx, T0 + 11, 'r')
    b.paste(part(b, trunks))

    # ---- torso (back)
    sx = bx + lean
    def torso(l):
        l.poly([(bx - 10, T0), (bx + 10, T0), (sx + 14, T0 - 17), (sx + 12, T0 - 21),
                (sx - 12, T0 - 21), (sx - 14, T0 - 17)], 'S')
        # spine + shoulder blades
        l.line(bx + lean * .5, T0 - 3, sx, T0 - 16, 's')
        l.line(sx - 8, T0 - 15, sx - 4, T0 - 11, 's')
        l.line(sx + 8, T0 - 15, sx + 4, T0 - 11, 's')
    b.paste(part(b, torso))

    shL = (sx - 12, T0 - 17)
    shR = (sx + 12, T0 - 17)
    hc = (sx + hx, T0 - 27 + hy)  # head center

    def arm(sh, g):
        def d(l):
            l.line(sh[0], sh[1], g[0], g[1], 'S', w=5)
        return part(b, d)

    def glove(g):
        def d(l):
            x, y, r = g
            l.ell(x, y, r, r, 'R')
            # white cuff toward the body (down)
            l.ell(x, y + r * .75, r * .65, r * .35 + .5, 'W')
            l.px(x - r * .4, y - r * .45, 'W')
        return part(b, d)

    behind = glove_behind or ()
    for side, sh, g in (('l', shL, lg), ('r', shR, rg)):
        if side in behind:
            b.paste(arm(sh, g))
            b.paste(glove(g))

    # ---- neck + head (back of head: white/grey hair, beard spilling at the sides)
    def beard(l):
        # lion mane + beard bulging out at the sides and down onto the shoulders
        for s in (-1, 1):
            l.ell(hc[0] + s * 8, hc[1] + 3, 4, 5, 'W')
            l.ell(hc[0] + s * 10, hc[1] + 8, 4, 4, 'W')
            l.ell(hc[0] + s * 7, hc[1] + 11, 4, 3, 'L')
            l.line(hc[0] + s * 9, hc[1] + 1, hc[0] + s * 11, hc[1] + 5, 'L')
            l.line(hc[0] + s * 11, hc[1] + 7, hc[0] + s * 12, hc[1] + 10, 'L')
            l.px(hc[0] + s * 8, hc[1] + 10, 'D')
            l.px(hc[0] + s * 6, hc[1] + 12, 'D')
    b.paste(part(b, beard))

    def head(l):
        l.rect(hc[0] - 3, hc[1] + 4, hc[0] + 3, hc[1] + 9, 'S')  # neck
        l.ell(hc[0], hc[1], 8, 7.5, 'W')
        # hair texture: a few grey strands
        for (dx, dy) in ((-5, 0), (-2, 2), (1, 0), (4, 2), (-6, 3), (6, 4), (-1, 5), (3, 5)):
            l.line(hc[0] + dx, hc[1] + dy - 1, hc[0] + dx + (1 if dx < 0 else -1), hc[1] + dy + 1, 'L')
        l.px(hc[0] - 3, hc[1] + 4, 'D'); l.px(hc[0] + 2, hc[1] + 3, 'D')
        l.px(hc[0] - 8, hc[1] + 1, 'S')  # ears peeking
        l.px(hc[0] + 8, hc[1] + 1, 'S')
    b.paste(part(b, head))

    # ---- santa hat: red cap, white trim, tip flopping to one side with pompom
    def hat(l):
        t = hat_tip
        l.poly([(hc[0] - 8, hc[1] - 4), (hc[0] + 8, hc[1] - 4),
                (hc[0] + 6 * t, hc[1] - 12), (hc[0] + 1 * t, hc[1] - 14),
                (hc[0] - 5, hc[1] - 11)], 'R')
        l.poly([(hc[0] + 3 * t, hc[1] - 13), (hc[0] + 6 * t, hc[1] - 12),
                (hc[0] + 12 * t, hc[1] - 7), (hc[0] + 10 * t, hc[1] - 5)], 'R')
        l.px(hc[0] + 2 * t, hc[1] - 9, 'r')
        l.px(hc[0] + 4 * t, hc[1] - 8, 'r')
        l.rect(hc[0] - 9, hc[1] - 5, hc[0] + 9, hc[1] - 3, 'W')
        l.px(hc[0] - 6, hc[1] - 3, 'L')
        l.px(hc[0] + 3, hc[1] - 3, 'L')
    b.paste(part(b, hat))

    def pompom(l):
        l.ell(hc[0] + 12 * hat_tip, hc[1] - 5, 2.6, 2.6, 'W')
        l.px(hc[0] + 12 * hat_tip + 1, hc[1] - 4, 'L')
    b.paste(part(b, pompom))

    for side, sh, g in (('l', shL, lg), ('r', shR, rg)):
        if side not in behind:
            b.paste(arm(sh, g))
            b.paste(glove(g))

    if sweat:
        def drops(l):
            for (dx, dy) in ((-13, -6), (12, -9), (15, -2)):
                l.px(hc[0] + dx, hc[1] + dy, 'C')
                l.px(hc[0] + dx, hc[1] + dy + 1, 'C')
        b.paste(part(b, drops, outline=False))
    b.ay += round(lift * MS)  # whole figure hops up/forward (punch lunge, as in the genre)
    return b


def star_burst(l, x, y):
    for d in range(1, 5):
        l.px(x + d, y, 'Y'); l.px(x - d, y, 'Y')
        l.px(x, y + d, 'Y'); l.px(x, y - d, 'Y')
    for d in (1, 2):
        l.px(x + d, y + d, 'W'); l.px(x - d, y - d, 'W')
        l.px(x + d, y - d, 'W'); l.px(x - d, y + d, 'W')
    l.px(x, y, 'W')


def frames():
    F = {}
    F['guard'] = marx()
    F['idle_1'] = marx()
    F['idle_2'] = marx(by=1, lg=(-12, -53, 5), rg=(12, -53, 5))
    # dodges: whole body slides ~16px and leans; NES-style big readable shift
    F['dodge_left'] = marx(bx=-17, lean=-4, hx=-3, hy=2, lg=(-27, -54, 5), rg=(-11, -56, 5),
                           stance='step_l', hat_tip=1)
    F['dodge_right'] = marx(bx=17, lean=4, hx=3, hy=2, lg=(11, -56, 5), rg=(27, -54, 5),
                            stance='step_r', hat_tip=1)
    F['duck'] = marx(by=14, hy=1, lg=(-9, -46, 5), rg=(9, -46, 5), stance='duck')
    # punches: head = glove ends high above head, body = glove at shoulder height, torso dips
    F['punch_left_head'] = marx(bx=-2, lean=-2, hx=1, lg=(-5, -95, 5), rg=(11, -55, 5), lift=34)
    F['punch_right_head'] = marx(bx=2, lean=2, hx=-1, lg=(-11, -55, 5), rg=(5, -95, 5), lift=34)
    F['punch_left_body'] = marx(bx=-2, by=3, lean=-2, hx=1, lg=(-7, -76, 5), rg=(11, -50, 5),
                                stance='wide', lift=14)
    F['punch_right_body'] = marx(bx=2, by=3, lean=2, hx=-1, lg=(-11, -50, 5), rg=(7, -76, 5),
                                 stance='wide', lift=14)
    F['super_windup'] = marx(bx=4, by=10, lean=4, hy=1, lg=(-12, -50, 5), rg=(20, -30, 6),
                             stance='duck')
    sp = marx(bx=1, by=-2, lean=1, lg=(-12, -52, 5), rg=(4, -104, 7))
    from px import part as _p
    sp.paste(_p(sp, lambda l: star_burst(l, 4, -114), outline=False))
    sp.ay += round(38 * MS)
    F['super_punch'] = sp
    # hit: knocked back toward camera = slightly lower + gloves flung out, plus a white flash
    F['hit'] = marx(by=3, hy=3, lg=(-20, -48, 5), rg=(18, -52, 5), stance='wide')
    F['hit_flash'] = whiten(F['hit'])
    F['exhausted_1'] = marx(by=4, hy=4, lg=(-11, -38, 5), rg=(11, -38, 5), sweat=True)
    F['exhausted_2'] = marx(by=5, hy=5, lg=(-11, -37, 5), rg=(11, -37, 5), sweat=True)
    # ko: falls flat (rotated limp pose), lying on the floor line
    limp = marx(lg=(-20, -44, 5), rg=(20, -44, 5), hy=2)
    F['ko'] = limp.rot90(1)
    F['ko'].ay = F['ko'].ay  # anchor stays on the body centre
    F['win_1'] = marx(lg=(-13, -80, 5), rg=(13, -80, 5), hy=-1)
    F['win_2'] = marx(by=-3, lg=(-14, -84, 5), rg=(14, -84, 5), hy=-1)
    return F
