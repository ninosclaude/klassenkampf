// Datengetriebenes Gegner-Roster für Welle 2 (4 fiktive Kapitalisten-Karikaturen)
// Reihenfolge / Schwierigkeit: Miet-Hai (leicht) -> Bonus-Bot (mittel) -> Baron Monopol (schwer) -> Blech-Baron (Boss)

export const OPPONENT_ORDER = ['miet-hai', 'bonus-bot', 'baron-monopol', 'blech-baron'];

export const OPPONENTS = {
  'miet-hai': {
    id: 'miet-hai',
    textKey: 'mietHai',
    sheetKey: 'miet-hai',
    portraitKey: 'miet_hai',
    difficulty: 'LEICHT',
    difficultyColor: '#60ff80',
    musicTrack: 'fight',
    hpMax: 96,
    guard: {
      initial: 'high',
      switchMin: 68,
      switchMax: 120,
      armoredHead: false,
    },
    ai: {
      cooldownByRound: [58, 44, 34],
      cooldownJitter: 32,
      tauntChance: 0.18,
      speedPerRound: 3,
      maxRiseCount: 3, // Steht bis zum 3. KD auf, 4. gesamt = KO (oder 3 in 1 Runde = TKO)
      riseAtCounts: [4, 6, 8],
      riseHpRatios: [0.52, 0.35, 0.25],
    },
    attacks: {
      jab: {
        id: 'jab',
        telegraphBase: 28,
        strikeFrames: 7,
        recoverFrames: 34,
        damage: 11,
        heartCost: 2,
        blockable: true,
        dodgeSafe: ['left', 'right', 'duck'],
        counterTarget: 'head',
        counterWindowLast: 12,
        flashAt: 12,
        audioCue: 'jab',
        punishHits: 4,
      },
      hook: {
        id: 'hook',
        telegraphBase: 36,
        strikeFrames: 8,
        recoverFrames: 42,
        damage: 17,
        heartCost: 3,
        blockable: false,
        dodgeSafe: ['left', 'right', 'duck'],
        counterTarget: 'body',
        counterWindowLast: 14,
        flashAt: 15,
        audioCue: 'hook',
        punishHits: 4,
      },
      uppercut: {
        id: 'uppercut',
        telegraphBase: 44,
        strikeFrames: 9,
        recoverFrames: 46,
        damage: 22,
        heartCost: 3,
        blockable: false,
        dodgeSafe: ['left', 'right'],
        counterTarget: 'head',
        counterWindowLast: 15,
        flashAt: 18,
        audioCue: 'uppercut',
        punishHits: 5,
      },
    },
    // Datengetriebene Muster pro Runde (Gewichte + optionale Kombos)
    patterns: [
      [
        { weight: 58, seq: ['jab'] },
        { weight: 30, seq: ['hook'] },
        { weight: 12, seq: ['uppercut'] },
      ],
      [
        { weight: 30, seq: ['jab'] },
        { weight: 22, seq: ['jab', 'hook'] },
        { weight: 30, seq: ['hook'] },
        { weight: 18, seq: ['uppercut'] },
      ],
      [
        { weight: 28, seq: ['jab', 'hook'] },
        { weight: 30, seq: ['hook'] },
        { weight: 16, seq: ['hook', 'jab'] },
        { weight: 26, seq: ['uppercut'] },
      ],
    ],
  },

  'bonus-bot': {
    id: 'bonus-bot',
    textKey: 'bonusBot',
    sheetKey: 'bonus-bot',
    portraitKey: 'bonus_bot',
    difficulty: 'MITTEL',
    difficultyColor: '#70dcff',
    musicTrack: 'fightBot',
    hpMax: 104,
    guard: {
      initial: 'low',
      switchMin: 48,
      switchMax: 85,
      armoredHead: false,
    },
    ai: {
      cooldownByRound: [46, 36, 28],
      cooldownJitter: 24,
      tauntChance: 0.14,
      speedPerRound: 2,
      maxRiseCount: 3,
      riseAtCounts: [4, 6, 7],
      riseHpRatios: [0.55, 0.4, 0.3],
    },
    // Signatur-Mechanik: "Bonus-Auszahlung" — schnelle Rechen-Piep-Kombos (Jab->Jab->Hook)
    // Visor zeigt € € + Antenne leuchtet gold; Metall weiß = Überstunden-Uppercut.
    attacks: {
      jab: {
        id: 'jab',
        telegraphBase: 24,
        strikeFrames: 6,
        recoverFrames: 30,
        damage: 10,
        heartCost: 2,
        blockable: true,
        dodgeSafe: ['left', 'right', 'duck'],
        counterTarget: 'body',
        counterWindowLast: 11,
        flashAt: 11,
        audioCue: 'calcBeep',
        punishHits: 4,
      },
      hook: {
        id: 'hook',
        telegraphBase: 32,
        strikeFrames: 8,
        recoverFrames: 44,
        damage: 19,
        heartCost: 3,
        blockable: false,
        dodgeSafe: ['left', 'right', 'duck'],
        counterTarget: 'body',
        counterWindowLast: 13,
        flashAt: 14,
        audioCue: 'calcDouble',
        punishHits: 5,
      },
      uppercut: {
        id: 'uppercut',
        telegraphBase: 40,
        strikeFrames: 9,
        recoverFrames: 48,
        damage: 25,
        heartCost: 3,
        blockable: false,
        dodgeSafe: ['left', 'right'],
        counterTarget: 'head',
        counterWindowLast: 14,
        flashAt: 16,
        audioCue: 'uppercut',
        punishHits: 5,
      },
    },
    patterns: [
      [
        { weight: 35, seq: ['jab'] },
        { weight: 35, seq: ['jab', 'jab'] },
        { weight: 20, seq: ['hook'] },
        { weight: 10, seq: ['uppercut'] },
      ],
      [
        { weight: 40, seq: ['jab', 'jab', 'hook'] }, // Signatur: Bonus-Auszahlung!
        { weight: 25, seq: ['jab', 'hook'] },
        { weight: 20, seq: ['hook'] },
        { weight: 15, seq: ['uppercut'] },
      ],
      [
        { weight: 45, seq: ['jab', 'jab', 'hook'] },
        { weight: 25, seq: ['jab', 'uppercut'] },
        { weight: 30, seq: ['uppercut'] },
      ],
    ],
  },

  'baron-monopol': {
    id: 'baron-monopol',
    textKey: 'baronMonopol',
    sheetKey: 'baron-monopol',
    portraitKey: 'baron_monopol',
    difficulty: 'SCHWER',
    difficultyColor: '#ffd040',
    musicTrack: 'fightBaron',
    hpMax: 112,
    guard: {
      initial: 'high',
      switchMin: 55,
      switchMax: 95,
      armoredHead: false,
    },
    ai: {
      cooldownByRound: [50, 38, 30],
      cooldownJitter: 26,
      tauntChance: 0.16,
      speedPerRound: 2,
      maxRiseCount: 3,
      riseAtCounts: [5, 6, 8],
      riseHpRatios: [0.58, 0.42, 0.3],
    },
    // Signatur-Mechanik: "Erbschaftswelle" (hook) — langsamer, weiter Schwinger,
    // der NUR durch Ducken vermieden wird (seitliches Ausweichen wird erwischt!),
    // oder per Körperschlag beim Gold-Blitz gekontert -> Stern!
    attacks: {
      jab: {
        id: 'jab',
        telegraphBase: 25,
        strikeFrames: 7,
        recoverFrames: 30,
        damage: 13,
        heartCost: 2,
        blockable: true,
        dodgeSafe: ['left', 'right', 'duck'],
        counterTarget: 'head',
        counterWindowLast: 11,
        flashAt: 11,
        audioCue: 'jab',
        punishHits: 3,
      },
      hook: {
        id: 'hook',
        telegraphBase: 40, // Bewusst langsamer Ausholer -> klar lesbar!
        strikeFrames: 9,
        recoverFrames: 46,
        damage: 24,
        heartCost: 3,
        blockable: false,
        dodgeSafe: ['duck'], // NUR Ducken entgeht der Erbschaftswelle!
        counterTarget: 'body',
        counterWindowLast: 14,
        flashAt: 16,
        audioCue: 'baronSweep',
        punishHits: 5,
      },
      uppercut: {
        id: 'uppercut',
        telegraphBase: 38,
        strikeFrames: 9,
        recoverFrames: 42,
        damage: 26,
        heartCost: 3,
        blockable: false,
        dodgeSafe: ['left', 'right'],
        counterTarget: 'head',
        counterWindowLast: 13,
        flashAt: 15,
        audioCue: 'uppercut',
        punishHits: 4,
      },
    },
    patterns: [
      [
        { weight: 32, seq: ['jab'] },
        { weight: 46, seq: ['hook'] }, // Erbschaftswelle früh einführen
        { weight: 22, seq: ['uppercut'] },
      ],
      [
        { weight: 30, seq: ['jab', 'hook'] },
        { weight: 38, seq: ['hook'] },
        { weight: 32, seq: ['uppercut'] },
      ],
      [
        { weight: 34, seq: ['jab', 'hook'] },
        { weight: 32, seq: ['hook', 'uppercut'] },
        { weight: 34, seq: ['uppercut'] },
      ],
    ],
  },

  'blech-baron': {
    id: 'blech-baron',
    textKey: 'blechBaron',
    sheetKey: 'blech-baron',
    portraitKey: 'blech_baron',
    difficulty: 'BOSS',
    difficultyColor: '#ff5858',
    musicTrack: 'fightBoss',
    hpMax: 120,
    guard: {
      initial: 'high',
      switchMin: 44,
      switchMax: 78,
      armoredHead: true, // Signatur-Mechanik: Eiserner Helm wehrt normale Kopfschläge im Idle ab!
    },
    ai: {
      cooldownByRound: [42, 32, 24],
      cooldownJitter: 20,
      tauntChance: 0.12,
      speedPerRound: 2,
      maxRiseCount: 3,
      riseAtCounts: [5, 7, 8],
      riseHpRatios: [0.6, 0.45, 0.32],
    },
    // Signatur-Mechanik: "Eiserne Rüstung" — im Idle prallen Kopfschläge am Blechhelm ab!
    // Lösung: Körpertreffer öffnen ihn, oder Konter auf den glühenden Gold-Visierschlitz -> Stern + Stun!
    attacks: {
      jab: {
        id: 'jab',
        telegraphBase: 22,
        strikeFrames: 7,
        recoverFrames: 28,
        damage: 14,
        heartCost: 2,
        blockable: true,
        dodgeSafe: ['left', 'right', 'duck'],
        counterTarget: 'body',
        counterWindowLast: 10,
        flashAt: 10,
        audioCue: 'jab',
        punishHits: 4,
      },
      hook: {
        id: 'hook',
        telegraphBase: 31,
        strikeFrames: 8,
        recoverFrames: 38,
        damage: 23,
        heartCost: 3,
        blockable: false,
        dodgeSafe: ['left', 'right', 'duck'],
        counterTarget: 'body',
        counterWindowLast: 12,
        flashAt: 13,
        audioCue: 'hook',
        punishHits: 4,
      },
      uppercut: {
        id: 'uppercut',
        telegraphBase: 36,
        strikeFrames: 9,
        recoverFrames: 44,
        damage: 29,
        heartCost: 4,
        blockable: false,
        dodgeSafe: ['left', 'right'],
        counterTarget: 'head',
        counterWindowLast: 13,
        flashAt: 15,
        audioCue: 'bossAlarm',
        punishHits: 5,
      },
    },
    patterns: [
      [
        { weight: 34, seq: ['jab'] },
        { weight: 38, seq: ['hook'] },
        { weight: 28, seq: ['uppercut'] },
      ],
      [
        { weight: 32, seq: ['jab', 'hook'] },
        { weight: 30, seq: ['hook', 'uppercut'] },
        { weight: 38, seq: ['uppercut'] },
      ],
      [
        { weight: 35, seq: ['jab', 'hook', 'uppercut'] }, // Feudal-Sturm Kombi!
        { weight: 35, seq: ['hook', 'uppercut'] },
        { weight: 30, seq: ['uppercut'] },
      ],
    ],
  },
};

export function getOpponentConfig(id) {
  return OPPONENTS[id] || OPPONENTS['miet-hai'];
}

export function getNextOpponentId(currentId) {
  const idx = OPPONENT_ORDER.indexOf(currentId);
  if (idx === -1 || idx + 1 >= OPPONENT_ORDER.length) return null;
  return OPPONENT_ORDER[idx + 1];
}
