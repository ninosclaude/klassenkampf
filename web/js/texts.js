// Alle deutschen Spieltexte für "Klassenkampf — Weihnachtsedition"
// Geschrieben von dev.build (Gemini 4 Neon).
// Ton: augenzwinkernd, weihnachtlich, links-satirisch gegen 4 fiktive Kapitalisten-Karikaturen,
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
    modeSingle: 'MODUS: EINZELKAMPF',
    modeTournament: (n) => `★ MODUS: TURNIER (1-${n})`,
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

    bonusBot: {
      id: 'bonus-bot',
      name: 'BONUS-BOT',
      shortName: 'BONUS-BOT',
      title: 'RECHEN-MANAGER V9.9',
      weight: '999% RENDITE-LOGIK',
      record: '42-0 (ALGORITHMUS)',
      introQuotes: [
        'BERECHNE WEIHNACHTSBONUS... FÜR DICH: NULL EURO!',
        'BEEP! DEIN FEIERABEND WURDE WEGRATIONALISIERT!',
        'UPDATE 24.12.: KEKS-BUDGET AUF OBSTKORB GEKÜRZT!',
        'SCANNE BART... UNPRODUKTIVE WOLLMASSE ENTDECKT!',
        'S-BAHN FÄLLT AUS? SUPER, MEHR ZEIT IM BÜRO!',
      ],
      tauntQuotes: [
        'EFFIZIENZ-CHECK: PAUSE GESTRICHEN!',
        'BEEP BOOP! MEHR ARBEIT, WENIGER KEKSE!',
        'DIVIDENDE STEIGT! DEIN LOHN BLEIBT!',
        'ICH ZAHLE IN REICHWEITE UND APPLAUS!',
        'WEIHNACHTSFEIER? BITTE AUSSTEMPELN!',
        'BEEP! ÜBERSTUNDEN SIND ABGEGOLTEN!',
        'FEHLER: WORK-LIFE-BALANCE UNBEKANNT!',
        'OBSTKORB LEER! BONUS GEHT AN MICH!',
        'DEIN LINKER JAB IST NICHT SKALIERBAR!',
        'SYNC-MEETING AM HEILIGABEND UM 23 UHR!',
      ],
      riseQuotes: [
        'NEUSTART! BONUS-MODUS AKTIVIERT!',
        'FEHLER 404: SOLIDARITÄT UNBEKANNT!',
        'NOT-PATCH: STREICHE URLAUBSGELD!',
        'SYSTEM-REBOOT! MEHR ÜBERSTUNDEN!',
        'BACKUP GELADEN! LOHN BLEIBT FLACH!',
      ],
      winQuotes: [
        'OPTIMIERUNG FERTIG! FEIERABEND GESTRICHEN!',
        'BEEP! DEIN WEIHNACHTSGELD GEHT IN DIE CLOUD!',
        'ZIEL ERREICHT! MORGEN FRÜHSCHICHT UM FÜNF!',
        'DER ALGORITHMUS KENNT KEINE BESCHERUNG!',
      ],
      lossQuotes: [
        'KURZSCHLUSS... DER BETRIEBSRAT HAT GEWONNEN!',
        'BLUESCREEN! TARIFVERTRAG ÜBERSCHREIBT KERNEL!',
        'BEEP... MEINE KALKULATION... BRENNT!',
        'SYSTEM-STOPP: ZU VIEL KLASSENBEWUSSTSEIN!',
      ],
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
      winBanners: [
        'ALGORITHMUS GEKNACKT! WEIHNACHTSGELD FÜR ALLE!',
        'BETRIEBSRAT GEGRÜNDET! OBSTKORB PLUS TARIFLOHN!',
        'BONUS-BOT ABGESTÖPSELT! FEIERABEND IN UNTERSCHLEISSHEIM!',
        'MEHRWERT ZURÜCKGEHOLT! DIE BELEGSCHAFT FEIERT!',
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

    blechBaron: {
      id: 'blech-baron',
      name: 'BLECH-BARON',
      shortName: 'BLECH-BOSS',
      title: 'RITTER DER SPARPOLITIK',
      weight: 'SCHWERMETALL-PRIVILEG',
      record: '100-0 (GEPANZERT)',
      introQuotes: [
        'SCHULDENBREMSE AN! HIER KOMMT KEIN ANTRAG DURCH!',
        'MEIN BLECHHELM IST GEGEN JEDE VERNUNFT GEHÄRTET!',
        'KEIN GELD FÜR KITAS, ABER VIEL BLECH FÜR MICH!',
        'GÜRTEL ENGER SCHNALLEN - ICH TRAGE RÜSTUNG!',
        'SPART EUCH DIE SCHLÄGE - ICH SPARE AN EUCH!',
      ],
      tauntQuotes: [
        'MEIN BLECHHELM HÄLT JEDEN ANTRAG AUS!',
        'SOZIALSTAAT? KLINGT NACH ROST!',
        'KEIN GLÜHWEIN OHNE GEGENFINANZIERUNG!',
        'SCHWARZE NULL STEHT - DU BALD NICHT!',
        'MEHR RÜSTUNG, WENIGER WEIHNACHTSKITSCH!',
        'KÜRZUNG! DEINE HERZEN SIND ZU TEUER!',
        'INVESTITIONEN? NUR IN MEIN VISIER!',
        'KEIN GELD FÜR BRÜCKEN - NUR FÜR BLECH!',
        'SPARPAKET LINKS, SPARPAKET RECHTS!',
        'SCHWARZE NULL IM RING UND IM HERZEN!',
      ],
      riseQuotes: [
        'NUR EINE DELLE! DIE RÜSTUNG HÄLT!',
        'NOTVERORDNUNG! JETZT WIRD ES EISERN!',
        'HAUSHALTSSPERRE! ICH STEHE WIEDER!',
        'BLECH ROSTET NICHT - ES KONTERT!',
        'SCHULDENBREMSE AUF STUFE ZWEI!',
      ],
      winQuotes: [
        'DIE FESTUNG STEHT! SPARSAMES WEIHNACHTSFEST!',
        'KEINE BESCHERUNG - HAUSHALT AUSGEGLICHEN!',
        'DER BLECHHELM BLEIBT UNBEUGSAM!',
        'SPARPOLITIK SIEGT - LICHTERKETTE AUS!',
      ],
      lossQuotes: [
        'MEIN HELM... ZERBEULT! DIE SOLIDARITÄT SIEGT!',
        'SCHULDENBREMSE GEBROCHEN! ÜBERALL GLÜHWEIN!',
        'KLONK... ICH SEHE NUR NOCH ROTE STERNE!',
        'RÜSTUNG FÄLLT! INVESTIERT IN DIE FEIER!',
      ],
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
      winBanners: [
        'SCHULDENBREMSE GELÖST! DIE BLECH-RÜSTUNG FÄLLT!',
        'BLECHHELM ZERBEULT! VOLLES BUDGET FÜR DIE FEIER!',
        'EISERNER SPAR-BOSS ENTMACHTET! LICHTERKETTE AN!',
        'KLONK! SOLIDARITÄT IST HÄRTER ALS STAHL!',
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
