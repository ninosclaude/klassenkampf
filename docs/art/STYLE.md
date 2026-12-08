# Klassenkampf – Weihnachtsedition · Style Guide (Welle 1)

The yardstick is the **readability of a 1987 NES boxing game**, but in our own design.
Concept art = mood only. In the game everything is **noticeably plainer**: flat colours, bold black outlines, calm floor.

## 1. Resolution & scaling
- Logical: **256×240**, nearest-neighbour only (`imageSmoothingEnabled = false`), integer scaling.
- iPad Pro 13" (1366×1032 CSS px): **×4 = 1024×960**, roughly 170 px margin on each side for touch buttons.
- Scene + HUD sit entirely inside 256×240. Decorate the margins at most very plainly (dark navy `#101c50`, maybe a single string of lights). Agree any decoration with dev.build.

## 2. Palette (flat, no gradients)
| Key | RGB | Use |
|---|---|---|
| K | `#000000` | Outline (1 px, around every part, also between overlapping parts) |
| W | `#fcfcfc` | Beard, hat trim, snow, glove cuffs, hit flash |
| L / D | `#bcbcbc` / `#747474` | Beard/hair shading, Hai fin |
| H | `#2c283c` | Hair, shoes (dark, but not outline black) |
| R / r | `#d82800` / `#881400` | Marx: hat, gloves, trunks · banner · ropes |
| S / s | `#fcbc94` / `#cc744c` | Skin / skin shading |
| Y / y | `#f8b800` / `#ac7000` | Gold: Hai gloves, chain, € · star · lights |
| P / p | `#7844dc` / `#40208c` | Hai trunks |
| C | `#3cbcfc` | Glint, sweat, highlights |
| N | `#101c50` | HUD band, hall, title background |
| n / c | `#203478` / `#986858` | Crowd (silhouettes / faces, deliberately muted) |
| F / f | `#2850a8` / `#3460bc` | **Ring floor**: one flat, calm blue |
| G / g | `#00a800` / `#005800` | Christmas trees, lights, trainer |

Rule: characters have the **saturated** colours, the background the **muted** ones. That's what makes dodging and countering readable.

## 3. Screen layout (256×240)
```
y   0..39   HUD band (hud.png), no scene
y  40..51   place-name band (logo purple): UNTERSCHLEISSHEIM twice, left x 9..109 + right x 147..247. Keep free of quotes/callouts/particles (quote strip lives at y 227..238). Opponents may overlap only the middle (highest pixel y44, x120..152).
y  52..77   two mini logos of the hosts (`logo-small.png`, no lettering) hung on the top rope at x 22 and x 162 (72×26 each), clear of the opponent's head
y  52..57   string of lights (4 colours, alternating)
y  52..92   crowd: 3 rows, muted, some Santa hats, no detail
y  64/74/84 ropes, candy-cane red/white, posts with snow cap at x 12 / 238
y  92..99   apron at the back of the ring (dark red, white stars)
y 100..239  floor: flat blue, NO pattern
```
- **Opponent anchor (feet): (128,200)**, **Marx anchor (feet): (128,239)** (bottom edge). Marx is drawn last and only covers the opponent's legs; **face, shoulders, gloves (= the tells) stay clear**.
- Opponent fills ~60% of the height (~150 px). That makes the tells readable from 1 m on the iPad.
- Marx **lunges upwards** when punching (baked into the frames): head punch → glove at the opponent's chin, body punch → at the belly.
- Opponent strikes end at Marx's head height (~y 180). Dodges move Marx ±17 px, so a hit and a dodge are clearly told apart.
- Frame convention: the bottom row of each frame = feet line, centred horizontally → `drawImage(sheet, f.x,f.y,f.w,f.h, ax - f.w/2, ay - f.h + 1, f.w, f.h)`. Dodges and lean are **baked into the frames**.

## 4. Sprite sizes
| Figure | Height | Width (guard) | Notes |
|---|---|---|---|
| Marx (back view) | ~83 px | ~46 px | Geometry scale ×1.15 (agreed 2026-12-07); still smaller/narrower than the opponent; dodge ±20 px plus lean |
| Miet-Hai (front view) | ~150 px | ~80 px | Drawn at geometry scale ×1.3 (bigger shapes, still 1-px outlines, no pixel doubling) |
| Portraits | 48×48 incl. 2 px frame | | Between rounds / cornerman |

