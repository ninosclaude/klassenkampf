// Alle deutschen Spieltexte für "Klassenkampf — Weihnachtsedition"
// Ton: augenzwinkernd, weihnachtlich, links-satirisch gegen fiktive Kapitalisten-Karikaturen.

export const TEXTS = {
  title: {
    main: 'KLASSENKAMPF',
    edition: 'WEIHNACHTSEDITION',
    org: 'DIE LINKE • BO UNTERSCHLEISSHEIM',
    prompt: 'TIPPEN ODER START DRÜCKEN',
    audioHint: 'EINMAL TIPPEN FÜR TON (STUMM AUS)',
    gamepadReady: 'GAMEPAD ERKANNT!',
    subtitle: '8-BIT SOLIDARITÄTS-BOXEN',
    firstBout: 'KAMPF 1: MARX VS. MIET-HAI',
  },

  fighter: {
    playerName: 'KARL MARX',
    playerShort: 'MARX',
    playerTitle: 'DER RAUSCHEBART AUS TRIER',
    playerWeight: 'SCHWERGEWICHT DER THEORIE',
    playerRecord: '1848-0 (UNBESIEGT)',
  },

  opponents: {
    mietHai: {
      id: 'miet-hai',
      name: 'MIET-HAI',
      shortName: 'MIET-HAI',
      title: 'KÖNIG DER INDEX-KALTMIETE',
      weight: '120% NEBENKOSTEN',
      record: '14-0 (ALLE PER EIGENBEDARF)',
      introQuote: 'KALTMIETE RAUF, HEIZUNG RUNTER - FROHES FEST!',
      tauntQuotes: [
        'STAFFELMIETE MACHT MÜDE, GENOSSE!',
        'SCHLÜSSEL? NUR GEGEN DREI KALTMIETEN!',
        'WEIHNACHTSGELD GEHT IN DIE RÜCKLAGE!',
      ],
      riseQuotes: [
        'UFF... MEINE MAKLER-PROVISION!',
        'DAS GIBT EINE MIETERHÖHUNG!',
      ],
      winQuote: 'EIGENBEDARF ANGEMELDET! SCHÖNEN ABEND NOCH!',
      lossQuote: 'NEIN! DER MIETDECKEL... ER HÄLT!',
      moveNames: {
        jab: 'MIETERHÖHUNGS-JAB',
        hook: 'EIGENBEDARFS-HAKEN',
        uppercut: 'NEBENKOSTEN-HAMMER',
      },
    },
  },

  hud: {
    points: 'PUNKTE',
    roundShort: 'RD',
    exhausted: 'ERSCHÖPFT!',
    gamepadConnected: 'GAMEPAD ERKANNT',
    audioOn: 'TON AN',
    audioOff: 'TON AUS',
    tapForAudio: 'TIPPEN FÜR TON',
  },

  calls: {
    round: (n) => `RUNDE ${n}`,
    fight: 'RING FREI!',
    counter: 'KONTER!',
    star: 'STERN!',
    superPunch: 'SOLIDAR-SCHLAG!',
    block: 'BLOCK!',
    guardBreak: 'DURCHBROCHEN!',
    exhausted: 'ERSCHÖPFT!',
    knockdown: 'NIEDERSCHLAG!',
    ko: 'K.O.!',
    tko: 'T.K.O.!',
    timeUp: 'ZEIT UM!',
    decision: 'PUNKTE-ENTSCHEID!',
    tapToRise: 'SCHNELL TIPPEN ZUM AUFSTEHEN!',
    up: 'AUF!',
  },

  corner: {
    coachName: 'GENOSSE COACH',
    header: (round) => `PAUSE NACH RUNDE ${round}`,
    continuePrompt: 'TIPPEN ODER START FÜR NÄCHSTE RUNDE',
    selectHint: 'SELECT: EXTRA-KRAFT-SCHUB!',
    tips: {
      round1: [
        'BLITZT SEINE BRILLE AUF, KOMMT DER JAB - WEICH AUS UND KONTER!',
        'SCHWINGT ER DEN SCHLÜSSEL, HILFT NUR AUSWEICHEN ODER DUCKEN!',
      ],
      round2: [
        'ACHTUNG: JETZT KOMMT DER NEBENKOSTEN-HAMMER! SEITLICH AUSWEICHEN!',
        'MIT EINEM KONTER HOLST DU STERNE - DANN DEN SUPER-SCHLAG SETZEN!',
      ],
      lowStamina: 'ACHTE AUF DEINE HERZEN, KARL! ERST AUSWEICHEN, DANN ZUSCHLAGEN!',
      winning: 'STARK, KARL! DER MIETDECKEL SITZT - BLEIB AM BALL!',
      losing: 'NICHT LOCKERLASSEN! SEINE DECKUNG WECHSELT OBEN UND UNTEN!',
    },
  },

  result: {
    winTitle: 'SIEG FÜR KARL MARX!',
    loseTitle: 'NIEDERLAGE...',
    methods: {
      ko: 'DURCH K.O.',
      tko: 'DURCH T.K.O. (3 NIEDERSCHLÄGE)',
      decision: 'NACH PUNKTEN',
    },
    winBanners: [
      'MIETDECKEL DURCHGESETZT! FROHES FEST!',
      'SOLIDARITÄT SCHLÄGT SPEKULATION!',
      'DIE KAUTION IST GERETTET!',
    ],
    loseBanners: [
      'AUFSTEHEN, KRONE RICHTEN, WEITERBOXEN!',
      'DER MIET-HAI LACHT NOCH - ZEIT FÜR REVANCHE!',
    ],
    stats: {
      score: 'PUNKTE',
      round: 'RUNDE',
      knockdowns: 'NIEDERSCHLÄGE',
      starsUsed: 'SUPER-SCHLÄGE',
    },
    rematch: 'NOCHMAL BOXEN',
    toTitle: 'ZUM TITEL',
  },

  pause: {
    title: 'PAUSE & STEUERUNG',
    resume: 'WEITERBOXEN',
    restart: 'KAMPF NEU STARTEN',
    toTitle: 'ZUM TITEL',
    touchTitle: 'IPAD / TOUCH',
    touchDesc: 'LINKS: AUSWEICHEN, DUCKEN, DECKUNG • RECHTS: KOPF/KÖRPER L/R & STERN',
    gamepadTitle: '8BITDO / BLUETOOTH-GAMEPAD (NES-MAPPING)',
    gamepadDesc: 'D-PAD: ◄/► AUSWEICHEN • ▼ BLOCKEN • 2×▼ DUCKEN • ▲+A/B KOPF • B LINKS • A RECHTS • START ★ SUPER-SCHLAG • SELECT PAUSE / PAUSEN-SCHUB',
    keyboardTitle: 'TASTATUR (TEST)',
    keyboardDesc: 'A/D ODER PFEILE L/R: AUSWEICHEN • S/UNTEN: DUCKEN • LEERTASTE: DECKUNG • J/K: KÖRPER L/R • U/I (ODER OBEN+J/K): KOPF L/R • ENTER: STERN • P: PAUSE',
  },

  controls: {
    guard: 'DECKUNG',
    dodgeLeft: 'LINKS',
    dodgeRight: 'RECHTS',
    duck: 'DUCKEN',
    headLeft: 'KOPF L',
    headRight: 'KOPF R',
    bodyLeft: 'KÖRPER L',
    bodyRight: 'KÖRPER R',
    superPunch: 'SUPER',
    rotateHint: 'FÜR BESTES SPIELGEFÜHL IPAD QUER HALTEN',
  },
};
