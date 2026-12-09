// Alle deutschen Spieltexte für "Klassenkampf — Weihnachtsedition"
// Geschrieben von dev.build (Gemini 4 Neon).
// Ton: augenzwinkernd, weihnachtlich, links-satirisch gegen 5 fiktive menschliche Kapitalisten-Karikaturen,
// mit Marx-/Engels-Wortspielen & Unterschleißheim-/Lohhof-Flair.
// Keine realen Politiker/Personen, keine realen Firmen/Läden, keine fremden Parteien, keine verbotenen Symbole.

// Shuffle-Bag: rotiert alle Sprüche einer Kategorie ohne direkte Wiederholung
const _bags = new Map();
const _lastPicked = new Map();

export function pickFromBag(bagKey, list) {
  if (!Array.isArray(list) || list.length === 0) return '';
  if (list.length === 1) return list[0];

  let bag = _bags.get(bagKey);
  if (!bag || bag.length === 0) {
    bag = [...list];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    const last = _lastPicked.get(bagKey);
    if (last && bag[bag.length - 1] === last && bag.length > 1) {
      [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
    }
    _bags.set(bagKey, bag);
  }
  const picked = bag.pop();
  _lastPicked.set(bagKey, picked);
  return picked;
}

export function resetTextBags() {
  _bags.clear();
  _lastPicked.clear();
}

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
    modeSingle: 'MODUS: EINZEL',
    modeTournament: (n) => `★ TURNIER (1-${n})`,
    top10Button: '★ TOP 10',
  },

  fighter: {
    playerName: 'KARL MARX',
    playerShort: 'MARX',
    playerTitle: 'DER RAUSCHEBART AUS TRIER',
    playerWeight: 'SCHWERGEWICHT DER THEORIE',
    playerRecord: '1848-0 (UNBESIEGT)',
  },

  // Schlagfertige Marx-Reaktionen im Kampf (nur in ruhigen Momenten eingeblendet!)
  marxQuips: {
    counter: [
      'MARX: KLASSENBEWUSST GEKONTERT!',
      'MARX: THESE, ANTITHESE - KINNHAKEN!',
      'MARX: DIALEKTIK DIREKT AUFS KINN!',
      'MARX: SO SCHMECKT DER MEHRWERT!',
      'MARX: EIN GESPENST GEHT UM - LINKS!',
      'MARX: ANTRAG AUF AUSZEIT ABGELEHNT!',
    ],
    superPunch: [
      'MARX: DAS KAPITAL, BAND 4 - BÄM!',
      'MARX: PRODUKTIONSMITTEL RECHTE FAUST!',
      'MARX: UMVERTEILUNG PER UPPERCUT!',
      'MARX: PROLETARIER, JETZT KRACHT ES!',
      'MARX: MEHRWERT? HIER IST MEHR-WUMMS!',
      'MARX: GRÜSSE AUS UNTERSCHLEISSHEIM!',
    ],
    knockdownOpp: [
      'MARX: DIE BASIS STEHT, DU LIEGST!',
      'MARX: JETZT ZÄHL MAL DEINE RENDITE!',
      'MARX: ZEIT FÜR EINE SYSTEMFRAGE!',
      'MARX: UND DAS VOR DEM GLÜHWEIN!',
      'MARX: LOHHOF APPLAUDIERT IM TAKT!',
      'MARX: ENTEIGNET VON DER SCHWERKRAFT!',
    ],
    playerKd: [
      'MARX: KURZE KRISE - ICH STEH AUF!',
      'MARX: DIALEKTIK HEISST WIEDER HOCH!',
      'MARX: DER BART BREMST DEN FALL!',
      'MARX: NOCH NICHT MAL WARMGEBOXT!',
      'MARX: S-BAHN HAT MEHR VERSPÄTUNG!',
    ],
  },

  opponents: {
    mietHai: {
      id: 'miet-hai',
      name: 'MIET-HAI',
      shortName: 'MIET-HAI',
      title: 'KÖNIG DER INDEX-KALTMIETE',
      weight: '120% NEBENKOSTEN',
      record: '14-0 (EIGENBED.)',
      introQuotes: [
        'KALTMIETE RAUF, HEIZUNG RUNTER - FROHES FEST!',
        'DEIN RING HAT KEIN FENSTER? MACHT 1800 KALT!',
        'BESENREINE ÜBERGABE - ICH FEG DICH RAUS!',
        'SCHÖNER BART! KOSTET ABER HAUSTIERZUSCHLAG!',
        'LAGE LOHHOF-NAH? DA VERDOPPLE ICH DIE KAUTION!',
      ],
      tauntQuotes: [
        'STAFFELMIETE MACHT MÜDE, GENOSSE!',
        'SCHLÜSSEL? NUR GEGEN DREI KALTMIETEN!',
        'WEIHNACHTSGELD GEHT IN DIE RÜCKLAGE!',
        'DIE RINGSEILE? LUXUSSANIERUNG +40%!',
        'KEINE HEIZUNG? BOX DICH HALT WARM!',
        'BONITÄTS-CHECK VOR DEM ERSTEN JAB!',
        'DEIN ECKEN-HOCKER KOSTET STELLPLATZ!',
        'EIGENBEDARF FÜR MEINEN GOLDHAMSTER!',
        'RINGBODEN? ZÄHLT ALS MÖBLIERTES LOFT!',
        'MÜNCHNER NORDEN? 25 EURO PRO PIXEL!',
      ],
      riseQuotes: [
        'UFF... MEINE MAKLER-PROVISION!',
        'DAS GIBT EINE MIETERHÖHUNG!',
        'KAUTION WIRD HIERMIT EINBEHALTEN!',
        'HAUSVERWALTUNG SCHICKT DIR POST!',
        'ABNUTZUNG ÜBER NORMALMASS - ZAHL!',
      ],
      winQuotes: [
        'EIGENBEDARF ANGEMELDET! SCHÖNEN ABEND NOCH!',
        'KÜNDIGUNG ZUM 24.12. - FRÖHLICHEN UMZUG!',
        'DIE KAUTION BEHALTE ICH FÜR SCHRAMMEN!',
        'MEINE INDEXMIETE BLEIBT UNBESIEGT!',
      ],
      lossQuotes: [
        'NEIN! DER MIETDECKEL... ER HÄLT!',
        'MEINE NEBENKOSTENABRECHNUNG... GEPLATZT!',
        'HILFE! ICH MUSS SELBST DIE HEIZUNG ENTLÜFTEN!',
        'OH NEIN - BEZAHLBARER WOHNRAUM IN LOHHOF!',
      ],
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
      winBanners: [
        'MIETDECKEL DURCHGESETZT! DIE KAUTION IST GERETTET!',
        'KALTMIETE GEKÜHLT! WARME STUBE IN UNTERSCHLEISSHEIM!',
        'EIGENBEDARF ABGEWIESEN! SOLIDARITÄT WOHNT HIER!',
        'NEBENKOSTEN HALBIERT! FROHES FEST FÜR ALLE MIETER!',
      ],
    },

    baronMonopol: {
      id: 'baron-monopol',
      name: 'BARON MONOPOL',
      shortName: 'MONOPOL',
      title: 'ERBE VON ALLEM & NICHTS',
      weight: '300 TONNEN GOLD',
      record: '88-0 (GEERBT)',
      introQuotes: [
        'MEIN URGROSSVATER HAT DIESEN RING SCHON GEERBT!',
        'ICH HABE MIR MEIN ERBE HART ANGEBOREN!',
        'STEUERN? DAS IST DOCH WAS FÜR DIE KUNDEN!',
        'EIN RING FÜR ALLE? NEIN, DER GEHÖRT MIR!',
        'PARDON, ICH BOXE NUR GEGEN DIE UNTERE HÄLFTE!',
      ],
      tauntQuotes: [
        'EIGENLEISTUNG? ICH HABE HART GEERBT!',
        'SCHÄRPE GERADE, STEUERN SCHIEF!',
        'ARBEIT LOHNT - VOR ALLEM FÜR MICH!',
        'TRICKLE-DOWN? HIER TROPFTS GLEICH!',
        'MEINE INSEL KENNT KEIN FINANZAMT!',
        'DIESER SCHLAG KOMMT AUS DER STIFTUNG!',
        'BESITZ VERPFLICHTET - ZUM KASSIEREN!',
        'ZINSESZINS SCHLÄGT DEINE DECKUNG!',
        'S-BAHN? ICH FLIEGE ÜBER LOHHOF!',
        'DEIN GLÜHWEIN? MEINE LIZENZGEBÜHR!',
      ],
      riseQuotes: [
        'SKANDAL! MEINE PERÜCKE SITZT SCHIEF!',
        'MEIN NOTAR WIRD DAVON HÖREN!',
        'MEINE YACHT HAT MEHR SCHLAGSEITE!',
        'MEINE ERBSCHAFT FÄLLT NICHT SO LEICHT!',
        'DAS ZIEHE ICH VON DER STIFTUNG AB!',
      ],
      winQuotes: [
        'DIE RENDITE SIEGT! CHAMPAGNER FÜR DIE LOGE!',
        'MEIN MONOPOL BLEIBT FAMILIENBESITZ!',
        'SCHÖNE BESCHERUNG - ALLES MEINS!',
        'HART GEERBT, LEICHT GEWONNEN!',
      ],
      lossQuotes: [
        'MEIN MONOPOL... ZERSCHLAGEN! OH SCHRECK!',
        'NEIN! DIE VERMÖGENSSTEUER KOMMT ZURÜCK!',
        'MEINE PERÜCKE! MEINE STEUEROASE! WEG!',
        'HILFE, ICH MUSS SELBST EIN TICKET ZIEHEN!',
      ],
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
      winBanners: [
        'MONOPOL ZERSCHLAGEN! VERMÖGENSSTEUER SITZT!',
        'ERBSCHAFTSWELLE ABGEDUCKT! GERECHTES FEST!',
        'STEUERSCHLUPFLOCH GESTOPFT! CHAMPAGNER FÜR DIE BASIS!',
        'DIE SCHÄRPE FÄLLT! GEMEINWOHL SCHLÄGT RENDITE!',
      ],
    },

    koenigLeberkaes: {
      id: 'koenig-leberkaes',
      name: 'KÖNIG LEBERKÄS',
      shortName: 'LEBERKÄS',
      title: 'MONARCH DER FESTZELT-KASSE',
      weight: '200 MASS & 3 KG SENF',
      record: '99-0 (FESTZELT-MONOPOL)',
      introQuotes: [
        'OHNE FESTZELT-MARKE KOMMT HIER KEINER IN DEN RING!',
        'MEIN ERBHOF, MEIN ZELT, MEINE LEBERKÄS-STEUER!',
        'EINE SEMML KOSTET HEUT ZWÖLF EURO - FESTTARIF!',
        'SÜSSER SENF? NUR FÜR DIE VIP-LOGE, GENOSSE!',
        'IN MEINEM FESTZELT WIRD GEZAHLT, NICHT GEBOXT!',
      ],
      tauntQuotes: [
        'LEBERKÄS-STEUER AUF JEDEN LINKEN JAB!',
        'SCHAUMKRONE ZÄHLT ALS VOLLER LITER!',
        'BREZN-MONOPOL! EIN EURO PRO SALZKORN!',
        'MEINE LEDERHOSN ERBT SCHON DER URENKEL!',
        'STAMMTISCH-GESETZ: ICH HAB IMMER RECHT!',
        'GAMSBART POLIERT, ZELTKASSE KLINGELT!',
        'KEIN PLATZ IM ZELT OHNE TISCH-KAUTION!',
        'SÜSSER SENF EXTRA - MACHT VIER EURO!',
        'ZAPFENSTREICH FÜR DEINE DECKUNG!',
        'DER FESTZELT-SCHWINGER KOSTET PFAND!',
      ],
      riseQuotes: [
        'HOPPLA! MEIN TRACHTENHUT SITZT NOCH!',
        'JETZT GIBTS DEN FESTZELT-NACHZUSCHLAG!',
        'MEINE HOSENTRÄGER HALTEN ALLES AUS!',
        'AUFSCHLAG! DIE SEMML WIRD TEURER!',
        'OHNE PFANDMARKE BLEIB ICH NICHT UNTEN!',
      ],
      winQuotes: [
        'ZAPFENSTREICH! DIE ZELTKASSE BLEIBT MEIN!',
        'LEBERKÄS-MONOPOL GESICHERT - FROHES FEST!',
        'WER DIE ZECHE ZAHLT, DARF WIEDER KOMMEN!',
        'HOCH LEBE DIE FESTZELT-STEUER!',
      ],
      lossQuotes: [
        'MEINE KRONE... IN DEN SÜSSEN SENF GEFALLEN!',
        'NEIN! FREIE BREZN UND VOLLE MASS FÜR ALLE!',
        'MEIN FESTZELT-MONOPOL... ABGESETZT!',
        'OH SCHRECK - VOLKSFEST OHNE VIP-LOGE!',
      ],
      coachTips: {
        round1: [
          'KRONE BLITZT GOLD (ARM KAUM WEG) = JAB! AUSWEICHEN UND KOPF-KONTER!',
          'ARM WEIT WEG + ZWIRBELBART ZUCKT = BREZN-SCHWINGER! UNBEDINGT DUCKEN!',
        ],
        round2: [
          'KÖRPER BLITZT WEISS = MASSKRUG-HAMMER! SEITLICH AUSWEICHEN!',
          'ER KOMBINIERT JAB UND SCHWINGER - RUHIG BLEIBEN, DUCKEN, KONTERN!',
        ],
      },
      winBanners: [
        'FESTZELT-MONOPOL GESTÜRZT! BREZN FÜR ALLE!',
        'LEBERKÄS-STEUER ABGESCHAFFT! FROHES FEST!',
        'KRONE ABGESETZT! VOLLE MASS IN UNTERSCHLEISSHEIM!',
        'FEUDAL-PROTZ ENTMACHTET! HOCH DIE SOLIDARITÄT!',
      ],
    },

    kryptobro: {
      id: 'kryptobro',
      name: 'KRYPTOBRO',
      shortName: 'KRYPTOBRO',
      title: 'PROPHET DES LUFT-COINS',
      weight: '1000X HEBEL & HEISSE LUFT',
      record: '42-0 (AUF DER CHAIN)',
      introQuotes: [
        'KAUF MEINEN SCHNEE-COIN - MORGEN ZUM MOND!',
        'WEIHNACHTSGELD? ICH ZAHL IN NFT-KARTEN!',
        'HODL DEINE DECKUNG! ICH ZIEH DEN RUG-PULL!',
        'KEINE ANGST VOR KÄLTE - MEIN RIG HEIZT!',
        'MEIN WHITEPAPER HAT NULL INHALT, ABER HYPE!',
      ],
      tauntQuotes: [
        'HODL! DEINE DECKUNG CRASHT GLEICH!',
        'NFT-SCHNEEFLOCKE! NUR 9000 EURO!',
        'RUG-PULL KOMMT VOR DER BESCHERUNG!',
        'DIAMANT-FÄUSTE! PAPIER-DECKUNG!',
        'DEIN LOHN? ZAHL ICH IN LUFT-TOKEN!',
        'KOMM IN DIE GRUPPE! KEIN SCAM!',
        'KRYPTO-WINTER? MEIN ANZUG HÄLT WARM!',
        'KEIN GLÜHWEIN OHNE BLOCKCHAIN!',
        'PUMP DEN JAB, DUMP DIE RECHTE!',
        'DER KURS STEIGT - VERTRAU MIR, BRO!',
      ],
      riseQuotes: [
        'NUR EIN DIP! KAUF DEN NIEDERSCHLAG!',
        'ICH HODL MICH EINFACH WIEDER HOCH!',
        'KEIN CRASH - NUR EINE KORREKTUR!',
        'NEUER COIN, NEUES GLÜCK, BRO!',
        'MEIN WALLET IST NOCH NICHT LEER!',
      ],
      winQuotes: [
        'RUG-PULL GEGLÜCKT! FROHES FEST AUF DER INSEL!',
        'ZUM MOND! DEINE HERZEN SIND JETZT MEIN NFT!',
        'HAB ICH DOCH GESAGT - EINFACH HODLN, BRO!',
        'DEIN WEIHNACHTSBONUS IST JETZT EIN TOKEN!',
      ],
      lossQuotes: [
        'NEIN! MEIN SCHNEE-COIN STEHT BEI NULL!',
        'HILFE! ICH HAB MEINE SEED-PHRASE VERGESSEN!',
        'TOTALVERLUST! DAS WAR KEIN DIP, DAS WAR MARX!',
        'OH NEIN - ECHTE ARBEIT STATT LUFT-COINS!',
      ],
      coachTips: {
        round1: [
          'BRILLE HOCH + GLANZ (ARM KAUM WEG) = JAB! BLOCKEN UND KÖRPER-KONTER!',
          'ARM WEIT WEG + ROTE LASER-AUGEN = RUG-PULL! DUCKEN ODER AUSWEICHEN!',
        ],
        round2: [
          'KÖRPER BLITZT WEISS IN DER HOCKE = MOND-HAMMER! SEITLICH AUSWEICHEN!',
          'NACH SEINER DREIFACH-KOMBI IST DER KURS IM KELLER - FEUER FREI!',
        ],
      },
      winBanners: [
        'KRYPTO-BLASE GEPLATZT! ECHTER LOHN STATT LUFT-COIN!',
        'RUG-PULL GESTOPPT! KEIN SCAM IN UNTERSCHLEISSHEIM!',
        'NFT-WEIHNACHT ABGESAGT! ECHTE KEKSE FÜR ALLE!',
        'LUFT-TOKEN ENTLARVT! SOLIDARITÄT STÜRZT NICHT AB!',
      ],
    },

    techMillionaer: {
      id: 'tech-millionaer',
      name: 'TECH-MILLIONÄR',
      shortName: 'TECH-BOSS',
      title: 'GURU DER DISRUPTION',
      weight: '99 MRD. STEUER-TRICK',
      record: '100-0 (DISRUPTIERT)',
      introQuotes: [
        'WIR MACHEN DIE WELT BESSER - PER ABO-MODELL!',
        'MEINE KEYNOTE DAUERT DREI RUNDEN - KEINE FRAGEN!',
        'STEUERN ZAHLEN? NICHT SKALIERBAR, KARL!',
        'ICH DISRUPTIERE JETZT DEINE WEIHNACHTSFEIER!',
        'ICH FLIEG ZUM MARS - IHR ZAHLT DEN SPRIT!',
      ],
      tauntQuotes: [
        'WIR MACHEN DIE WELT BESSER - GLAUBS!',
        'DEINE DECKUNG IST NICHT SKALIERBAR!',
        'EIN ABO FÜR LUFT? GENIALES FEATURE!',
        'STEUERN SIND SO LETZTES JAHRTAUSEND!',
        'SCHNELL KAPUTTMACHEN, TEUER VERKAUFEN!',
        'MEINE RAKETE WARTET SCHON IM GARTEN!',
        'BETRIEBSRAT? BUG WIRD WEGGEPATCHT!',
        'DAS IST KEIN MONOPOL - DAS IST HYPE!',
        'DEIN GLÜHWEIN KOMMT JETZT ALS ABO!',
        'ICH HAB DEN WEIHNACHTSMANN DISRUPTIERT!',
      ],
      riseQuotes: [
        'NUR EIN BETA-TEST! UPDATE LÄUFT!',
        'ICH PIVOTIERE EINFACH IN RUNDE ZWEI!',
        'DAS WAR EIN FEATURE, KEIN TREFFER!',
        'MEINE HOLDING FÄNGT MICH AUF!',
        'KEYNOTE GEHT WEITER - APPLAUS BITTE!',
      ],
      winQuotes: [
        'WELT VERBESSERT! AB MORGEN KOSTET ATMEN ABO!',
        'DISRUPTION KOMPLETT! ICH FLIEG JETZT LOS!',
        'NULL STEUERN, VOLLER SIEG - SO GEHT INNOVATION!',
        'DEIN RING GEHÖRT JETZT MEINER CLOUD-HOLDING!',
      ],
      lossQuotes: [
        'NEIN! MEINE RAKETE HEBT OHNE MICH AB!',
        'OH SCHRECK - DER BETRIEBSRAT HAT GEWONNEN!',
        'MEIN STEUERSPARMODELL... ABGESTÜRZT!',
        'HILFE! ICH MUSS ECHTE STEUERN ZAHLEN!',
      ],
      coachTips: {
        round1: [
          'VR-BRILLE BLOCKT KOPF! ERST KÖRPER ODER GRÜNE LED LINKS KONTERN!',
          'ARM WEIT WEG + CYAN-STRAHLEN = HAKEN! DUCKEN ODER AUSWEICHEN!',
        ],
        round2: [
          'KÖRPER BLITZT WEISS IN DER HOCKE = RAKETEN-START! SEITLICH AUSWEICHEN!',
          'HEB STERNE AUF: DER SOLIDAR-SCHLAG KNACKT JEDE VR-BRILLE!',
        ],
      },
      winBanners: [
        'STEUERSPARMODELL GEKNACKT! GELD FÜR ALLE STATT MARS!',
        'KEYNOTE ABGESAGT! BETRIEBSRAT SIEGT IN LOHHOF!',
        'ABO-FALLE GESTOPPT! FREIES FEST IN UNTERSCHLEISSHEIM!',
        'DISRUPTION GESCHEITERT! SOLIDARITÄT SKALIERT BESSER!',
      ],
    },
  },

    hud: {
    points: 'PUNKTE',
    starHintGamepad: '★ X/START',
    starHintTouch: '★ START',
    roundShort: 'RD',
    exhausted: 'ERSCHÖPFT!',
    gamepadBadgeOk: 'PAD OK',
    audioOn: 'TON AN',
    audioOff: 'TON AUS',
  },

  highscores: {
    title: 'BESTENLISTE',
    entryTitle: 'NEUER REKORD!',
    colRank: 'PL',
    colName: 'NAME',
    colPoints: 'PUNKTE',
    colOpp: 'GEGNER',
    colDate: 'DATUM',
    place: (rank) => `PLATZ ${rank}`,
    modeSingle: 'EINZEL',
    modeTourney: (done, total) => `TURNIER ${done}/${total}`,
    emptyName: '---',
    emptyScore: '000000',
    entryHint1: '▲▼ BUCHSTABE  ◄► STELLE',
    entryHint2: 'A/START: OK   B: ZURÜCK',
    footerContinue: 'START: WEITER',
    footerBack: 'START / TIPPEN: ZURÜCK',
    enterRecordBtn: '★ REKORD EINTRAGEN',
    skipRecordBtn: 'ÜBERSPRINGEN',
    openListBtn: 'BESTENLISTE',
  },

  calls: {
    round: (n) => `RUNDE ${n}`,
    fight: 'RING FREI!',
    counter: 'KONTER!',
    star: 'STERN!',
    superPunch: 'SOLIDAR-SCHLAG!',
    block: 'BLOCK!',
    armor: 'VR-BRILLE! KÖRPER!',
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
    // Trockener Friedrich-Engels-Humor (einzeilig über der Coach-Box, max. 40 Zeichen!)
    engelsQuips: [
      'ENGELS: ICH ZAHL DIE ECKE, DU BOXT!',
      'ENGELS: SCHÖNE PRAXIS ZUR THEORIE!',
      'ENGELS: ZIMTSTERN REIN, DECKUNG HOCH!',
      'ENGELS: BAND 2 WAR KÜRZER ALS DER!',
      'ENGELS: LOHHOF JUBELT SCHON LAUT!',
      'ENGELS: KEIN KOPFZERBRECHEN - AUSWEICHEN!',
      'ENGELS: MEHRWERT GIBTS PER KONTER!',
      'ENGELS: GLÜHWEIN GIBTS ERST NACH K.O.!',
      'ENGELS: DIE S1 WARTET - MACH SCHNELL!',
      'ENGELS: BART SITZT, HAKEN AUCH!',
    ],
  },

  result: {
    winTitle: 'SIEG FÜR KARL MARX!',
    tournamentWinTitle: 'TURNIER-GESAMTSIEG!',
    tournamentWinBanners: [
      'ALLE {N} ABZOCKER BESIEGT! FROHES FEST IN UNTERSCHLEISSHEIM!',
      'VOLLER TRIUMPH! WEIHNACHTSFEIER DER BO GERETTET!',
      'HISTORISCHER DURCHMARSCH! GLÜHWEIN FÜR ALLE GENOSSEN!',
      'PRODUKTIONSMITTEL: BEIDE FÄUSTE! MEISTER VON LOHHOF!',
    ],
    loseTitle: 'NIEDERLAGE...',
    methods: {
      ko: 'DURCH K.O.',
      tko: 'DURCH T.K.O. (3 NIEDERSCHLÄGE)',
      decision: 'NACH PUNKTEN',
    },
    loseBanners: [
      'BART RICHTEN, HÄNDE HOCH, WEITERBOXEN!',
      'DIE ERSTE RUNDE WAR NUR DIE THESE - REVANCHE!',
      'HISTORISCH NOTWENDIGER RÜCKKAMPF!',
      'KURZ GLÜHWEIN TRINKEN, DANN ZURÜCK IN DEN RING!',
      'PROLETARIER ALLER LÄNDER, NOCHMAL DRÜCKEN!',
      'AUFSTEHEN, KLASSENBEWUSSTSEIN SAMMELN, WEITER!',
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
