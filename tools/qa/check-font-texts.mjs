#!/usr/bin/env node
// Prüft:
// 1. Jedes Zeichen in web/js/texts.js existiert als 5x7-Glyph in web/js/font.js.
// 2. Alle Sprüche (Taunts, Rise, Marx-Reaktionen, Engels-Einzeiler, Coach-Tipps,
//    Intro-/Ergebnis-Banner & Zitate) passen sicher in ihre Canvas-Boxen.
// 3. Shuffle-Bag rotiert ohne Wiederholung im Zyklus und ohne direkte Doppelung am Rand.

import assert from 'node:assert/strict';
import { GLYPHS, wrapPixelText, measurePixelText } from '../../web/js/font.js';
import { TEXTS, pickFromBag, resetTextBags } from '../../web/js/texts.js';

function collectStrings(obj, prefix = '') {
  const out = [];
  if (typeof obj === 'string') {
    out.push({ path: prefix, value: obj });
  } else if (typeof obj === 'function') {
    out.push({ path: `${prefix}(5)`, value: String(obj(5)) });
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
  const expanded = value.replace('{N}', '5');
  assert.ok(!expanded.toUpperCase().includes('KRONE RICHTEN'), `Unerwünschte Phrase gefunden in ${path}`);
  const upper = expanded.toUpperCase();
  for (const ch of upper) {
    if (!(ch in GLYPHS)) {
      missing.push({ path, ch, code: ch.codePointAt(0).toString(16), value: expanded });
    }
  }
}
assert.equal(
  missing.length,
  0,
  `Fehlende Font-Glyphen gefunden:\n${missing.map((m) => `  ${m.path}: '${m.ch}' (U+${m.code}) in "${m.value}"`).join('\n')}`
);

const overflows = [];

// Einzeilige Fight-Quote-Strip-Grenze: 244 px Box -> max 238 px Textbreite (<= 39 Zeichen)
const checkSingleLine = (label, text, maxPx) => {
  const w = measurePixelText(text, 1);
  if (w > maxPx) overflows.push(`${label}: ${w}px > ${maxPx}px -> "${text}"`);
};

for (const [cat, list] of Object.entries(TEXTS.marxQuips)) {
  list.forEach((q, i) => checkSingleLine(`marxQuips.${cat}[${i}]`, q, 238));
}

TEXTS.corner.engelsQuips.forEach((q, i) => checkSingleLine(`corner.engelsQuips[${i}]`, q, 246));

for (const [key, opp] of Object.entries(TEXTS.opponents)) {
  opp.tauntQuotes.forEach((q, i) => checkSingleLine(`opponents.${key}.tauntQuotes[${i}]`, q, 238));
  opp.riseQuotes.forEach((q, i) => checkSingleLine(`opponents.${key}.riseQuotes[${i}]`, q, 238));

  for (const rKey of ['round1', 'round2']) {
    opp.coachTips[rKey].forEach((tip, i) => {
      const lines = wrapPixelText(tip, 130, 1);
      if (lines.length > 5) {
        overflows.push(`opponents.${key}.coachTips.${rKey}[${i}]: ${lines.length} Zeilen (max 5) -> "${tip}"`);
      }
    });
  }

  opp.introQuotes.forEach((q, i) => {
    const lines = wrapPixelText(`"${q}"`, 212, 1);
    if (lines.length > 2) overflows.push(`opponents.${key}.introQuotes[${i}]: ${lines.length} Zeilen (max 2)`);
  });
  opp.winBanners.forEach((q, i) => {
    const lines = wrapPixelText(q, 212, 1);
    if (lines.length > 2) overflows.push(`opponents.${key}.winBanners[${i}]: ${lines.length} Zeilen (max 2)`);
  });
  opp.lossQuotes.forEach((q, i) => {
    const lines = wrapPixelText(`"${q}"`, 212, 1);
    if (lines.length > 2) overflows.push(`opponents.${key}.lossQuotes[${i}]: ${lines.length} Zeilen (max 2)`);
  });
  opp.winQuotes.forEach((q, i) => {
    const lines = wrapPixelText(`"${q}"`, 212, 1);
    if (lines.length > 2) overflows.push(`opponents.${key}.winQuotes[${i}]: ${lines.length} Zeilen (max 2)`);
  });
}

TEXTS.result.tournamentWinBanners.forEach((q, i) => {
  const lines = wrapPixelText(q, 212, 1);
  if (lines.length > 2) overflows.push(`result.tournamentWinBanners[${i}]: ${lines.length} Zeilen (max 2)`);
});
TEXTS.result.loseBanners.forEach((q, i) => {
  const lines = wrapPixelText(q, 212, 1);
  if (lines.length > 2) overflows.push(`result.loseBanners[${i}]: ${lines.length} Zeilen (max 2)`);
});

if (wrapPixelText(TEXTS.corner.genericLowStamina, 130, 1).length > 5) {
  overflows.push('corner.genericLowStamina > 5 Zeilen');
}

for (const k of ['prompt', 'audioHint', 'pwaHint', 'gamepadReady', 'chooseHint', 'modeSingle', 'modeTournament']) {
  const val = typeof TEXTS.title[k] === 'function' ? TEXTS.title[k](5) : TEXTS.title[k];
  checkSingleLine(`title.${k}`, val, 246);
}

assert.equal(overflows.length, 0, `Text-Box-Überläufe gefunden:\n${overflows.join('\n')}`);

// Shuffle-Bag-Test: keine Wiederholung im Zyklus, keine direkte Doppelung über Zyklus-Grenze
resetTextBags();
const sample = ['A', 'B', 'C', 'D', 'E'];
let prev = null;
for (let cycle = 0; cycle < 5; cycle++) {
  const seen = new Set();
  for (let i = 0; i < sample.length; i++) {
    const item = pickFromBag('test.bag', sample);
    assert.ok(!seen.has(item), `Doppelung innerhalb eines Shuffle-Bag-Zyklus: ${item}`);
    assert.notEqual(item, prev, `Direkte Wiederholung an Zyklus-Grenze: ${item}`);
    seen.add(item);
    prev = item;
  }
}

console.log(`PASS: Alle ${allStrings.length} Texte haben 100% Font-Glyphen, passen in alle Boxen & Shuffle-Bag rotiert sauber!`);
