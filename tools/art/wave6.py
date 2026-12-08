"""Wave 6: two human capital caricatures, strictly fictional (no real person, no real brand).

KRYPTOBRO ('kryptobro', slot 2)
  young guy in a neon-green tracksuit, sunglasses, skewed Santa hat, gold chain with a
  generic fantasy coin (diamond emblem, NOT a real currency sign), pink gloves, white sneakers.
  Tells: jab = sunglasses slide up + glint | hook = LASER EYES (alternating) | uppercut = white.

TECH-MILLIONÄR ('tech-millionaer', slot 4; armoredHead in the engine)
  grey fleece vest over a light-blue shirt, undercut with a small top knot, a chunky
  generic 8-bit VR headset over the eyes (the 'helmet' that blocks head punches), keynote
  headset mic, holly pin, white gloves.
  Tells: jab = mic tip blinks green | hook = VR front glows bright (alternating) | uppercut = white.
"""
import boxer
from boxer import Look
from px import IDX


# ================================================================== KRYPTOBRO
def kb_trunks(l, bx, T0):            # tracksuit shorts part: same green, white side stripes
    l.poly([(bx - 18, T0), (bx + 18, T0), (bx + 20, T0 + 15), (bx + 2, T0 + 16),
            (bx, T0 + 13), (bx - 2, T0 + 16), (bx - 20, T0 + 15)], 'G')
    l.rect(bx - 18, T0, bx + 18, T0 + 2, 'H')                 # black waistband
    l.line(bx - 17, T0 + 3, bx - 19, T0 + 14, 'W'); l.line(bx + 17, T0 + 3, bx + 19, T0 + 14, 'W')
    l.px(bx - 2, T0 + 1, 'W'); l.px(bx + 2, T0 + 1, 'W')      # drawstring


def kb_torso(l, look, bx, sx, T0, lean):   # tracksuit jacket, zipped half open, hood behind the neck
    l.poly([(bx - 16, T0), (bx + 16, T0), (sx + 22, T0 - 26), (sx + 18, T0 - 32),
            (sx - 18, T0 - 32), (sx - 22, T0 - 26)], 'G')
    l.ell(sx, T0 - 33, 11, 4, 'g')                            # hood bunched at the neck
    l.rect(sx - 5, T0 - 37, sx + 5, T0 - 31, 'S')
    l.poly([(sx - 5, T0 - 32), (sx, T0 - 20), (sx + 5, T0 - 32)], 'S')   # open zip V
    l.line(sx, T0 - 20, bx, T0 - 1, 'W')                       # zip
    for s in (-1, 1):                                          # white stripes on the shoulders
        l.line(sx + s * 12, T0 - 31, sx + s * 21, T0 - 26, 'W')
    l.line(bx - 13, T0 - 3, bx + 13, T0 - 3, 'g')              # hem rib


def kb_chest(l, sx, T0):            # gold chain + fantasy coin (diamond emblem)
    for t in range(0, 12):
        x = sx - 9 + t * .8
        y = T0 - 31 + t * 1.1
        l.px(x, y, 'Y' if t % 2 else 'y'); l.px(2 * sx - x, y, 'Y' if t % 2 else 'y')
    cx, cy = sx, T0 - 16
    l.ell(cx, cy, 4.2, 4.2, 'Y'); l.ell(cx, cy, 3, 3, 'y')
    l.px(cx, cy - 2, 'W'); l.px(cx - 1, cy - 1, 'W'); l.px(cx + 1, cy - 1, 'W')
    l.px(cx - 2, cy, 'W'); l.px(cx + 2, cy, 'W'); l.px(cx - 1, cy + 1, 'W'); l.px(cx + 1, cy + 1, 'W')
    l.px(cx, cy + 2, 'W'); l.px(cx, cy, 'Y')


