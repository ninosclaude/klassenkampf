import sys
from PIL import Image
import marx, opponents, boxer, scene
from px import reanchor_floor
from scenetest import compose
M = marx.frames()
rows = []
for key in opponents.ALL:
    F = opponents.frames(key)
    reanchor_floor(F['kd_down'])
    ims = [compose(F[a], M[b]) for a, b in [x.split(':') for x in sys.argv[2:]]]
    rows.append(ims)
W = len(rows[0]) * 258
out = Image.new('RGBA', (W + 60, len(rows) * 242), (0, 0, 0, 255))
for r, ims in enumerate(rows):
    for i, im in enumerate(ims):
        out.paste(im, (i * 258, r * 242))
    look, pk, (bg, st) = opponents.ALL[list(opponents.ALL)[r]]
    out.paste(scene.border(boxer.portrait(look, bg, st)).to_image(), (W + 6, r * 242 + 4))
out.resize((out.size[0] * 2 // 1, out.size[1] * 2 // 1), Image.NEAREST).save(sys.argv[1])
