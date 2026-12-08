#!/usr/bin/env node
// Wiederverwendbares QA-Playtest- & Fairness-Skript für Klassenkampf — Weihnachtsedition.
// Testet alle 5 Gegner (Miet-Hai, Kryptobro, Baron Monopol, Tech-Millionär, König Leberkäs) direkt gegen
// die 60-Hz-Engine: Button-Mashing/Stunlock, Open-Zone-Cheese, reaktive Spieler-Bots,
// Frame-genaue Telegraph-/Konter-Tabellen sowie Blocker-Regressionen (Hitstop, Wrong-Zone,
// Fast-Touch-Tap, Knockdown-Canvas-Tap).
//
// Nutzung:
//   node tools/qa/playtest-bots.mjs                    # alle 5 Gegner, 5 Runs/Bot
//   node tools/qa/playtest-bots.mjs --opponent miet-hai --runs 10
//   node tools/qa/playtest-bots.mjs --json

import { BoxingEngine, PHASE, OPP_STATE, PLAYER_STATE } from '../../web/js/engine.js';
import { OPPONENT_ORDER, OPPONENTS } from '../../web/js/opponents.js';
import { InputManager } from '../../web/js/input.js';

const args = process.argv.slice(2);
const getArg = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const JSON_OUT = args.includes('--json');
const RUNS = Math.max(1, Number(getArg('--runs', '5')) || 5);
const OPP_ARG = getArg('--opponent', 'all');
const TARGET_OPPONENTS = OPP_ARG === 'all' ? OPPONENT_ORDER : [OPP_ARG];

for (const id of TARGET_OPPONENTS) {
  if (!OPPONENTS[id]) {
    console.error(`Unbekannter Gegner: ${id}. Verfügbar: ${OPPONENT_ORDER.join(', ')}`);
    process.exit(2);
  }
}

function emptyInput() {
  return {
    held: {
      dodgeLeft: false, dodgeRight: false, duck: false, guard: false,
      headLeft: false, headRight: false, bodyLeft: false, bodyRight: false,
      superPunch: false, pause: false, select: false, confirm: false,
    },
    justPressed: {
      dodgeLeft: false, dodgeRight: false, duck: false, guard: false,
      headLeft: false, headRight: false, bodyLeft: false, bodyRight: false,
      superPunch: false, pause: false, select: false, confirm: false,
    },
    anyConfirm: false,
    anyActionTap: false,
  };
}

// ---- 1. Regressionstests für Blocker 1-4 ----