def kb_head_top(l, hc, face):       # skewed Santa hat, pompom hanging to the right
    x, y = hc
    l.poly([(x - 12, y - 8), (x + 9, y - 12), (x + 13, y - 18), (x + 20, y - 15), (x + 5, y - 22),
            (x - 8, y - 17)], 'R')
    l.line(x - 6, y - 16, x + 6, y - 19, 'r')
    l.ell(x + 20, y - 13, 3.2, 3.2, 'W')
    l.poly([(x - 13, y - 10), (x + 11, y - 14), (x + 12, y - 10), (x - 12, y - 6)], 'W')


def kb_head(l, hc, face, glasses_dy):
    x, y = hc
    jab = face == 'glint' and glasses_dy < 0
    hook = face == 'glint' and glasses_dy == 0
    l.ell(x - 11, y + 2, 2.5, 3.5, 'S'); l.ell(x + 11, y + 2, 2.5, 3.5, 'S')
    l.ell(x, y + 2, 10, 10.5, 'S')
    # messy brown fringe under the hat
    for dx in (-8, -4, 0, 4):
        l.poly([(x + dx - 2, y - 8), (x + dx + 3, y - 8), (x + dx + 1, y - 3)], 'O')
    l.line(x - 9, y - 7, x + 9, y - 8, 'O')
    l.px(x, y + 4, 's'); l.px(x + 1, y + 5, 's')               # nose
    gy = y - 1 + glasses_dy
    if face == 'dizzy':
        for ex in (x - 5, x + 5):
            l.px(ex - 1, y - 3, 'K'); l.px(ex + 1, y - 1, 'K'); l.px(ex, y - 2, 'K')
            l.px(ex + 1, y - 3, 'K'); l.px(ex - 1, y - 1, 'K')
        gy = y + 2
    if jab:   # shades pushed up: eyes visible underneath
        for ex in (x - 5, x + 5):
            l.ell(ex, y + 1, 1.5, 1.5, 'K')
    lens = 'W' if jab else ('R' if hook else 'H')
    tilt = 1 if face in ('ouch', 'dizzy') else 0
    l.poly([(x - 10, gy), (x - 2, gy), (x - 3, gy + 3), (x - 9, gy + 3)], lens)   # wayfarer-ish
    l.poly([(x + 2, gy + tilt), (x + 10, gy + tilt), (x + 9, gy + 3 + tilt), (x + 3, gy + 3 + tilt)], lens)
    l.line(x - 11, gy - 1, x + 11, gy - 1, 'K'); l.line(x - 2, gy + 1, x + 2, gy + 1, 'K')
    if lens == 'H':
        l.px(x - 8, gy + 1, 'M'); l.px(x + 4, gy + 1 + tilt, 'M')
    if hook:  # LASER EYES: beams shooting out sideways and down, white core
        for s in (-1, 1):
            ex = x + s * 6
            l.line(ex, gy + 1, ex + s * 26, gy + 12, 'R', w=3)
            l.line(ex, gy + 1, ex + s * 26, gy + 12, 'W')
    # mouth + tiny goatee
    my = y + 6
    if face in ('grin', 'glint', 'smug', 'flash'):
        l.rect(x - 5, my, x + 5, my + 2, 'W'); l.line(x - 5, my + 3, x + 5, my + 3, 'K')
        l.line(x - 6, my - 1, x - 5, my, 'K'); l.line(x + 5, my, x + 6, my - 1, 'K')
    elif face == 'ouch':
        l.ell(x, my + 2, 3, 3, 'K'); l.ell(x, my + 2.5, 1.6, 1.6, 'M')
    elif face == 'oof':
        l.ell(x, my + 2, 4, 2.2, 'K'); l.rect(x - 3, my + 1, x + 3, my + 1, 'W')
    elif face == 'dizzy':
        l.line(x - 5, my + 2, x + 5, my + 1, 'K'); l.px(x + 4, my + 3, 'M')
    l.rect(x - 1, my + 5, x + 1, my + 7, 'O')


KRYPTO = Look(trunks=kb_trunks, torso=kb_torso, chest=kb_chest, chest_outline=False,
              head_top=kb_head_top, head=kb_head, glove=('M', 'c'), limb=('G', 'g'),
              sock='W', shoe='W', shoulder=20,
              flash={'S': 'W', 's': 'L', 'G': 'W', 'g': 'L', 'M': 'W', 'c': 'L', 'O': 'L',
                     'H': 'D', 'R': 'W', 'r': 'L', 'y': 'L', 'Y': 'W'})


