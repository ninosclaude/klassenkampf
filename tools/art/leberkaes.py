"""Gegner #5 'König Leberkäs' — fictional Festzelt landlord in Bavarian Tracht, front view.

Kunstfigur, deliberately far from any real person: bald round head under a green
Trachtenhut with Gamsbart and a tiny gold crown, huge ginger handlebar moustache (Zwirbelbart),
red cheeks, NO glasses, white-blue checked shirt (pattern only, no coat of arms), suspenders with
a Brezn on the cross strap, Lederhose, blue gloves.  No state/party symbols.

Telegraphs (agreed with dev.build, coach tips match):
  jab      -> the crown flashes gold (+ sparkle), arm barely back      (glint + glasses_dy < 0)
  hook     -> arm far back + Zwirbelbart ends flick UP, alternating   (glint, glasses_dy == 0)
  uppercut -> crouch + whole body flashes chalk white, alternating     (flash recolour)
"""
import boxer
from boxer import Look


def trunks(l, bx, T0):                     # Lederhose with front flap (Latz) + horn buttons
    l.poly([(bx - 20, T0), (bx + 20, T0), (bx + 22, T0 + 15), (bx + 2, T0 + 16),
            (bx, T0 + 13), (bx - 2, T0 + 16), (bx - 22, T0 + 15)], 'O')
    l.rect(bx - 20, T0, bx + 20, T0 + 1, 'o')
    l.line(bx - 9, T0 + 2, bx - 9, T0 + 9, 'o'); l.line(bx + 9, T0 + 2, bx + 9, T0 + 9, 'o')
    l.line(bx - 9, T0 + 9, bx + 9, T0 + 9, 'o')
    l.px(bx - 7, T0 + 4, 'y'); l.px(bx + 7, T0 + 4, 'y')
    l.line(bx - 18, T0 + 13, bx - 13, T0 + 13, 'o'); l.line(bx + 13, T0 + 13, bx + 18, T0 + 13, 'o')


def torso(l, look, bx, sx, T0, lean):     # round Festzelt belly in a white-blue checked shirt
    l.poly([(bx - 19, T0), (bx + 19, T0), (sx + 22, T0 - 26), (sx + 18, T0 - 31),
            (sx - 18, T0 - 31), (sx - 22, T0 - 26)], 'W')
    l.ell(bx, T0 - 10, 21, 14, 'W')
    # check pattern (fabric only): light-blue grid every 4 px, clipped to the shirt
    from px import IDX
    shirt = l.a == IDX['W']
    for gx in range(-24, 25, 4):
        l.line(sx + gx, T0 - 31, bx + gx, T0 + 2, 'C')
    for gy in range(-30, 1, 4):
        l.line(sx - 24, T0 + gy, sx + 24, T0 + gy, 'C')
    l.a[~shirt & (l.a == IDX['C'])] = 0
    # short sleeves (arms are bare skin) and open collar
    l.rect(sx - 6, T0 - 36, sx + 6, T0 - 30, 'S')
    l.poly([(sx - 6, T0 - 31), (sx, T0 - 25), (sx + 6, T0 - 31)], 'S')
    l.line(sx - 7, T0 - 32, sx - 1, T0 - 26, 'W'); l.line(sx + 7, T0 - 32, sx + 1, T0 - 26, 'W')


def chest(l, sx, T0):                      # suspenders (Hosenträger) + cross strap with Brezn
    for s in (-1, 1):
        l.line(sx + s * 13, T0 - 31, sx + s * 9, T0, 'O', w=3)
        l.px(sx + s * 9, T0 - 1, 'y')
    l.rect(sx - 12, T0 - 21, sx + 12, T0 - 18, 'O')
    # Brezn on the strap
    l.ell(sx - 2, T0 - 20, 3, 2.6, 'o'); l.ell(sx + 2, T0 - 20, 3, 2.6, 'o')
    l.px(sx - 2, T0 - 20, 'O'); l.px(sx + 2, T0 - 20, 'O')
    l.line(sx - 1, T0 - 18, sx + 1, T0 - 18, 'O')
    l.px(sx - 3, T0 - 22, 'W'); l.px(sx + 3, T0 - 22, 'W')   # salt crystals


def head_top(l, hc, face):                 # green Trachtenhut + Gamsbart (crown is in head())
    x, y = hc
    l.ell(x + 14, y - 18, 3.2, 6, 'D')                        # Gamsbart brush, back right
    l.ell(x + 14, y - 20, 2.4, 4, 'L'); l.px(x + 14, y - 24, 'W'); l.px(x + 15, y - 23, 'W')
    l.rect(x - 16, y - 10, x + 16, y - 8, 'g')                # brim
    l.poly([(x - 11, y - 9), (x - 9, y - 19), (x + 9, y - 19), (x + 11, y - 9)], 'g')
    l.line(x - 3, y - 19, x + 3, y - 19, 'G')                 # pinched top
    l.rect(x - 10, y - 12, x + 10, y - 11, 'G')               # hat band
    l.px(x - 7, y - 16, 'G'); l.px(x - 6, y - 17, 'G')        # felt shine