function runRegressionChecks() {
  const checks = {};

  // A) Hitstop-Input-Puffer (Blocker #2)
  {
    const engine = new BoxingEngine(null);
    engine.startNewMatch('miet-hai');
    engine.phase = PHASE.FIGHT;
    engine.player.state = PLAYER_STATE.IDLE;
    engine.hitstop = 6;

    const inp = emptyInput();
    inp.justPressed.dodgeLeft = true;
    inp.held.dodgeLeft = true;
    engine.tick(inp);
    const bufferedDuringHitstop = engine.player.bufferedAction;
    for (let i = 0; i < 6; i++) engine.tick(emptyInput());
    checks.hitstopInputBuffer = {
      pass: bufferedDuringHitstop === 'dodgeLeft' && engine.player.state === PLAYER_STATE.DODGE_LEFT,
      bufferedDuringHitstop,
      stateAfterHitstop: engine.player.state,
    };
  }

  // B) Falscher Zonen-Schlag im Counter-Fenster darf Telegraph nicht abbrechen (Blocker #1 Teil B)
  {
    const engine = new BoxingEngine(null);
    engine.startNewMatch('miet-hai');
    engine.phase = PHASE.FIGHT;
    engine._startOpponentAttack('hook'); // counterTarget === 'body'
    while (engine.opp.stateTimer > engine.opp.currentAttack.counterWindowLast) {
      engine.tick(emptyInput());
    }
    const inp = emptyInput();
    inp.justPressed.headLeft = true; // falsche Zone (head statt body)
    engine.tick(inp);
    for (let i = 0; i < 6; i++) engine.tick(emptyInput());
    const interrupted = engine.opp.state === OPP_STATE.HIT || engine.opp.state === OPP_STATE.STUNNED;
    checks.wrongZoneNoTelegraphInterrupt = {
      pass: !interrupted,
      oppState: engine.opp.state,
      playerStars: engine.player.stars,
    };
  }

  // C) Knockdown-Aufstehen per Canvas-Tap / confirm (Blocker #4)
  {
    const engine = new BoxingEngine(null);
    engine.startNewMatch('miet-hai');
    engine.phase = PHASE.FIGHT;
    engine._startKnockdown('player');
    engine.hitstop = 0;
    for (let i = 0; i < 60 && engine.kd.count < 1; i++) engine.tick(emptyInput());
    const inp = emptyInput();
    inp.justPressed.confirm = true;
    inp.anyConfirm = true;
    engine.tick(inp);
    checks.knockdownCanvasTapRise = {
      pass: engine.player.riseProgress > 0,
      riseProgressAfter1CanvasTap: engine.player.riseProgress,
    };
  }

  // D) Fast Touch-Tap (<16,7ms: pointerdown + pointerup vor poll()) (Blocker #3)
  {
    const prevWin = globalThis.window;
    const listeners = {};
    globalThis.window = {
      addEventListener: () => {},
      localStorage: { getItem: () => null, setItem: () => {} },
    };
    const fakeBtn = {
      dataset: { action: 'headLeft' },
      classList: { add: () => {}, remove: () => {} },
      addEventListener: (ev, fn) => { listeners[ev] = fn; },
    };
    const fakeRoot = { querySelectorAll: () => [fakeBtn] };
    try {
      const im = new InputManager(() => {});
      im.bindTouchButtons(fakeRoot);
      const ev = { preventDefault: () => {}, pointerId: 7 };
      listeners.pointerdown(ev);
      listeners.pointerup(ev);
      im.poll();
      checks.fastTouchTapPreserved = {
        pass: im.justPressed.headLeft === true,
        justPressedHeadLeft: im.justPressed.headLeft,
      };
    } finally {
      globalThis.window = prevWin;
    }
  }

  return checks;
}

// ---- 2. Frame-genaue Telegraph-Tabelle pro Gegner ----

function measureTelegraphs(opponentId) {
  const cfg = OPPONENTS[opponentId];
  const rows = [];
  for (const round of [1, 2, 3]) {
    for (const atkId of Object.keys(cfg.attacks)) {
      const engine = new BoxingEngine(null);
      engine.startNewMatch(opponentId);
      engine.round = round;
      engine.phase = PHASE.FIGHT;
      engine._startOpponentAttack(atkId);
      const totalTelegraph = engine.opp.stateTimer;
      const atk = engine.opp.currentAttack;
      let flashTick = null;
      let hitCheckTick = null;
      let recoverStart = null;
      let recoverEnd = null;
      const prevHp = engine.player.hp;

      for (let t = 1; t <= 180; t++) {
        engine.tick(emptyInput());
        if (flashTick === null && engine.opp.telegraphFlash) flashTick = t;
        if (hitCheckTick === null && engine.player.hp < prevHp) hitCheckTick = t;
        if (recoverStart === null && engine.opp.state === OPP_STATE.RECOVER) recoverStart = t;
        if (recoverStart !== null && recoverEnd === null && engine.opp.state === OPP_STATE.IDLE) {
          recoverEnd = t;
          break;
        }
      }
      const flashToImpact = flashTick !== null && hitCheckTick !== null ? hitCheckTick - flashTick : null;
      rows.push({
        round,
        atkId,
        telegraphFrames: totalTelegraph,
        telegraphMs: Math.round((totalTelegraph * 1000) / 60),
        flashToImpactFrames: flashToImpact,
        flashToImpactMs: flashToImpact !== null ? Math.round((flashToImpact * 1000) / 60) : null,
        counterWindowLast: atk.counterWindowLast,
        recoverFrames: recoverStart && recoverEnd ? recoverEnd - recoverStart : atk.recoverFrames,
      });
    }
  }
  return rows;
}