# ================================================================== TECH-MILLIONÄR
def tm_trunks(l, bx, T0):           # chino shorts
    l.poly([(bx - 18, T0), (bx + 18, T0), (bx + 20, T0 + 15), (bx + 2, T0 + 16),
            (bx, T0 + 13), (bx - 2, T0 + 16), (bx - 20, T0 + 15)], 'F')
    l.rect(bx - 18, T0, bx + 18, T0 + 2, 'n')
    l.rect(bx - 2, T0, bx + 2, T0 + 2, 'L')                   # buckle
    l.line(bx + 11, T0 + 5, bx + 13, T0 + 14, 'f')


def tm_torso(l, look, bx, sx, T0, lean):   # light-blue shirt + grey fleece vest
    l.poly([(bx - 16, T0), (bx + 16, T0), (sx + 22, T0 - 26), (sx + 18, T0 - 31),
            (sx - 18, T0 - 31), (sx - 22, T0 - 26)], 'C')
    for s in (-1, 1):                                          # short shirt sleeves
        l.ell(sx + s * 20, T0 - 27, 5, 4, 'C')
    l.rect(sx - 5, T0 - 36, sx + 5, T0 - 30, 'S')


def tm_chest(l, sx, T0):            # fleece vest panels, zip, holly pin
    for s in (-1, 1):
        l.poly([(sx + s * 3, T0 - 31), (sx + s * 17, T0 - 31), (sx + s * 18, T0 - 25),
                (sx + s * 16, T0), (sx + s * 2, T0)], 'L')
        l.line(sx + s * 15, T0 - 22, sx + s * 14, T0 - 2, 'D')
        l.line(sx + s * 6, T0 - 31, sx + s * 3, T0 - 27, 'D')   # stand-up collar
    l.line(sx - 2, T0 - 27, sx - 2, T0, 'D'); l.line(sx + 2, T0 - 27, sx + 2, T0, 'D')
    l.px(sx + 2, T0 - 20, 'W')                                  # zip pull
    l.poly([(sx - 12, T0 - 20), (sx - 8, T0 - 22), (sx - 9, T0 - 18)], 'G')   # holly pin
    l.poly([(sx - 12, T0 - 20), (sx - 15, T0 - 23), (sx - 11, T0 - 23)], 'G')
    l.px(sx - 11, T0 - 20, 'R'); l.px(sx - 10, T0 - 19, 'R')


def tm_head_top(l, hc, face):       # slick top with a small knot
    x, y = hc
    l.ell(x, y - 7, 9.5, 5.5, 'O')
    l.ell(x + 1, y - 14, 3.5, 3, 'O'); l.px(x, y - 15, 'o')
    l.line(x - 6, y - 10, x + 5, y - 11, 'o')
    # Christmas: red-white bow around the knot
    bx, by = x + 1, y - 12
    l.poly([(bx, by), (bx - 7, by - 4), (bx - 7, by + 3)], 'R')
    l.poly([(bx, by), (bx + 7, by - 4), (bx + 7, by + 3)], 'R')
    l.line(bx - 6, by - 2, bx - 6, by + 1, 'W'); l.line(bx + 6, by - 2, bx + 6, by + 1, 'W')
    l.line(bx - 1, by + 1, bx - 3, by + 5, 'r'); l.line(bx + 1, by + 1, bx + 3, by + 5, 'r')
    l.ell(bx, by, 1.6, 1.6, 'W')