## 5. Characters
**Marx:** back view. White-grey mane and **beard fanning out to the sides** (that's how you recognise him from behind), red Santa hat with white trim and the tip flopping to the right, red gloves with white cuffs, red trunks.
- Head punch = glove ends **above** his head. Body punch = glove at head height **beside** him, torso lower.
- Hit = gloves flung out wide, plus a 1-frame white flash (`hit_flash`).

**Miet-Hai** (fictional): dorsal-fin quiff, sunglasses, shark-tooth grin, gold chain with **house key**, purple trunks with gold € belt, gold gloves.
- **Every attack has its own unmistakable tell** (players learn them):
  - Jab: glasses lift + small glint (short)
  - Hook: arm pulled far back + glasses flash white (alternate `hook_telegraph_1/2`)
  - Uppercut: crouches, glove low, **whole body flashes pale** (alternate `uppercut_telegraph_1/2`)
- Suggested alternation: 100 ms per tell frame, plus a matching tell sound effect.

**Opponents #2–5** (same rig `tools/art/boxer.py`, same 25 frame IDs, anchor (128,200); human caricatures only, all fictional). Order: Miet-Hai, Kryptobro, Baron Monopol, Tech-Millionär, König Leberkäs.
| ID (source) | Silhouette | Jab tell | Hook tell (alternate `_1/_2`) | Uppercut tell |
|---|---|---|---|---|
| `kryptobro` (`wave6.py`) | neon-green tracksuit with **single** white stripes, sunglasses, skewed Santa hat, chain with a **fantasy coin** (diamond, no real currency sign), pink gloves, white sneakers | shades slide up + glint | **laser eyes** (red beams) | body white |
| `baron-monopol` (`opponents.py`) | white baroque wig with holly, pear belly, blue order sash, ermine waistband, purple velvet gloves, **clean-shaven, no top hat/monocle/tailcoat** | eyes wide + gold gleam | arm back + gleam | body pale, sash light blue |
| `tech-millionaer` (`wave6.py`) | grey fleece vest, light-blue shirt, undercut + top knot with a **red-white bow**, chunky generic **VR headset** (= armoredHead), headset mic, white gloves | **green LED burst** left of the headset | **cyan glow rays** from the VR headset | body white |
| `koenig-leberkaes` (`leberkaes.py`) | Festzelt landlord: bald, green Trachtenhut + Gamsbart + tiny crown, ginger Zwirbelbart, **no glasses**, white-blue checked shirt (fabric only), suspenders with Brezn, Lederhose, blue gloves | **crown flashes gold** | **moustache flicks up** | body chalk-white |

Rule: within one opponent the three tells must be different in kind (colour/place), never two "glints" (see the Miet-Hai jab/hook lesson). Tells must sit **outside the guarding glove** (above/beside the head) or they are invisible in hook_telegraph.

Portraits: `portraits.json` → `marx, miet_hai, trainer, baron_monopol, kryptobro, tech_millionaer, koenig_leberkaes`.

## 6. HUD (own layout, not the NES pixel layout)
Three panels (white frame on black): **left** heart + star stacked, **centre** mini heads + 2 bars (Marx red, opponent gold) + points line, **right** timer + round. No text in the image; dev.build renders numbers and labels with `font5x7.png` into the slots from `hud.json`.

## 7. Christmas: charming, never cluttered
Allowed: candy-cane ropes, string of lights, Santa hats in the crowd, snow on the posts, snowy town on the title screen.
Not allowed in the fight scene: falling snow over the fighters, flashing lights, decoration in the floor area.

## 8. Boundaries
- No Nintendo sprites, characters or HUD pixels traced over; all figures are generated from our own shapes.
- Opponents are entirely fictional. **Baron Monopol** gets his own silhouette (**not** top hat + monocle + white moustache + tailcoat, which is the Monopoly mascot).
- In-game text comes from dev.build (Gemini). The images only contain the logo, the banner/apron lettering and no in-game text.

## 9. Regeneration
Everything is generated by script, nothing painted by hand: `python3 tools/art/build.py` → `web/assets/*`.
Previews: `tools/art/scenetest.py <out.png> <oppFrame>:<marxFrame> …` composites ring + figures at the real anchors.

## On-screen controller (wave 7)

`tools/art/controller.py` → `controller.png/json` + `btn9*.png`. Our own 8-bit pad (light-grey case, black face,
grey stripes, cross D-pad, SELECT/START pills, red round B/A). **No Nintendo logo or lettering**; branding is only
"KLASSEN KAMPF" + a red star. Two 38×132 wings for the side docks (4x = 152 CSS px), one canvas each, integer scale.
Every part has a pressed frame; START has a gold `start_star` variant while Marx holds a star. D-pad arms are 11 px
(44 CSS px), so the touch area is much larger than the graphic and the direction is resolved by angle. Hidden when a real gamepad connects.
9-slice `btn9*.png` are 4x pre-scaled (48×48, slice 16) for CSS border-image.