def crown(l, x, y, lit):
    base, hi = ('Y', 'W') if lit else ('y', 'Y')
    l.rect(x - 5, y - 21, x + 5, y - 19, base)
    for dx in (-5, 0, 5):
        l.poly([(x + dx - 2, y - 21), (x + dx, y - 25), (x + dx + 2, y - 21)], base)
        l.px(x + dx, y - 25, hi)
    l.px(x - 2, y - 20, 'R'); l.px(x + 3, y - 20, 'B')       # little jewels
    if lit:
        for d in (3, 4, 5):
            l.px(x - 7 - d, y - 23, 'W'); l.px(x + 7 + d, y - 23, 'W')
        l.px(x, y - 28, 'W'); l.px(x, y - 29, 'W')


def head(l, hc, face, glasses_dy):
    x, y = hc
    jab = face == 'glint' and glasses_dy < 0
    hook = face == 'glint' and glasses_dy == 0
    l.ell(x - 12, y + 2, 2.5, 3.5, 'S'); l.ell(x + 12, y + 2, 2.5, 3.5, 'S')   # ears
    l.ell(x, y + 2, 11.5, 11, 'S')                           # round bald face
    l.ell(x, y + 11, 8, 3, 'S'); l.line(x - 6, y + 13, x + 6, y + 13, 's')    # double chin
    l.ell(x - 7, y + 4, 2.4, 1.8, 'M'); l.ell(x + 7, y + 4, 2.4, 1.8, 'M')    # red cheeks
    ey = y - 1
    l.line(x - 8, ey - 3, x - 3, ey - 3, 'y'); l.line(x + 3, ey - 3, x + 8, ey - 3, 'y')   # ginger brows
    if face in ('grin', 'flash', 'glint'):
        for ex in (x - 5, x + 5):
            l.ell(ex, ey, 1.6, 1.6, 'K'); l.px(ex - 1, ey - 1, 'W')
    elif face == 'smug':
        for ex in (x - 5, x + 5):
            l.line(ex - 2, ey + 1, ex, ey, 'K'); l.line(ex, ey, ex + 2, ey + 1, 'K')
    elif face == 'ouch':
        l.line(x - 7, ey - 1, x - 3, ey, 'K'); l.line(x - 7, ey + 1, x - 3, ey, 'K')
        l.line(x + 7, ey - 1, x + 3, ey, 'K'); l.line(x + 7, ey + 1, x + 3, ey, 'K')
    elif face == 'oof':
        for ex in (x - 5, x + 5):
            l.ell(ex, ey, 1.3, 1.3, 'K')
    elif face == 'dizzy':
        for ex in (x - 5, x + 5):
            l.px(ex - 1, ey - 1, 'K'); l.px(ex + 1, ey + 1, 'K'); l.px(ex, ey, 'K')
            l.px(ex + 1, ey - 1, 'K'); l.px(ex - 1, ey + 1, 'K')
    l.ell(x, y + 3, 2.6, 2.2, 'M'); l.px(x - 1, y + 2, 'W')  # round red nose
    # mouth (under the moustache)
    my = y + 9
    if face in ('grin', 'glint', 'flash', 'smug'):
        l.rect(x - 4, my, x + 4, my + 1, 'K'); l.line(x - 3, my, x + 3, my, 'W')
    elif face == 'ouch':
        l.ell(x, my + 1, 2.2, 2.2, 'K'); l.px(x, my + 1, 'M')
    elif face == 'oof':
        l.ell(x, my + 1, 3.5, 1.8, 'K'); l.line(x - 2, my, x + 2, my, 'W')
    elif face == 'dizzy':
        l.line(x - 3, my, x - 1, my + 1, 'K'); l.line(x - 1, my + 1, x + 1, my, 'K')
        l.line(x + 1, my, x + 3, my + 1, 'K')
    # Zwirbelbart: thick ginger bar + curled ends; hook tell = ends flick up high
    l.ell(x, y + 6, 8, 2.4, 'y')
    for s in (-1, 1):
        if hook:
            l.line(x + s * 6, y + 6, x + s * 14, y - 2, 'y', w=3)
            l.line(x + s * 14, y - 2, x + s * 13, y - 7, 'y', w=2)
            l.px(x + s * 17, y - 8, 'W'); l.px(x + s * 18, y - 10, 'W')   # twitch marks
        elif face == 'dizzy' or face == 'ouch':
            l.line(x + s * 6, y + 6, x + s * 14, y + 9, 'y', w=3)          # drooping
            l.line(x + s * 14, y + 9, x + s * 16, y + 7, 'y', w=2)
        else:
            l.line(x + s * 6, y + 6, x + s * 15, y + 4, 'y', w=3)
            l.line(x + s * 15, y + 4, x + s * 16, y + 1, 'y', w=2)
    l.line(x - 6, y + 7, x + 6, y + 7, 'O')
    crown(l, x, y, jab)


LOOK = Look(trunks=trunks, torso=torso, chest=chest, chest_outline=True, head_top=head_top,
            head=head, glove=('B', 'n'), shoulder=21, arm_w=(9, 8),
            flash={'S': 'W', 's': 'L', 'C': 'W', 'O': 'L', 'o': 'W', 'g': 'L', 'G': 'W',
                   'y': 'L', 'Y': 'W', 'M': 'W', 'B': 'C', 'n': 'B', 'H': 'D', 'D': 'L'})

KEY, PKEY, PBG = 'koenig-leberkaes', 'koenig_leberkaes', ('O', 'o')


def frames():
    return boxer.frames(LOOK)
