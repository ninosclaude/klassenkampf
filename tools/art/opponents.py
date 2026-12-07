"""Opponents #2-4 on the shared front-view rig (boxer.py).  All fictional.

#2 Baron Monopol  – powdered baroque wig, pear belly, blue order sash, ermine waistband,
                    purple velvet gloves.  Clean-shaven, NO top hat / monocle /
                    moustache / tailcoat (keeps clear of a well-known board-game mascot).
#3 Bonus-Bot      – banker robot: boxy chrome head, LED visor eyes, antenna bulb,
                    shirt-collar + red tie on a metal chest, green gloves.
#4 Blech-Baron    – tin-plated show-off strongman: bucket helmet with eye slit,
                    red/white plume, curled circus moustache, breastplate + pauldrons.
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


# ------------------------------------------------------------------ #3 Bonus-Bot
def bot_trunks(l, bx, T0):
    l.poly([(bx - 17, T0), (bx + 17, T0), (bx + 19, T0 + 15), (bx + 2, T0 + 16),
            (bx, T0 + 13), (bx - 2, T0 + 16), (bx - 19, T0 + 15)], 'B')
    l.rect(bx - 17, T0, bx + 17, T0 + 2, 'H')
    l.line(bx - 14, T0 + 3, bx - 16, T0 + 14, 'W'); l.line(bx + 14, T0 + 3, bx + 16, T0 + 14, 'W')


def bot_torso(l, look, bx, sx, T0, lean):
    l.poly([(bx - 14, T0), (bx + 14, T0), (sx + 21, T0 - 24), (sx + 21, T0 - 31),
            (sx - 21, T0 - 31), (sx - 21, T0 - 24)], 'L')
    l.line(sx - 20, T0 - 29, sx - 20, T0 - 24, 'W')
    l.rect(bx - 12, T0 - 3, bx + 12, T0 - 1, 'D')
    for (dx, dy) in ((-17, -28), (17, -28), (-11, -6), (11, -6)):
        l.px(sx + dx, T0 + dy, 'D')
    l.rect(sx - 4, T0 - 36, sx + 4, T0 - 30, 'D')            # neck piston
    l.line(sx - 4, T0 - 34, sx + 4, T0 - 34, 'H')


def bot_chest(l, sx, T0):
    l.poly([(sx - 8, T0 - 31), (sx + 8, T0 - 31), (sx, T0 - 23)], 'W')   # shirt collar
    l.poly([(sx - 2, T0 - 27), (sx + 2, T0 - 27), (sx + 3, T0 - 12), (sx, T0 - 9),
            (sx - 3, T0 - 12)], 'R')                                       # tie
    l.px(sx, T0 - 26, 'r')
    l.rect(sx + 7, T0 - 20, sx + 15, T0 - 13, 'N')                         # chest display
    for (dx, dy) in ((9, -18), (10, -18), (11, -18), (9, -17), (9, -16), (10, -16), (9, -15),
                     (10, -14), (11, -14), (8, -17), (8, -15)):
        l.px(sx + dx + 1, T0 + dy, 'G')


def bot_head_top(l, hc, face):
    x, y = hc
    l.line(x, y - 11, x, y - 19, 'D')
    l.line(x + 1, y - 11, x + 1, y - 19, 'H')
    bulb = 'Y' if face == 'glint' else 'R'
    l.ell(x + .5, y - 21, 2.6, 2.6, bulb)
    l.px(x - .5, y - 22, 'W')


def bot_head(l, hc, face, glasses_dy):
    x, y = hc
    l.ell(x - 12.5, y, 2.5, 3.5, 'D'); l.ell(x + 12.5, y, 2.5, 3.5, 'D')  # ear bolts
    l.rect(x - 11, y - 11, x + 11, y + 10, 'L')
    l.rect(x - 11, y + 8, x + 11, y + 10, 'D')
    l.rect(x - 10, y - 10, x - 6, y - 10, 'W')
    l.px(x - 9, y - 9, 'D'); l.px(x + 9, y - 9, 'D'); l.px(x - 9, y + 6, 'D'); l.px(x + 9, y + 6, 'D')
    vy = y - 6 + glasses_dy
    l.rect(x - 9, vy, x + 9, vy + 6, 'N')                     # visor
    def eye(ex, pat, c):
        for j, row in enumerate(pat):
            for i, v in enumerate(row):
                if v == '#':
                    l.px(ex - 2 + i, vy + 1 + j, c)
    pats = {
        'grin': ["####", "####", "####"],
        'glint': [".##.", "#...", "###.", "#...", ".##."],
        'smug': [".##.", "#..#", "...."],
        'ouch': ["#..#", ".##.", "#..#"],
        'oof': ["....", "####", "...."],
        'dizzy': [".##.", "#.##", ".##."],
    }
    pat = pats.get(face, pats['grin'])
    col = {'glint': 'Y', 'ouch': 'R', 'dizzy': 'Y'}.get(face, 'C')
    if face == 'glint':
        l.rect(x - 9, vy, x + 9, vy + 6, 'N')
        for ex in (x - 4, x + 5):
            for j, row in enumerate(pat):
                for i, v in enumerate(row):
                    if v == '#':
                        l.px(ex - 2 + i, vy + 1 + j * 1, col)
    else:
        eye(x - 4, pat, col); eye(x + 5, pat, col)
    # mouth: LED strip
    my = y + 3
    l.rect(x - 6, my, x + 6, my + 3, 'N')
    if face in ('grin', 'glint', 'smug', 'flash'):
        l.line(x - 5, my + 1, x - 4, my + 2, 'C'); l.line(x - 3, my + 2, x + 3, my + 2, 'C')
        l.line(x + 4, my + 2, x + 5, my + 1, 'C')
    elif face == 'ouch':
        for i in range(-5, 6, 2):
            l.px(x + i, my + 1, 'R'); l.px(x + i + 1, my + 2, 'R')
    elif face == 'oof':
        l.rect(x - 3, my + 1, x + 3, my + 2, 'C')
    elif face == 'dizzy':
        for i in range(-5, 6):
            l.px(x + i, my + 1 + (i % 2), 'Y')


BOT = Look(trunks=bot_trunks, torso=bot_torso, chest=bot_chest, chest_outline=True,
           head_top=bot_head_top, head=bot_head, skin=('L', 'D'), sock='D', shoe='H',
           glove=('G', 'g'), shoulder=21, arm_w=(7, 6),
           flash={'L': 'W', 'D': 'L', 'B': 'C', 'G': 'Y', 'g': 'y', 'H': 'D'})


# ------------------------------------------------------------------ #4 Blech-Baron
def blech_trunks(l, bx, T0):
    l.poly([(bx - 17, T0), (bx + 17, T0), (bx + 19, T0 + 15), (bx + 2, T0 + 16),
            (bx, T0 + 13), (bx - 2, T0 + 16), (bx - 19, T0 + 15)], 'r')
    l.rect(bx - 17, T0, bx + 17, T0 + 3, 'H')
    l.rect(bx - 3, T0, bx + 3, T0 + 3, 'L'); l.px(bx, T0 + 1, 'D')


def blech_torso(l, look, bx, sx, T0, lean):
    l.poly([(bx - 15, T0), (bx + 15, T0), (sx + 24, T0 - 26), (sx + 20, T0 - 31),
            (sx - 20, T0 - 31), (sx - 24, T0 - 26)], 'S')
    l.line(bx + lean * .5, T0 - 12, bx, T0 - 4, 's')
    l.px(bx - 4, T0 - 8, 's'); l.px(bx + 4, T0 - 8, 's'); l.px(bx - 4, T0 - 4, 's'); l.px(bx + 4, T0 - 4, 's')
    l.rect(sx - 6, T0 - 36, sx + 6, T0 - 30, 'S')


def blech_chest(l, sx, T0):
    # tin breastplate
    l.poly([(sx - 16, T0 - 30), (sx + 16, T0 - 30), (sx + 14, T0 - 18), (sx + 6, T0 - 13),
            (sx - 6, T0 - 13), (sx - 14, T0 - 18)], 'L')
    l.line(sx, T0 - 29, sx, T0 - 14, 'D')
    l.line(sx - 12, T0 - 28, sx - 8, T0 - 20, 'W')
    for (dx, dy) in ((-13, -28), (13, -28), (-5, -15), (5, -15)):
        l.px(sx + dx, T0 + dy, 'D')


def blech_over_arms(l, sx, T0):
    for s in (-1, 1):                                        # pauldrons
        l.ell(sx + s * 21, T0 - 28, 7, 5, 'L')
        l.line(sx + s * 16, T0 - 27, sx + s * 27, T0 - 27, 'D')
        l.px(sx + s * 19, T0 - 31, 'W'); l.px(sx + s * 20, T0 - 31, 'W')


def blech_head_top(l, hc, face):
    x, y = hc
    # plume (red/white, a bit christmassy)
    l.poly([(x - 2, y - 13), (x + 3, y - 13), (x + 8, y - 24), (x + 2, y - 27), (x - 3, y - 20)], 'R')
    l.line(x + 1, y - 25, x + 5, y - 22, 'W'); l.line(x - 1, y - 19, x + 2, y - 16, 'W')


def blech_head(l, hc, face, glasses_dy):
    x, y = hc
    l.ell(x, y + 5, 10, 8, 'S')                              # jaw
    l.rect(x - 2, y + 11, x + 2, y + 11, 's')                # chin cleft
    l.px(x, y + 12, 's')
    # bucket helmet
    l.rect(x - 12, y - 13, x + 12, y + 2, 'L')
    l.rect(x - 12, y - 13, x + 12, y - 12, 'D')
    l.line(x - 8, y - 11, x - 8, y + 1, 'W')
    l.line(x + 6, y - 11, x + 6, y + 1, 'D'); l.line(x + 10, y - 11, x + 10, y + 1, 'D')
    for (dx, dy) in ((-11, -10), (11, -10), (-11, 0), (11, 0)):
        l.px(x + dx, y + dy, 'D')
    sy = y - 5 + glasses_dy
    slit = 'Y' if face == 'glint' else 'K'
    l.rect(x - 10, sy, x + 10, sy + 2, slit)
    eyes = {'grin': 'W', 'smug': None, 'ouch': 'R', 'oof': 'W', 'dizzy': 'Y', 'flash': 'W',
            'glint': None}.get(face)
    if eyes:
        for ex in (x - 5, x + 5):
            if face == 'dizzy':
                l.px(ex - 1, sy + 1, eyes); l.px(ex + 1, sy + 1, eyes)
            elif face == 'oof':
                l.px(ex, sy + 1, eyes)
            else:
                l.rect(ex - 1, sy + 1, ex + 1, sy + 1, eyes)
    elif face == 'smug':
        for ex in (x - 5, x + 5):
            l.rect(ex - 1, sy + 2, ex + 1, sy + 2, 'W')
    # curled circus moustache (brown, handlebar)
    my = y + 5
    l.poly([(x - 9, my - 1), (x, my - 2), (x + 9, my - 1), (x + 5, my + 1), (x, my), (x - 5, my + 1)], 'O')
    l.line(x - 9, my - 1, x - 11, my - 4, 'O'); l.px(x - 10, my - 5, 'O')
    l.line(x + 9, my - 1, x + 11, my - 4, 'O'); l.px(x + 10, my - 5, 'O')
    mo = my + 3
    if face in ('grin', 'glint', 'flash'):
        l.rect(x - 4, mo, x + 4, mo + 1, 'W'); l.line(x - 4, mo + 2, x + 4, mo + 2, 'K')
    elif face == 'smug':
        l.line(x - 3, mo + 1, x + 3, mo, 'K')
    elif face == 'ouch':
        l.ell(x, mo + 1, 2.2, 2, 'K')
    elif face == 'oof':
        l.ell(x, mo + 1, 3.5, 1.7, 'K')
    elif face == 'dizzy':
        l.line(x - 3, mo + 1, x - 1, mo, 'K'); l.line(x - 1, mo, x + 1, mo + 1, 'K')
        l.line(x + 1, mo + 1, x + 3, mo, 'K')


BLECH = Look(trunks=blech_trunks, torso=blech_torso, chest=blech_chest, chest_outline=True,
             over_arms=blech_over_arms, head_top=blech_head_top, head=blech_head,
             glove=('L', 'D'), shoulder=22,
             flash={'S': 'W', 's': 'L', 'L': 'W', 'D': 'L', 'r': 'R', 'O': 'Y'})


ALL = {
    'baron-monopol': (BARON, 'baron_monopol', ('B', 'n')),
    'bonus-bot': (BOT, 'bonus_bot', ('G', 'g')),
    'blech-baron': (BLECH, 'blech_baron', ('D', 'H')),
}


def frames(key):
    return boxer.frames(ALL[key][0])