// ---- 3. Playstyle-Bots ----

function runBot(opponentId, botFn, maxTicks = 20000) {
  const engine = new BoxingEngine(null);
  engine.startNewMatch(opponentId);
  engine.phase = PHASE.FIGHT;

  let ticks = 0;
  let attacksStarted = 0;
  let dodged = 0;
  let hitBy = 0;
  let starsEarned = 0;
  let exhaustions = 0;
  let telStart = -999;
  let flashStart = -999;

  while (engine.phase !== PHASE.RESULT && ticks < maxTicks) {
    ticks++;
    const inp = emptyInput();

    if (engine.phase === PHASE.BETWEEN_ROUNDS && engine.phaseTimer > 46) {
      inp.justPressed.confirm = true;
      inp.anyConfirm = true;
    } else if (engine.phase === PHASE.KNOCKDOWN && engine.kd.who === 'player' && engine.kd.count >= 1 && ticks % 8 === 0) {
      inp.justPressed.bodyLeft = true;
      inp.anyActionTap = true;
    } else if (engine.phase === PHASE.FIGHT) {
      botFn(engine, inp, ticks, telStart, flashStart);
    }

    const prevState = engine.opp.state;
    const prevFlash = engine.opp.telegraphFlash;
    const prevHp = engine.player.hp;
    const prevHearts = engine.player.hearts;
    const prevStars = engine.player.stars;

    engine.tick(inp);

    if (prevState !== OPP_STATE.TELEGRAPH && engine.opp.state === OPP_STATE.TELEGRAPH) {
      telStart = ticks;
      attacksStarted++;
    }
    if (!prevFlash && engine.opp.telegraphFlash) {
      flashStart = ticks;
    }
    if (engine.player.hp < prevHp) hitBy++;
    if (prevState === OPP_STATE.STRIKE && engine.player.hearts > prevHearts) dodged++;
    if (engine.player.stars > prevStars) starsEarned++;
    if (prevHearts > 0 && engine.player.hearts === 0) exhaustions++;
  }

  return {
    won: Boolean(engine.result?.playerWon),
    method: engine.result?.method || 'timeout',
    round: engine.round,
    sec: +(ticks / 60).toFixed(1),
    attacksStarted,
    dodged,
    hitBy,
    starsEarned,
    exhaustions,
    oppKDs: engine.totalOppKDs,
    playerKDs: engine.totalPlayerKDs,
    endHp: engine.player.hp,
  };
}

const BOTS = {
  blindMasher: (eng, inp, t) => {
    if (t % 6 === 0) {
      const acts = ['bodyLeft', 'bodyRight', 'headLeft', 'headRight'];
      inp.justPressed[acts[(t / 6) % 4]] = true;
    }
  },
  openZoneCheese: (eng, inp, t) => {
    if (t % 8 === 0) {
      const high = eng.opp.guardZone === 'high' || eng.oppConfig?.guard?.armoredHead;
      const side = (t / 8) % 2 === 0 ? 'Left' : 'Right';
      inp.justPressed[(high ? 'body' : 'head') + side] = true;
    }
  },
  reactToFlash200ms: (eng, inp, t, _telStart, flashStart) => {
    if (eng.opp.state === OPP_STATE.TELEGRAPH && eng.opp.telegraphFlash && (t - flashStart) === 12) {
      inp.justPressed.dodgeLeft = true;
    } else if (eng.opp.state === OPP_STATE.RECOVER || eng.opp.state === OPP_STATE.STUNNED || eng.opp.state === OPP_STATE.HIT) {
      if (eng.player.stars > 0 && eng.opp.state === OPP_STATE.RECOVER) {
        inp.justPressed.superPunch = true;
      } else if (t % 8 === 0) {
        const tgt = eng.oppConfig?.guard?.armoredHead && eng.opp.state !== OPP_STATE.STUNNED ? 'body' : 'head';
        inp.justPressed[tgt + ((t / 8) % 2 === 0 ? 'Left' : 'Right')] = true;
      }
    } else if (eng.opp.state === OPP_STATE.TAUNT && t % 10 === 0) {
      inp.justPressed.bodyLeft = true;
    }
  },
  reactToPose250ms: (eng, inp, t, telStart) => {
    if (eng.opp.state === OPP_STATE.TELEGRAPH && (t - telStart) === 15) {
      inp.justPressed.dodgeLeft = true;
    } else if (eng.opp.state === OPP_STATE.RECOVER || eng.opp.state === OPP_STATE.STUNNED || eng.opp.state === OPP_STATE.HIT) {
      if (eng.player.stars > 0 && eng.opp.state === OPP_STATE.RECOVER) {
        inp.justPressed.superPunch = true;
      } else if (t % 8 === 0) {
        const tgt = eng.oppConfig?.guard?.armoredHead && eng.opp.state !== OPP_STATE.STUNNED ? 'body' : 'head';
        inp.justPressed[tgt + ((t / 8) % 2 === 0 ? 'Left' : 'Right')] = true;
      }
    } else if (eng.opp.state === OPP_STATE.TAUNT && t % 10 === 0) {
      inp.justPressed.bodyLeft = true;
    }
  },
};

