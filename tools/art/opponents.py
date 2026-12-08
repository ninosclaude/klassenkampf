"""Baron Monopol on the shared front-view rig (boxer.py).  Fictional.

Baron Monopol – powdered baroque wig, pear belly, blue order sash, ermine waistband,
                purple velvet gloves.  Clean-shaven, NO top hat / monocle /
                moustache / tailcoat (keeps clear of a well-known board-game mascot).
Other opponents: miethai.py, wave6.py (Kryptobro, Tech-Millionär), leberkaes.py.
"""
import boxer
from boxer import Look


# ------------------------------------------------------------------ #2 Baron Monopol
def baron_trunks(l, bx, T0):
    l.poly([(bx - 19, T0), (bx + 19, T0), (bx + 21, T0 + 15), (bx + 2, T0 + 16),
            (bx, T0 + 13), (bx - 2, T0 + 16), (bx - 21, T0 + 15)], 'r')
    l.rect(bx - 19, T0, bx + 19, T0 + 3, 'W')               # ermine band
    for x in range(-17, 18, 5):
        l.px(bx + x, T0 + 1, 'K'); l.px(bx + x + 1, T0 + 2, 'K')
    l.line(bx + 11, T0 + 6, bx + 13, T0 + 14, 'R')


def baron_torso(l, look, bx, sx, T0, lean):
    l.poly([(bx - 18, T0), (bx + 18, T0), (sx + 21, T0 - 26), (sx + 17, T0 - 31),
            (sx - 17, T0 - 31), (sx - 21, T0 - 26)], 'S')
    l.ell(bx, T0 - 9, 20, 13, 'S')                           # pear belly
    l.line(bx - 13, T0 - 2, bx + 13, T0 - 2, 's')
    l.px(bx, T0 - 7, 's'); l.px(bx, T0 - 6, 's')
    l.line(sx - 12, T0 - 20, sx - 4, T0 - 18, 's'); l.line(sx + 12, T0 - 20, sx + 4, T0 - 18, 's')
    l.rect(sx - 6, T0 - 36, sx + 6, T0 - 30, 'S')


def baron_chest(l, sx, T0):
    # blue order sash, shoulder to hip, with a gold medallion
    l.poly([(sx + 14, T0 - 31), (sx + 20, T0 - 28), (sx - 13, T0 - 1), (sx - 19, T0 - 4)], 'B')
    l.line(sx + 15, T0 - 29, sx - 16, T0 - 3, 'C')
    l.ell(sx - 2, T0 - 15, 3, 3, 'Y'); l.px(sx - 2, T0 - 15, 'y')


def baron_head_top(l, hc, face):
    x, y = hc
    l.ell(x, y - 11, 12, 7.5, 'W')                           # high powdered pouf
    l.ell(x - 6, y - 15, 5, 3.5, 'W'); l.ell(x + 6, y - 15, 5, 3.5, 'W')
    for (dx, dy) in ((-8, -12), (-2, -16), (4, -11), (8, -15), (-5, -8), (1, -9)):
        l.px(x + dx, y + dy, 'L'); l.px(x + dx + 1, y + dy, 'L')
    # holly sprig (christmas)
    l.poly([(x + 7, y - 18), (x + 12, y - 20), (x + 10, y - 16)], 'G')
    l.poly([(x + 7, y - 18), (x + 4, y - 22), (x + 8, y - 21)], 'G')
    l.px(x + 7, y - 18, 'R'); l.px(x + 8, y - 17, 'R')


def baron_head(l, hc, face, glasses_dy):
    x, y = hc
    for s in (-1, 1):                                        # side curls (wig rolls)
        for dy in (-3, 3, 9):
            l.ell(x + s * 12.5, y + dy, 4.2, 3.4, 'W')
            l.px(x + s * 12, y + dy, 'L'); l.px(x + s * 13, y + dy + 1, 'L')
    l.ell(x, y + 2, 10, 11, 'S')
    l.ell(x, y - 6, 10, 4, 'W')                              # wig front edge
    l.line(x - 7, y + 11, x + 7, y + 11, 's')                # double chin
    l.ell(x - 6, y + 5, 1.6, 1.3, 'M'); l.ell(x + 6, y + 5, 1.6, 1.3, 'M')
    ey = y - 1 + glasses_dy
    # arched, haughty brows
    l.line(x - 8, ey - 2, x - 3, ey - 4, 'L'); l.line(x + 3, ey - 4, x + 8, ey - 2, 'L')
    if face in ('grin', 'flash'):            # half-lidded, looking down the nose
        for ex in (x - 5, x + 5):
            l.line(ex - 2, ey, ex + 2, ey, 'K'); l.px(ex, ey + 1, 'K')
            l.line(ex - 2, ey - 1, ex + 2, ey - 1, 's')
    elif face == 'glint':                    # eyes wide + gleam
        for ex in (x - 5, x + 5):
            l.ell(ex, ey, 2.2, 1.8, 'W'); l.px(ex, ey, 'K')
        l.px(x - 3, ey - 2, 'Y'); l.px(x + 7, ey - 2, 'Y')
    elif face == 'smug':                     # eyes closed, nose up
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
    # upturned nose
    l.px(x, y + 2, 's'); l.px(x + 1, y + 3, 's'); l.px(x - 1, y + 4, 'K'); l.px(x + 1, y + 4, 'K')
    my = y + 7
    if face in ('grin', 'glint', 'flash', 'smug'):
        l.line(x - 3, my, x + 4, my - 1, 'K'); l.px(x + 4, my - 2, 'K')
    elif face == 'ouch':
        l.ell(x, my + 1, 2.2, 2.2, 'K'); l.px(x, my + 1, 'M')
    elif face == 'oof':
        l.ell(x, my + 1, 3.5, 1.8, 'K'); l.line(x - 2, my, x + 2, my, 'W')
    elif face == 'dizzy':
        l.line(x - 3, my, x - 1, my + 1, 'K'); l.line(x - 1, my + 1, x + 1, my, 'K')
        l.line(x + 1, my, x + 3, my + 1, 'K')


BARON = Look(trunks=baron_trunks, torso=baron_torso, chest=baron_chest, chest_outline=True,
             head_top=baron_head_top, head=baron_head, glove=('P', 'p'), shoulder=19,
             flash={'S': 'W', 's': 'L', 'r': 'R', 'B': 'C', 'P': 'C', 'p': 'B'})


ALL = {
    'baron-monopol': (BARON, 'baron_monopol', ('B', 'n')),
}


def frames(key):
    return boxer.frames(ALL[key][0])
