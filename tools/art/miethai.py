"""Gegner #1 'Miet-Hai' — fictional landlord shark, front view.

Identity in one glance: dorsal-fin mohawk, sunglasses, shark-tooth grin,
gold chain with a house key, purple trunks with a gold € belt, gold gloves.
Telegraphs (distinct per attack so players learn them):
  jab      -> glasses lift + small glint
  hook     -> arm pulled far back + big glasses glint (alternating frames)
  uppercut -> crouch + whole body flashes pale (alternating frames)
"""
import boxer


def trunks(l, bx, T0):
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


def chain(l, sx, T0):
    for t in range(0, 11):
        x = sx - 9 + t * .9
        y = T0 - 30 + t * 1.2
        l.px(x, y, 'Y' if t % 2 else 'y')
        l.px(2 * sx - x, y, 'Y' if t % 2 else 'y')
    kx, ky = sx, T0 - 17
    l.ell(kx, ky, 2.5, 2.5, 'Y'); l.px(kx, ky, 'S')
    l.rect(kx, ky + 2, kx, ky + 8, 'Y')
    l.px(kx + 1, ky + 6, 'Y'); l.px(kx + 1, ky + 8, 'Y')


def fin(l, hc, face):
    x, y = hc
    l.poly([(x - 5, y - 9), (x + 1, y - 24), (x + 4, y - 22), (x + 6, y - 9)], 'D')
    l.line(x + 1, y - 21, x - 2, y - 11, 'L')
    l.px(x + 2, y - 21, 'W')


def head(l, hc, face, glasses_dy):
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


LOOK = boxer.Look(trunks=trunks, chest=chain, chest_outline=False, head_top=fin, head=head,
                  glove=('Y', 'y'))


def frames():
    return boxer.frames(LOOK)