def tm_head(l, hc, face, glasses_dy):
    x, y = hc
    jab = face == 'glint' and glasses_dy < 0
    hook = face == 'glint' and glasses_dy == 0
    l.ell(x - 11, y + 2, 2.5, 3.5, 'S'); l.ell(x + 11, y + 2, 2.5, 3.5, 'S')
    l.ell(x, y + 2, 10, 10.5, 'S')
    l.rect(x - 10, y - 5, x - 8, y + 1, 'D'); l.rect(x + 8, y - 5, x + 10, y + 1, 'D')  # shaved sides
    l.ell(x, y - 6, 9, 3, 'O')                                    # top hair over the forehead
    # VR headset: strap + chunky box over the eyes
    l.rect(x - 12, y - 1, x + 12, y + 1, 'H')
    front = 'W' if hook else 'C'
    l.rect(x - 10, y - 3, x + 10, y + 3, 'L')
    l.rect(x - 9, y - 2, x + 9, y + 2, front)
    l.line(x - 9, y + 2, x + 9, y + 2, 'D' if not hook else 'C')
    l.px(x - 8, y - 2, 'W'); l.px(x - 7, y - 2, 'W')
    if hook:   # VR glow radiating above and beside the head (clear of the guarding glove)
        for (dx, dy, ex, ey) in ((-12, -3, -22, -10), (-11, -6, -17, -16), (0, -8, 0, -26),
                                 (11, -6, 17, -16), (12, -3, 22, -10), (-13, 1, -23, 1),
                                 (13, 1, 23, 1)):
            l.line(x + dx, y + dy, x + ex, y + ey, 'C', w=2)
            l.line(x + dx, y + dy, x + ex, y + ey, 'W')
    # status LED on the visible left side of the headset: green on the jab
    l.rect(x - 12, y - 2, x - 11, y - 1, 'G' if jab else 'D')
    if jab:
        for (ex, ey) in ((-18, -2), (-16, -7), (-16, 3)):
            l.line(x - 13, y - 1, x + ex, y + ey, 'G', w=2)
    if face == 'dizzy':                                            # visor slipped: swirl stars
        l.px(x - 4, y - 1, 'Y'); l.px(x + 4, y + 1, 'Y')
    # headset mic from the right ear to the mouth corner; tip blinks green on the jab
    l.line(x + 11, y + 3, x + 5, y + 8, 'K')
    tip = 'G' if jab else 'D'
    l.ell(x + 5, y + 8, 1.4, 1.4, tip)
    if jab:
        l.px(x + 3, y + 6, 'W'); l.px(x + 8, y + 11, 'W'); l.px(x + 2, y + 10, 'W')
    l.px(x, y + 4, 's'); l.px(x - 1, y + 5, 's')                  # nose
    my = y + 8
    if face in ('grin', 'glint', 'smug', 'flash'):                # tight keynote smile
        l.line(x - 4, my, x + 2, my, 'K'); l.px(x - 5, my - 1, 'K'); l.px(x + 3, my - 1, 'K')
        l.line(x - 3, my + 1, x + 1, my + 1, 'W')
    elif face == 'ouch':
        l.ell(x - 1, my + 1, 2.5, 2.5, 'K'); l.px(x - 1, my + 1, 'M')
    elif face == 'oof':
        l.ell(x - 1, my + 1, 3.5, 1.8, 'K'); l.line(x - 3, my, x + 1, my, 'W')
    elif face == 'dizzy':
        l.line(x - 5, my + 1, x - 2, my, 'K'); l.line(x - 2, my, x + 2, my + 1, 'K')


TECH = Look(trunks=tm_trunks, torso=tm_torso, chest=tm_chest, chest_outline=True,
            head_top=tm_head_top, head=tm_head, glove=('W', 'L'), shoe='W', sock='L',
            shoulder=20,
            flash={'S': 'W', 's': 'L', 'C': 'W', 'L': 'W', 'D': 'L', 'O': 'L', 'o': 'W',
                   'F': 'C', 'n': 'B', 'H': 'D', 'G': 'W', 'R': 'W', 'r': 'L'})


# key, look, portrait key, portrait (bg, stripe), portrait S, portrait dy
ALL = {
    'kryptobro': (KRYPTO, 'kryptobro', ('C', 'B'), 1.1, 6),
    'tech-millionaer': (TECH, 'tech_millionaer', ('n', 'N'), 1.1, 7),
}


def frames(key):
    return boxer.frames(ALL[key][0])
