#!/usr/bin/env node
// Prüft (1) ob JEDES Zeichen in web/js/texts.js als Glyph in web/js/font.js existiert
// und (2) ob alle Coach-Tipps, Intro-Zitate und Ergebnis-Banner sicher in ihre Canvas-Boxen passen.

import assert from 'node:assert/strict';
import { GLYPHS, wrapPixelText, measurePixelText } from '../../web/js/font.js';
import { TEXTS } from '../../web/js/texts.js';

function collectStrings(obj, prefix = '') {
  const out = [];
  if (typeof obj === 'string') {
    out.push({ path: prefix, value: obj });
  } else if (typeof obj === 'function') {
    out.push({ path: `${prefix}(1)`, value: String(obj(1)) });
  } else if (Array.isArray(obj)) {
    obj.forEach((v, i) => out.push(...collectStrings(v, `${prefix}[${i}]`)));
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      out.push(...collectStrings(v, prefix ? `${prefix}.${k}` : k));
    }
  }
  return out;
}

const allStrings = collectStrings(TEXTS);
const missing = [];
for (const { path, value } of allStrings) {
  const upper = value.toUpperCase();
  for (const ch of upper) {
    if (!(ch in GLYPHS)) {
      missing.push({ path, ch, code: ch.codePointAt(0).toString(16), value });
    }
  }
}
assert.equal(
  missing.length,
  0,
  `Fehlende Font-Glyphen gefunden:\n${missing.map((m) => `  ${m.path}: '${m.ch}' (U+${m.code}) in "${m.value}"`).join('\n')}`
);

// Box-Grenzen aus web/js/renderer.js:
// - Coach-Box: y=44..108, Text ab y=62, maxWidth=130, lineHeight=9 -> max 5 Zeilen (62 + 4*9 + 7 = 105 <= 107)
// - Intro-Zitat: y=158..198, Text ab y=176, maxWidth=212, lineHeight=9 -> max 2 Zeilen (176 + 9 + 7 = 192 <= 197)
// - Ergebnis-Banner & Zitat: maxWidth=212, lineHeight=8 -> max 2 Zeilen jeweils
// - Spott-/Aufsteh-Banner: maxWidth=224 einzeilig
const overflows = [];
for (const [key, opp] of Object.entries(TEXTS.opponents)) {
  for (const rKey of ['round1', 'round2']) {
    opp.coachTips[rKey].forEach((tip, i) => {
      const lines = wrapPixelText(tip, 130, 1);
      if (lines.length > 5) {
        overflows.push(`opponents.${key}.coachTips.${rKey}[${i}]: ${lines.length} Zeilen (max 5) -> "${tip}"`);
      }
    });
  }
  const introLines = wrapPixelText(`"${opp.introQuote}"`, 212, 1);
  if (introLines.length > 2) {
    overflows.push(`opponents.${key}.introQuote: ${introLines.length} Zeilen (max 2)`);
  }
  const winLines = wrapPixelText(opp.winBanner, 212, 1);
  if (winLines.length > 2) {
    overflows.push(`opponents.${key}.winBanner: ${winLines.length} Zeilen (max 2)`);
  }
  const lossQLines = wrapPixelText(`"${opp.lossQuote}"`, 212, 1);
  if (lossQLines.length > 2) {
    overflows.push(`opponents.${key}.lossQuote: ${lossQLines.length} Zeilen (max 2)`);
  }
  const winQLines = wrapPixelText(`"${opp.winQuote}"`, 212, 1);
  if (winQLines.length > 2) {
    overflows.push(`opponents.${key}.winQuote: ${winQLines.length} Zeilen (max 2)`);
  }
}

const genericLowLines = wrapPixelText(TEXTS.corner.genericLowStamina, 130, 1);
if (genericLowLines.length > 5) {
  overflows.push(`corner.genericLowStamina: ${genericLowLines.length} Zeilen (max 5)`);
}

// Einzeilige Titel-/Button-Texte prüfen (müssen <= 250 px passen)
for (const k of ['prompt', 'audioHint', 'pwaHint', 'gamepadReady', 'chooseHint', 'modeSingle', 'modeTournament']) {
  const w = measurePixelText(TEXTS.title[k], 1);
  if (w > 246) overflows.push(`title.${k}: ${w}px > 246px`);
}

assert.equal(overflows.length, 0, `Text-Box-Überläufe gefunden:\n${overflows.join('\n')}`);
console.log(`PASS: Alle ${allStrings.length} Texte haben 100% Font-Glyphen und passen sauber in alle Canvas-Boxen!`);
