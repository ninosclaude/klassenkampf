// Alle deutschen Spieltexte für "Klassenkampf — Weihnachtsedition"
// Geschrieben von dev.build (Gemini 4 Neon).
// Ton: augenzwinkernd, weihnachtlich, links-satirisch gegen fiktive Kapitalisten-Karikaturen.
// Keine realen Politiker, keine fremden Parteien/Konzerne, keine verbotenen Symbole.

export const TEXTS = {
  title: {
    main: 'KLASSENKAMPF',
    edition: 'WEIHNACHTSEDITION',
    org: 'DIE LINKE • BO UNTERSCHLEISSHEIM',
    prompt: 'START / TIPPEN: KAMPF STARTEN',
    audioHint: 'EINMAL TIPPEN FÜR TON (STUMM AUS)',
    pwaHint: 'TIPP: ZUM HOME-BILDSCHIRM FÜR VOLLBILD',
    gamepadReady: 'GAMEPAD ERKANNT!',
    subtitle: '8-BIT SOLIDARITÄTS-BOXEN',
    chooseHint: '◄/► GEGNER WÄHLEN',
    modeSingle: 'MODUS: EINZELKAMPF',
    modeTournament: '★ MODUS: TURNIER (1-4)',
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
      record: '14-0 (EIGENBED.)',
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
      coachTips: {
        round1: [
          'BRILLE KURZ HOCH (ARM KAUM WEG) = JAB! AUSWEICHEN UND KOPF-KONTER!',
          'ARM WEIT ZUR SEITE + WEISSE BRILLE = HAKEN! AUSWEICHEN ODER KÖRPER-KONTER!',
        ],
        round2: [
          'BLASS IN DER HOCKE = NEBENKOSTEN-HAMMER! SEITLICH AUSWEICHEN!',
          'KONTER BRINGEN STERNE - DANN START FÜR DEN SOLIDAR-SCHLAG!',
        ],
      },
      winBanner: 'MIETDECKEL DURCHGESETZT! DIE KAUTION IST GERETTET!',
    },

    bonusBot: {
      id: 'bonus-bot',
      name: 'BONUS-BOT',
      shortName: 'BONUS-BOT',
      title: 'RECHEN-MANAGER V9.9',
      weight: '999% RENDITE-LOGIK',
      record: '42-0 (ALGORITHMUS)',
      introQuote: 'BERECHNE WEIHNACHTSBONUS... FÜR DICH: NULL EURO!',
      tauntQuotes: [
        'EFFIZIENZ-CHECK: DEINE PAUSE WIRD GESTRICHEN!',
        'BEEP BOOP! MEHR ÜBERSTUNDEN, WENIGER KEKSE!',
        'DIVIDENDE STEIGT! DEIN LOHN BLEIBT KONSTANT!',
      ],
      riseQuotes: [
        'NEUSTART! BONUS-AUSZAHLUNG AKTIVIERT!',
        'FEHLER 404: SOLIDARITÄT NICHT GEFUNDEN!',
      ],
      winQuote: 'OPTIMIERUNG FERTIG! FEIERABEND GESTRICHEN!',
      lossQuote: 'KURZSCHLUSS... DER BETRIEBSRAT HAT GEWONNEN!',
      coachTips: {
        round1: [
          'VISIER € € + PIEPEN = BONUS-KOMBI! ERST BLOCKEN, DANN AUSWEICHEN!',
          'TRIFF SEINEN KÖRPER BEIM ANTENNEN-BLITZ FÜR EINEN STERN!',
        ],
        round2: [
          'METALL WEISS = ÜBERSTUNDEN-HAMMER! SEITLICH AUSWEICHEN!',
          'NACH SEINER DREIFACH-KOMBI IST ER ÜBERHITZT - FEUER FREI!',
        ],
      },
      winBanner: 'ALGORITHMUS GEKNACKT! WEIHNACHTSGELD FÜR ALLE!',
    },

    baronMonopol: {
      id: 'baron-monopol',
      name: 'BARON MONOPOL',
      shortName: 'MONOPOL',
      title: 'ERBE VON ALLEM & NICHTS',
      weight: '300 TONNEN GOLD',
      record: '88-0 (GEERBT)',
      introQuote: 'MEIN URGROSSVATER HAT DIESEN RING SCHON GEERBT!',
      tauntQuotes: [
        'EIGENLEISTUNG? ICH HABE SEHR HART GEERBT!',
        'SCHÄRPE GERADE, STEUERN SCHIEF - FROHES FEST!',
        'ARBEIT LOHNT SICH - VOR ALLEM FÜR MICH!',
      ],
      riseQuotes: [
        'SKANDAL! MEINE PERÜCKE SITZT SCHIEF!',
        'MEIN NOTAR WIRD DAVON HÖREN!',
      ],
      winQuote: 'DIE RENDITE SIEGT! CHAMPAGNER FÜR DIE LOGE!',
      lossQuote: 'MEIN MONOPOL... ZERSCHLAGEN! OH SCHRECK!',
      coachTips: {
        round1: [
          'AUGEN WEIT + GOLD-BLITZ = ERBSCHAFTSWELLE! UNBEDINGT DUCKEN!',
          'SEITLICH WEG REICHT BEIM HAKEN NICHT - DUCK DICH ODER KÖRPER-KONTER!',
        ],
        round2: [
          'BARON KALKWEISS = HAKEN VON UNTEN! SEITLICH AUSWEICHEN!',
          'SEIN HAKEN IST LANGSAM - DUCKEN UND DANN KOMBO SETZEN!',
        ],
      },
      winBanner: 'MONOPOL ZERSCHLAGEN! VERMÖGENSSTEUER SITZT!',
    },

    blechBaron: {
      id: 'blech-baron',
      name: 'BLECH-BARON',
      shortName: 'BLECH-BOSS',
      title: 'RITTER DER SPARPOLITIK',
      weight: 'SCHWERMETALL-PRIVILEG',
      record: '100-0 (GEPANZERT)',
      introQuote: 'SCHULDENBREMSE AN! HIER KOMMT KEIN ANTRAG DURCH!',
      tauntQuotes: [
        'MEIN BLECHHELM HÄLT JEDE FORDERUNG AUS!',
        'SOZIALSTAAT? KLINGT NACH ROST!',
        'KEIN GLÜHWEIN OHNE GEGENFINANZIERUNG!',
      ],
      riseQuotes: [
        'NUR EINE DELLE! DIE RÜSTUNG HÄLT!',
        'NOTVERORDNUNG AKTIV! JETZT WIRD ES EISERN!',
      ],
      winQuote: 'DIE FESTUNG STEHT! SPARSAMES WEIHNACHTSFEST!',
      lossQuote: 'MEIN HELM... ZERBEULT! DIE SOLIDARITÄT SIEGT!',
      coachTips: {
        round1: [
          'BLECHHELM BLOCKT KOPF! ERST KÖRPER TREFFEN ODER GOLD-SCHLITZ KONTERN!',
          'NACH SAUBEREM AUSWEICHEN IST DIE RÜSTUNG OFFEN - FEUER FREI!',
        ],
        round2: [
          'RITTER GLÜHT WEISS = FEUDAL-STURM! SEITLICH AUSWEICHEN!',
          'HEB STERNE AUF: DER SOLIDAR-SCHLAG DURCHSCHLÄGT JEDES BLECH!',
        ],
      },
      winBanner: 'SCHULDENBREMSE GELÖST! DIE BLECH-RÜSTUNG FÄLLT!',
    },
  },

  hud: {
    points: 'PUNKTE',
    roundShort: 'RD',
    exhausted: 'ERSCHÖPFT!',
    gamepadBadgeOk: 'PAD OK',
    audioOn: 'TON AN',
    audioOff: 'TON AUS',
  },

  calls: {
    round: (n) => `RUNDE ${n}`,
    fight: 'RING FREI!',
    counter: 'KONTER!',
    star: 'STERN!',
    superPunch: 'SOLIDAR-SCHLAG!',
    block: 'BLOCK!',
    armor: 'RÜSTUNG! KÖRPER!',
    guardBreak: 'DURCHBROCHEN!',
    sweepHit: 'DUCKEN!',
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
    selectHint: '+ EXTRA-KRAFT (TIPPEN / SELECT)',
    genericLowStamina: 'ACHTE AUF DEINE HERZEN, KARL! ERST AUSWEICHEN, DANN ZUSCHLAGEN!',
  },

  result: {
    winTitle: 'SIEG FÜR KARL MARX!',
    tournamentWinTitle: 'TURNIER-GESAMTSIEG!',
    tournamentWinBanner: 'ALLE 4 ABZOCKER BESIEGT! FROHE WEIHNACHTEN IN UNTERSCHLEISSHEIM!',
    loseTitle: 'NIEDERLAGE...',
    methods: {
      ko: 'DURCH K.O.',
      tko: 'DURCH T.K.O. (3 NIEDERSCHLÄGE)',
      decision: 'NACH PUNKTEN',
    },
    loseBanners: [
      'AUFSTEHEN, KRONE RICHTEN, WEITERBOXEN!',
      'NUR EINE KURZE PAUSE - ZEIT FÜR REVANCHE!',
    ],
    stats: {
      score: 'PUNKTE',
      round: 'RUNDE',
      knockdowns: 'NIEDERSCHLÄGE',
      starsUsed: 'SUPER-SCHLÄGE',
    },
    rematch: 'NOCHMAL BOXEN',
    nextOpponent: 'NÄCHSTER GEGNER',
    toTitle: 'GEGNERWAHL',
  },
};
