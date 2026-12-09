# Wave 8 — Highscore list, initials entry, ★ hint (layout spec, design.art)

Preview: `docs/art/preview/w8_highscore_mock.png` (rendered with the real `web/js/font.js` glyphs).
All coordinates are logical 256×240 canvas px. **All words in the mock are placeholders**: the
final German texts come from dev.build (Gemini). Keep the positions and colours; text lengths may change
within the widths given. No new image assets are needed: everything is `drawPixelText` + `rect` +
`outlinedRect` + the existing HUD opponent icon crop.

**Approved by orch-lead (12-09). Two binding notes:**
1. **The list ships EMPTY.** The initials, scores and dates in the mock (NIN, KMX, ROS ...) are placeholders
   only: no seed or demo entries in code or localStorage. An empty list shows 10 empty rows (`---` / `000000`).
2. **`▲` and `▼` must be added to `web/js/font.js`** (glyphs below) before any text uses them;
   `check-font-texts` has to pass.

## Colours (from renderer.js `C` + HUD)
| role | value |
|---|---|
| background | `C.hudBg` `#0b1024` |
| frame border | `C.hudBorder` `#e8edf8` |
| title / active | `C.gold` `#f8d030`, pulse partner `C.goldDark` `#b88810` |
| new-entry band | `C.marxRed` `#d81e28` with 1 px gold border |
| info text | light blue `#88a8f8` |
| dim (headers, empty rows, date) | `#667090` |
| ranks 1/2/3 | gold `#f8d030` / silver `#c8d0e0` / bronze `#d88848`, others white |

Shared frame: `rect(0,0,256,240,bg)` + `outlinedRect(4,4,248,232,bg,border)`.
Candy rule (title underline): x 16..239, 2 px high, 4 px segments alternating `#d81e28` / white.

## 1. Highscore list
| element | spec |
|---|---|
| title | scale 2, gold, centered x128, y12, black shadow |
| candy rule | y30 |
| column headers | y38, dim: rank right-aligned at x26 · name x34 · points right-aligned x104 · opponent x112 · date right-aligned x240 |
| rows | 10 rows, text top `y = 50 + i*16` (i = 0..9) |
| rank | `"${i+1}."` right-aligned at x26, podium colours |
| initials | x34 (3 chars), rank colour |
| points | 6 digits zero-padded, right-aligned x104, white |
| opponent | 12×12 HUD-style portrait crop at (112, y−3): the opponent reached/last fought |
| tag | x128, light blue, max 13 chars (e.g. mode + progress like "TURNIER 3/5" / "EINZEL") |
| date | `DD.MM` right-aligned x240, dim |
| empty row | `---` and `000000` in dim, no icon/tag/date |
| new entry | band `outlinedRect(8, y−4, 240, 15, #d81e28, gold)`; `►` in gold at x8 (no shadow); initials gold, everything else white. Pulse the band border gold↔goldDark every ~16 ticks (no hard blink) |
| footer hint | centered x128, y214, light blue (e.g. "START: WEITER") |

Attract mode: the same screen without a highlighted row; alternate with the title every ~6–8 s.

## 2. Initials entry
| element | spec |
|---|---|
| title | scale 2, gold, centered x128, y16 |
| candy rule | y34 |
| place line | centered x128, y44, white (e.g. "PLATZ 4") |
| score | scale 2, white, centered x128, y56 |
| mode line | 12×12 opponent icon at (90,77) + tag at x106, y80, light blue (centre the pair if the text is longer) |
| letter boxes | 3 boxes 28×32 at x = 80, 114, 148, y104 (centred on x128) |
| letters | scale 3 (15×21) at (box.x+7, y110) |
| done slot | white border 1 px, white letter |
| active slot | gold 2 px border (outer 30×34 at box−1 + inner line), gold letter; gold triangles 7 px wide: ▲ apex at y97 (rows 97..100), ▼ apex at y143 (rows 140..143), centred on box.x+14. Pulse the border gold↔goldDark |
| pending slot | white 1 px border, dim letter |
| hint lines | centered x128, y160 and y172, light blue (e.g. "▲▼ BUCHSTABE ◄► STELLE" / "A/START: OK B: ZURÜCK") |

Start letters: the last initials used on this device (nice for repeat players at the party), else `A A A`.
**Font: `▲` and `▼` do not exist in `font.js` yet.** Proposed glyphs (same size as ◄ ►):
```
'▲': ['00000','00000','00100','01110','11111','00000','00000'],
'▼': ['00000','00000','11111','01110','00100','00000','00000'],
```

## 3. ★ hint in the HUD
Slot: the points row (`hud.json` slots.points, x76, drawn at `ptsY` = 26). While `player.stars >= 1`,
replace the `PUNKTE:` label (left part, x76..~130) with the hint, **score stays right-aligned at x194**:
- gamepad / keyboard: `★ X/START`; touch-NES mode: `★ START` (matches the gold START key)
- colour pulses gold `#f8d030` ↔ goldDark `#b88810` (~16 ticks), no shadow, no hard blink
- priority: exhausted label > ★ hint > `PUNKTE:` label
- it lives entirely inside the HUD box: never touches the ring logos, the opponent or any tell, and it works
  in gamepad mode without wings
- max width 53 px (9 chars) so it never reaches the score (score starts at x159)
