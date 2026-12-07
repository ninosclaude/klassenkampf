# Open-Source-Review: Punch-Out-Klone (Schritt 0)

Geprüft wurden die drei angefragten Repositories auf Lizenz, enthaltene Assets und technische Eignung für *Klassenkampf — Weihnachtsedition*:

1. **`justin-austria/PunchOut`** (Vanilla JS + Canvas)
   - **Lizenz:** Keine Lizenzdatei (`license: null` → alle Rechte vorbehalten).
   - **Assets:** Enthält gerippte Nintendo-NES-Sprites (`little_mac.png`, `glass_joe.png`, `von_kaiser.png`, `ref_mario.png`, `King Hippo.png`) sowie Original-Soundtrack-Dateien (`04-glass-joe-s-theme.mp3`, `11-fight-theme.mp3` etc.).
   - **Urteil:** Ausgeschlossen (keine OSS-Lizenz + geschützte Nintendo-Assets).

2. **`S-Stefan/punch-out-game`** (HTML5/JS)
   - **Lizenz:** Keine Lizenzdatei (`license: null` → alle Rechte vorbehalten).
   - **Assets & Code:** Enthält gerippte Nintendo-Sprites (`little-mac-*.png`, `mike-*.png`, `mario-sprite*.png`) und `Punch-Out-theme.mp3`; monolithisches `js/script.js` ohne modulare Engine.
   - **Urteil:** Ausgeschlossen (keine OSS-Lizenz + geschützte Nintendo-Assets).

3. **`DigbyTheDog/punchout-pico8`** (Pico-8 / Lua)
   - **Lizenz:** Keine Lizenzdatei (`license: null` → alle Rechte vorbehalten).
   - **Technik:** 6-KB-Pico-8-Cartridge (`punchout.p8`) in Lua, nicht als HTML5/iPad-PWA-Basis geeignet.
   - **Urteil:** Ausgeschlossen (keine OSS-Lizenz + falsche Plattform).

## Entscheidung
**Eigener Aufbau von Grund auf** in Vanilla JavaScript (ES-Module) + HTML5 Canvas 2D (logische Auflösung 256×240, fixer 60-Hz-Logik-Tick, WebAudio-Synth, Touch + Web Gamepad API + Tastatur). Das ist lizenzrechtlich 100 % sauber, frei von fremden Assets, exakt auf iPad-First-Latenz und das Spritesheet-Format von `design.art` zugeschnitten und schneller sauber umzusetzen als jede Altlast zu bereinigen.