function summarizeRuns(runs) {
  const n = runs.length;
  const avg = (k) => +(runs.reduce((s, r) => s + r[k], 0) / n).toFixed(1);
  const wins = runs.filter((r) => r.won).length;
  return {
    wins: `${wins}/${n}`,
    avgSec: avg('sec'),
    avgRound: avg('round'),
    avgOppAttacks: avg('attacksStarted'),
    avgDodged: avg('dodged'),
    avgHitBy: avg('hitBy'),
    avgStars: avg('starsEarned'),
    avgEndHp: avg('endHp'),
  };
}

// ---- Ausführung ----

const report = {
  regressions: runRegressionChecks(),
  opponents: {},
};

for (const oppId of TARGET_OPPONENTS) {
  const botSummary = {};
  for (const [botName, botFn] of Object.entries(BOTS)) {
    const runs = [];
    for (let i = 0; i < RUNS; i++) runs.push(runBot(oppId, botFn));
    botSummary[botName] = summarizeRuns(runs);
  }
  report.opponents[oppId] = {
    telegraphsR1: measureTelegraphs(oppId).filter((r) => r.round === 1),
    bots: botSummary,
  };
}

if (JSON_OUT) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log('=== KLASSENKAMPF QA PLAYTEST BOTS ===\n');
  console.log('--- Blocker-Regressionen ---');
  for (const [k, v] of Object.entries(report.regressions)) {
    console.log(`  [${v.pass ? 'PASS' : 'FAIL'}] ${k}: ${JSON.stringify(v)}`);
  }
  for (const [oppId, data] of Object.entries(report.opponents)) {
    console.log(`\n--- Gegner: ${oppId} (${OPPONENTS[oppId].difficulty}) ---`);
    console.log('  R1-Telegraphs:');
    for (const r of data.telegraphsR1) {
      console.log(
        `    ${r.atkId.padEnd(9)} tel=${r.telegraphFrames}f (${r.telegraphMs}ms) | flash->impact=${r.flashToImpactFrames}f (${r.flashToImpactMs}ms) | counterLast=${r.counterWindowLast}f | recover=${r.recoverFrames}f`
      );
    }
    console.log(`  Bots (${RUNS} Runs):`);
    for (const [bName, s] of Object.entries(data.bots)) {
      console.log(
        `    ${bName.padEnd(18)} wins=${s.wins} | sec=${s.avgSec}s | rd=${s.avgRound} | oppAtks=${s.avgOppAttacks} | dodge=${s.avgDodged} | hitBy=${s.avgHitBy} | stars=${s.avgStars} | endHP=${s.avgEndHp}`
      );
    }
  }
}
