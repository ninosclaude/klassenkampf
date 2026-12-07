"""Compose the fight scene the way the game will draw it, for readability checks."""
import sys
from PIL import Image
import marx, miethai, scene
from px import anchored_frame, reanchor_floor

MARX_A = (128, 239)
OPP_A = (128, 200)


def compose(opp_layer, marx_layer):
    bg = scene.ring().to_image()
    for lay, (ax, ay) in ((opp_layer, OPP_A), (marx_layer, MARX_A)):
        im, w, h = anchored_frame(lay)
        bg.alpha_composite(im, (ax - w // 2, ay - h + 1))
    return bg


def grid(pairs, path, scale=3, cols=3):
    ims = [compose(o, m) for o, m in pairs]
    rows = (len(ims) + cols - 1) // cols
    out = Image.new('RGBA', (cols * 258, rows * 242), (0, 0, 0, 255))
    for i, im in enumerate(ims):
        out.paste(im, ((i % cols) * 258, (i // cols) * 242))
    out.resize((out.size[0] * scale, out.size[1] * scale), Image.NEAREST).save(path)


if __name__ == '__main__':
    M = marx.frames(); reanchor_floor(M['ko'])
    G = miethai.frames(); reanchor_floor(G['kd_down'])
    pairs = [(G[a], M[b]) for a, b in [x.split(':') for x in sys.argv[2:]]]
    grid(pairs, sys.argv[1], scale=2)
