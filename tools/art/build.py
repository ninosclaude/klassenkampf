"""Generate all wave-1 art into web/assets/.  Run: python3 tools/art/build.py

Format (agreed with dev.build): PNG sheet + JSON
  {"image": "...png", "anchor": "bottom-center",
   "frames": {"id": {"x","y","w","h","ox":0,"oy":0}}}
Every frame is padded so its bottom row IS the feet line, centred; oy=1 makes dev's
loader (drawY = anchorY - h + oy) put that row exactly on anchorY.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from PIL import Image  # noqa: E402
import marx, miethai, scene, opponents, boxer, logo, leberkaes, wave6, controller  # noqa: E402
from px import anchored_frame, reanchor_floor, pack, FONT, FONT_CHARS, Layer  # noqa: E402

OUT = os.path.normpath(os.path.join(HERE, '..', '..', 'web', 'assets'))


def write_sheet(name, frames, note):
    ims = {}
    for fid, lay in frames.items():
        im, w, h = anchored_frame(lay)
        ims[fid] = im
    sheet, rects = pack(ims, max_w=512)
    sheet.save(os.path.join(OUT, f'{name}.png'))
    meta = {
        'image': f'{name}.png',
        'anchor': 'bottom-center',
        'note': note,
        'frames': {fid: dict(x=r[0], y=r[1], w=r[2], h=r[3], ox=0, oy=1)
                   for fid, r in sorted(rects.items())},
    }
    with open(os.path.join(OUT, f'{name}.json'), 'w') as f:
        json.dump(meta, f, indent=1, ensure_ascii=False)
    return sheet.size, len(rects)


def main():
    os.makedirs(OUT, exist_ok=True)
    M = marx.frames(); reanchor_floor(M['ko'])
    G = miethai.frames(); reanchor_floor(G['kd_down'])
    print('marx', write_sheet('marx', M,
          'Bottom row of each frame = feet line at the anchor (128,239). hit_flash = 1-2 frames white flash on hit.'))
    print('miet-hai', write_sheet('miet-hai', G,
          'Anchor (128,200). Tells: jab=glasses lift+glint; hook=arm far back, alternate hook_telegraph_1/2; '
          'uppercut=crouch, alternate uppercut_telegraph_1/2 (body flash). hit_flash optional.'))

    for key, (look, pkey, _) in opponents.ALL.items():
        F = opponents.frames(key); reanchor_floor(F['kd_down'])
        print(key, write_sheet(key, F, 'Anchor (128,200). Same frame IDs and tell rules as miet-hai.'))
    for key in wave6.ALL:
        F = wave6.frames(key); reanchor_floor(F['kd_down'])
        print(key, write_sheet(key, F, 'Anchor (128,200). Tells: see tools/art/wave6.py docstring.'))
    F = leberkaes.frames(); reanchor_floor(F['kd_down'])
    print(leberkaes.KEY, write_sheet(leberkaes.KEY, F,
          'Anchor (128,200). Tells: jab=crown flashes gold; hook=moustache flicks up, alternate '
          'hook_telegraph_1/2; uppercut=body chalk-white, alternate uppercut_telegraph_1/2.'))

    scene.ring().to_image().save(os.path.join(OUT, 'ring.png'))
    scene.title().to_image().save(os.path.join(OUT, 'title.png'))

    # portraits 48x48 incl. 2px frame
    ports = {'marx': scene.portrait_marx(), 'miet_hai': scene.portrait_miethai(),
             'trainer': scene.portrait_trainer()}
    for key, (look, pkey, (bg, stripe)) in opponents.ALL.items():
        ports[pkey] = boxer.portrait(look, bg, stripe)
    for key, (look, pkey, pbg, pS, pdy) in wave6.ALL.items():
        ports[pkey] = boxer.portrait(look, *pbg, S=pS, dy=pdy)
    ports[leberkaes.PKEY] = boxer.portrait(leberkaes.LOOK, *leberkaes.PBG, S=1.0, dy=5)
    sheet = Image.new('RGBA', (48 * len(ports), 48), (0, 0, 0, 0))
    pj = {'image': 'portraits.png', 'frames': {}}
    for i, (k, p) in enumerate(ports.items()):
        sheet.paste(scene.border(p).to_image(), (i * 48, 0))
        pj['frames'][k] = dict(x=i * 48, y=0, w=48, h=48)
    sheet.save(os.path.join(OUT, 'portraits.png'))
    json.dump(pj, open(os.path.join(OUT, 'portraits.json'), 'w'), indent=1)

    # hosts' logo (pixel adaptation) for the game to draw
    logo.logo_big().to_image().save(os.path.join(OUT, 'logo.png'))
    logo.logo_small().to_image().save(os.path.join(OUT, 'logo-small.png'))

    # PWA / home-screen icons: Marx portrait + logo on night blue, crisp nearest-neighbour
    ICONS = os.path.normpath(os.path.join(OUT, '..', 'icons'))
    os.makedirs(ICONS, exist_ok=True)
    big = Image.new('RGBA', (512, 512), (16, 28, 80, 255))
    pm = scene.border(scene.portrait_marx(), 'Y', 'K').to_image().resize((288, 288), Image.NEAREST)
    big.alpha_composite(pm, (112, 22))
    lg = logo.logo_big().to_image()
    lg = lg.resize((lg.size[0] * 3, lg.size[1] * 3), Image.NEAREST)
    big.alpha_composite(lg, ((512 - lg.size[0]) // 2, 512 - 22 - lg.size[1]))
    big.convert('RGB').save(os.path.join(ICONS, 'icon-512.png'))
    for n, name in ((192, 'icon-192.png'), (180, 'apple-touch-icon.png')):
        big.convert('RGB').resize((n, n), Image.LANCZOS).save(os.path.join(ICONS, name))

    # on-screen retro gamepad (wave 7) + 9-slice overlay button frames
    csheet, cmeta = controller.sheet()
    csheet.save(os.path.join(OUT, 'controller.png'))
    json.dump(cmeta, open(os.path.join(OUT, 'controller.json'), 'w'), indent=1)
    for kind, name in (('normal', 'btn9.png'), ('primary', 'btn9-primary.png'), ('down', 'btn9-down.png')):
        controller.nine(kind).save(os.path.join(OUT, name))

    # HUD
    h, slots = scene.hud()
    h.to_image().save(os.path.join(OUT, 'hud.png'))
    json.dump({'image': 'hud.png', 'x': 0, 'y': 0, 'w': 256, 'h': 40,
               'note': 'Static HUD frame, no text. Render numbers/labels with font5x7 into these slots. '
                       'Bars: fill w*value from the left in "color", rest "empty".',
               'slots': slots}, open(os.path.join(OUT, 'hud.json'), 'w'), indent=1)

    # font: white glyphs on transparent, 6px cell (5px glyph + 1px spacing), 8px rows
    cols = 16
    rows = (len(FONT_CHARS) + cols - 1) // cols
    fl = Layer(cols * 6, rows * 8, 0, 0)
    for i, ch in enumerate(FONT_CHARS):
        fl.text(ch, (i % cols) * 6, (i // cols) * 8, 'W')
    fl.to_image().save(os.path.join(OUT, 'font5x7.png'))
    json.dump({'image': 'font5x7.png', 'cellW': 6, 'cellH': 8, 'glyphW': 5, 'glyphH': 7,
               'advance': 6, 'columns': cols, 'chars': FONT_CHARS,
               'note': 'Uppercase only: render text.toUpperCase() ("ß" becomes "SS", which is fine). '
                       'White glyphs: tint via offscreen canvas + globalCompositeOperation "source-in". '
                       'Unknown char -> "?".'},
              open(os.path.join(OUT, 'font.json'), 'w'), indent=1, ensure_ascii=False)
    print('ok ->', OUT)


if __name__ == '__main__':
    main()
