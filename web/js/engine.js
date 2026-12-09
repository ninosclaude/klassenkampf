// 60-Hz Fixed-Timestep Boxing Engine für "Klassenkampf — Weihnachtsedition"
// Welle 1c Spielgefühl-Fixes (greifen für alle 4 Gegner):
// - Anti-Mashing: Gegner blockt/kontert nach 2-3 geblockten Schlägen, aiCooldown wird durch
//   Treffer/Blocks NICHT zurückgesetzt, falsche Zonen-Schläge brechen Telegraphs NICHT ab.
// - Hitstop puffert Eingaben statt sie zu verschlucken.
// - Finish-Hold (~1,5 s) für "10" / "K.O.!" / "T.K.O.!" / "ZEIT UM!" vor RESULT.
// - Pause pausiert auch die Musik und schließt per Escape/Select/Start.

import { TEXTS, pickFromBag } from './texts.js';
import { OPPONENT_ORDER, getOpponentConfig, getNextOpponentId } from './opponents.js';
import {
  ARCADE_CHARSET,
  loadHighscores,
  getLastInitials,
  qualifiesForHighscore,
  previewRankForScore,
  addHighscore,
} from './highscores.js';

export const TICK_HZ = 60;
export const MAX_HP = 96;
export const MAX_HEARTS = 20;
export const START_HEARTS = 15;
export const MAX_STARS = 3;
export const ROUND_SECONDS = 180;
export const CLOCK_TICKS_PER_SEC = 10; // NES-Tempo (~30s reine Kampfzeit/Runde -> typischer Sieg in Runde 2, max ~2,5 Min!)
export const FINISH_HOLD_TICKS = 90; // 1,5 s sichtbar für 10 / K.O.! / T.K.O.! / ZEIT UM!
export const INTRO_TOTAL_TICKS = 300; // 5,0 s Intro-Anzeige (bequem lesbar)
export const INTRO_SKIP_LOCK_TICKS = 90; // 1,5 s Schutz vor versehentlichem Wegdrücken

export function calcQuoteFrames(text) {
  const len = String(text || '').length;
  return Math.max(180, Math.min(330, 150 + 5 * len));
}

export const PHASE = {
  TITLE: 'TITLE',
  INTRO: 'INTRO',
  ROUND_INTRO: 'ROUND_INTRO',
  FIGHT: 'FIGHT',
  KNOCKDOWN: 'KNOCKDOWN',
  FINISH_HOLD: 'FINISH_HOLD',
  BETWEEN_ROUNDS: 'BETWEEN_ROUNDS',
  RESULT: 'RESULT',
  HIGHSCORE_ENTRY: 'HIGHSCORE_ENTRY',
  HIGHSCORE_LIST: 'HIGHSCORE_LIST',
};

export const PLAYER_STATE = {
  IDLE: 'IDLE',
  GUARD: 'GUARD',
  DODGE_LEFT: 'DODGE_LEFT',
  DODGE_RIGHT: 'DODGE_RIGHT',
  DUCK: 'DUCK',
  PUNCH_WINDUP: 'PUNCH_WINDUP',
  PUNCH_ACTIVE: 'PUNCH_ACTIVE',
  PUNCH_RECOVER: 'PUNCH_RECOVER',
  SUPER_WINDUP: 'SUPER_WINDUP',
  SUPER_ACTIVE: 'SUPER_ACTIVE',
  SUPER_RECOVER: 'SUPER_RECOVER',
  HIT: 'HIT',
  EXHAUSTED: 'EXHAUSTED',
  KNOCKDOWN: 'KNOCKDOWN',
  WIN: 'WIN',
};

export const OPP_STATE = {
  IDLE: 'IDLE',
  TAUNT: 'TAUNT',
  TELEGRAPH: 'TELEGRAPH',
  STRIKE: 'STRIKE',
  RECOVER: 'RECOVER',
  HIT: 'HIT',
  BLOCKED: 'BLOCKED',
  STUNNED: 'STUNNED',
  KD_FALL: 'KD_FALL',
  KD_DOWN: 'KD_DOWN',
  KD_RISE: 'KD_RISE',
  WIN: 'WIN',
};

export class BoxingEngine {
  constructor(audio) {
    this.audio = audio;
    this.phase = PHASE.TITLE;
    this.paused = false;
    this.tickCount = 0;
    this.phaseTimer = 0;
    this.hitstop = 0;
    this.shakeFrames = 0;
    this.shakeIntensity = 0;
    this.flashFrames = 0;
    this.flashColor = '#ffffff';

    this.selectedOpponentIndex = 0;
    this.tournamentMode = false;
    this.tournamentScore = 0;

    // Wave 8: Highscore-Zustände (Attract-Mode, Initialen-Eingabe, Bestenliste)
    this.titleIdleTicks = 0;
    this.hsEntry = null;
    this.hsList = {
      entries: [],
      highlightId: null,
      returnPhase: PHASE.TITLE,
      attract: false,
      wasPaused: false,
    };

    this.particles = [];
    this.snowflakes = this._createSnow();

    this.resetMatchState(OPPONENT_ORDER[0]);
  }

  _createSnow() {
    const flakes = [];
    for (let i = 0; i < 36; i++) {
      flakes.push({
        x: (i * 37) % 256,
        y: (i * 53) % 240,
        speed: 0.25 + (i % 3) * 0.2,
        drift: ((i % 5) - 2) * 0.08,
        size: i % 4 === 0 ? 2 : 1,
      });
    }
    return flakes;
  }

  getSelectedOpponentConfig() {
    return getOpponentConfig(OPPONENT_ORDER[this.selectedOpponentIndex]);
  }

  getCurrentOpponentText() {
    return TEXTS.opponents[this.oppConfig.textKey] || TEXTS.opponents.mietHai;
  }

  selectOpponentByIndex(idx) {
    const clamped = ((idx % OPPONENT_ORDER.length) + OPPONENT_ORDER.length) % OPPONENT_ORDER.length;
    if (clamped !== this.selectedOpponentIndex) {
      this.selectedOpponentIndex = clamped;
      this.audio?.playMenuMove();
    }
  }

  selectOpponentById(id) {
    const idx = OPPONENT_ORDER.indexOf(id);
    if (idx !== -1) this.selectedOpponentIndex = idx;
  }

  toggleTournamentMode() {
    this.tournamentMode = !this.tournamentMode;
    if (this.tournamentMode) this.selectedOpponentIndex = 0;
    this.audio?.playMenuMove();
  }

  resetMatchState(opponentId = OPPONENT_ORDER[this.selectedOpponentIndex]) {
    this.oppConfig = getOpponentConfig(opponentId);
    const oppText = this.getCurrentOpponentText();

    this.round = 1;
    this.clockSeconds = ROUND_SECONDS;
    this.clockSubTicks = 0;
    this.score = this.tournamentMode ? this.tournamentScore : 0;
    this.totalPlayerKDs = 0;
    this.totalOppKDs = 0;
    this.starsUsed = 0;
    this.roundPlayerKDs = 0;
    this.roundOppKDs = 0;
    this.callout = null;
    this.quoteBanner = null;
    this._queuedQuote = null;
    this.idleBanterTimer = 160;
    this.currentIntroQuote = pickFromBag(`${oppText.id}.intro`, oppText.introQuotes);
    this.result = null;
    this.pendingFinish = null;
    this.cornerTip = '';
    this.cornerQuip = '';
    this.cornerBonusUsed = false;

    this.player = {
      state: PLAYER_STATE.IDLE,
      stateTimer: 0,
      hp: MAX_HP,
      hearts: START_HEARTS,
      stars: 0,
      exhaustedTimer: 0,
      punchSide: 'left',
      punchTarget: 'head',
      punchHitApplied: false,
      lastPunchSide: null,
      bufferedAction: null,
      bufferTimer: 0,
      riseProgress: 0,
      hitFlash: 0,
      comboCount: 0,
    };

    this.opp = {
      id: this.oppConfig.id,
      sheetKey: this.oppConfig.sheetKey,
      portraitKey: this.oppConfig.portraitKey,
      name: oppText.name,
      shortName: oppText.shortName,
      state: OPP_STATE.IDLE,
      stateTimer: 0,
      hp: this.oppConfig.hpMax,
      maxHp: this.oppConfig.hpMax,
      guardZone: this.oppConfig.guard.initial,
      guardSwitchTimer: this.oppConfig.guard.switchMax,
      aiCooldown: this.oppConfig.ai.cooldownByRound[0],
      blockedStreak: 0, // Anti-Mashing: nach 2-3 Blocks kontert der Gegner sofort!
      idlePokeStreak: 0, // Anti-Open-Zone-Cheese: nach 2 Neutral-Pokes kontert der Gegner sofort!
      currentAttack: null,
      attackHitApplied: false,
      strikeLandedOnPlayer: false,
      telegraphMashed: false,
      comboQueue: [],
      stunHitsLeft: 0,
      hitSide: 'left',
      hitZone: 'head',
      hitFlash: 0,
      telegraphFlash: false,
      counterGiven: false,
      kdCountTotal: 0,
    };

    this.kd = {
      who: null,
      count: 0,
      subTimer: 0,
      isTko: false,
      willRise: true,
      riseAt: 5,
      done: false,
    };
  }

  // ---- Öffentliche Zustandsübergänge ----

  startNewMatch(opponentId = null, keepTournament = false) {
    if (!keepTournament && this.phase === PHASE.TITLE) {
      this.tournamentScore = 0;
    }
    const targetId = opponentId || (this.tournamentMode && !keepTournament
      ? OPPONENT_ORDER[0]
      : OPPONENT_ORDER[this.selectedOpponentIndex]);
    this.selectOpponentById(targetId);
    this.resetMatchState(targetId);
    this.setPaused(false);
    this.phase = PHASE.INTRO;
    this.phaseTimer = INTRO_TOTAL_TICKS;
    this.audio?.playMenuSelect();
  }

  startNextOpponent() {
    const nextId = getNextOpponentId(this.oppConfig.id);
    if (!nextId) {
      this.returnToTitle();
      return;
    }
    this.tournamentScore = this.score;
    this.startNewMatch(nextId, true);
  }

  returnToTitle() {
    this.setPaused(false);
    this.tournamentScore = 0;
    this.resetMatchState(OPPONENT_ORDER[this.selectedOpponentIndex]);
    this.phase = PHASE.TITLE;
    this.phaseTimer = 0;
    this.titleIdleTicks = 0;
    this.hsEntry = null;
    this.audio?.playMenuSelect();
    this.audio?.setMusic('title');
  }

  openHighscoreList({ highlightId = null, returnPhase = null, attract = false, entriesOverride = null } = {}) {
    const prevPhase = returnPhase || (this.phase === PHASE.HIGHSCORE_LIST ? this.hsList.returnPhase : this.phase);
    const wasPaused = this.paused;
    if (this.paused) this.setPaused(false);
    this.hsList = {
      entries: entriesOverride ? entriesOverride.map((e) => ({ ...e })) : loadHighscores(),
      highlightId,
      returnPhase: prevPhase,
      attract: Boolean(attract),
      wasPaused,
    };
    this.phase = PHASE.HIGHSCORE_LIST;
    this.phaseTimer = 0;
    if (!attract) this.audio?.playMenuSelect();
  }

  closeHighscoreList() {
    const { returnPhase, wasPaused } = this.hsList;
    this.phase = returnPhase || PHASE.TITLE;
    this.phaseTimer = 0;
    if (this.phase === PHASE.TITLE) {
      this.titleIdleTicks = 0;
      this.audio?.setMusic('title');
    } else if (wasPaused) {
      this.setPaused(true);
    }
    this.audio?.playMenuMove();
  }

  openHighscoreEntry(custom = null) {
    const res = this.result;
    const score = custom?.score ?? res?.finalScore ?? this.score;
    const mode = custom?.mode ?? (this.tournamentMode ? 'T' : 'E');
    const tag = custom?.tag ?? res?.hsTag ?? TEXTS.highscores.modeSingle;
    const portraitKey = custom?.portraitKey ?? res?.portraitKey ?? this.opp.portraitKey;
    const won = custom?.won ?? Boolean(res?.playerWon);
    const initStr = custom?.initials || getLastInitials();

    this.hsEntry = {
      chars: [initStr[0] || 'A', initStr[1] || 'A', initStr[2] || 'A'],
      slot: custom?.slot ?? 0,
      score,
      rank: custom?.rank ?? previewRankForScore(score),
      mode,
      tag,
      portraitKey,
      won,
      holdRepeatDir: 0,
      holdRepeatTimer: 0,
    };
    this.phase = PHASE.HIGHSCORE_ENTRY;
    this.phaseTimer = 0;
    this.audio?.playMenuSelect();
  }

  skipHighscoreEntry() {
    if (this.result) this.result.highscorePending = false;
    this.hsEntry = null;
    if (this.phase === PHASE.HIGHSCORE_ENTRY) {
      this.phase = PHASE.RESULT;
      this.phaseTimer = 30;
    }
    this.audio?.playMenuMove();
  }

  stepHighscoreChar(delta) {
    if (!this.hsEntry) return;
    const { chars, slot } = this.hsEntry;
    const idx = ARCADE_CHARSET.indexOf(chars[slot]);
    const base = idx === -1 ? 0 : idx;
    const nextIdx = (base + delta + ARCADE_CHARSET.length) % ARCADE_CHARSET.length;
    chars[slot] = ARCADE_CHARSET[nextIdx];
    this.audio?.playMenuMove();
  }

  selectHighscoreSlot(slot) {
    if (!this.hsEntry) return;
    const clamped = Math.max(0, Math.min(2, slot));
    if (clamped !== this.hsEntry.slot) {
      this.hsEntry.slot = clamped;
      this.audio?.playMenuMove();
    }
  }

  confirmHighscoreSlot(forceSubmit = false) {
    if (!this.hsEntry) return;
    if (!forceSubmit && this.hsEntry.slot < 2) {
      this.hsEntry.slot++;
      this.audio?.playMenuSelect();
      return;
    }
    const e = this.hsEntry;
    const initials = e.chars.join('');
    const saved = addHighscore({
      initials,
      score: e.score,
      mode: e.mode,
      tag: e.tag,
      portraitKey: e.portraitKey,
      won: e.won,
    });
    if (this.result) this.result.highscorePending = false;
    this.hsEntry = null;
    this.audio?.playStarGet();
    this.openHighscoreList({
      highlightId: saved?.entry?.id || null,
      returnPhase: PHASE.RESULT,
      attract: false,
    });
  }

  setPaused(nextPaused) {
    this.paused = Boolean(nextPaused);
    this.audio?.setPaused?.(this.paused);
  }

  togglePause() {
    if (this.phase === PHASE.FIGHT || this.phase === PHASE.ROUND_INTRO || this.phase === PHASE.KNOCKDOWN) {
      this.setPaused(!this.paused);
      this.audio?.playMenuMove();
    }
  }

  triggerCornerBoost() {
    if (this.phase !== PHASE.BETWEEN_ROUNDS || this.cornerBonusUsed) return false;
    this.cornerBonusUsed = true;
    this.player.hp = Math.min(MAX_HP, this.player.hp + 16);
    this.player.hearts = Math.min(MAX_HEARTS, this.player.hearts + 5);
    this._setCallout('SOLIDAR-SCHUB! +KRAFT', '#60ff80', 60);
    this.audio?.playStarGet();
    return true;
  }

  // ---- Haupt-60-Hz-Tick ----

  tick(input) {
    this.tickCount++;
    this._updateSnow();
    this._updateParticles();

    // Pause öffnen/schließen (Escape/Select/Start schließt die Pause)
    if (this.paused) {
      if (input.justPressed.pause || input.justPressed.select || input.justPressed.confirm) {
        this.setPaused(false);
        this.audio?.playMenuMove();
      }
      return;
    }

    if (input.justPressed.pause) {
      if (this.phase === PHASE.FIGHT || this.phase === PHASE.ROUND_INTRO || this.phase === PHASE.KNOCKDOWN) {
        this.togglePause();
        return;
      }
    }

    if (this.callout) {
      this.callout.timer--;
      if (this.callout.timer <= 0) this.callout = null;
    }
    if (this.quoteBanner) {
      this.quoteBanner.timer--;
      if (this.quoteBanner.timer <= 0) {
        if (this._queuedQuote) {
          const next = this._queuedQuote;
          this._queuedQuote = null;
          this.quoteBanner = {
            text: next.text,
            timer: next.frames,
            maxTimer: next.frames,
            priority: next.priority,
          };
        } else {
          this.quoteBanner = null;
        }
      }
    }
    if (this.shakeFrames > 0) this.shakeFrames--;
    if (this.flashFrames > 0) this.flashFrames--;
    if (this.player.hitFlash > 0) this.player.hitFlash--;
    if (this.opp.hitFlash > 0) this.opp.hitFlash--;

    // WICHTIG (Blocker #2): Eingaben auch WÄHREND des Hitstops puffern, niemals verschlucken!
    if (this.phase === PHASE.FIGHT) {
      this._bufferPlayerInput(input, this.hitstop > 0);
    }

    if (this.hitstop > 0) {
      this.hitstop--;
      return;
    }

    switch (this.phase) {
      case PHASE.TITLE:
        this._tickTitle(input);
        break;
      case PHASE.INTRO:
        this._tickIntro(input);
        break;
      case PHASE.ROUND_INTRO:
        this._tickRoundIntro();
        break;
      case PHASE.FIGHT:
        this._tickFight(input);
        break;
      case PHASE.KNOCKDOWN:
        this._tickKnockdown(input);
        break;
      case PHASE.FINISH_HOLD:
        this._tickFinishHold();
        break;
      case PHASE.BETWEEN_ROUNDS:
        this._tickBetweenRounds(input);
        break;
      case PHASE.RESULT:
        this._tickResult(input);
        break;
      case PHASE.HIGHSCORE_ENTRY:
        this._tickHighscoreEntry(input);
        break;
      case PHASE.HIGHSCORE_LIST:
        this._tickHighscoreList(input);
        break;
    }
  }

  _updateSnow() {
    for (const f of this.snowflakes) {
      f.y += f.speed;
      f.x += f.drift + Math.sin((this.tickCount + f.y) * 0.03) * 0.12;
      if (f.y > 240) {
        f.y = -2;
        f.x = (f.x + 73) % 256;
      }
      if (f.x < 0) f.x += 256;
      if (f.x >= 256) f.x -= 256;
    }
  }

  _updateParticles() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity || 0;
      p.life--;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  _spawnSparks(x, y, count, color, starShape = false) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 1.2 + Math.random() * 2.2;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 0.5,
        gravity: 0.08,
        color,
        size: starShape ? 3 : 2,
        star: starShape,
        life: 14 + Math.floor(Math.random() * 10),
      });
    }
  }

  _setCallout(text, color = '#ffe040', frames = 50) {
    this.callout = { text, color, timer: frames, maxTimer: frames };
  }

  _setQuote(text, options = {}) {
    if (!text) return;
    const priority = typeof options === 'string' ? options : (options.priority || 'normal');
    const frames = calcQuoteFrames(text);

    // Wichtige Ereignisse (Knockdown, Aufstehen, Rundenende) dürfen sofort ersetzen
    if (priority === 'high' || !this.quoteBanner) {
      this.quoteBanner = { text, timer: frames, maxTimer: frames, priority };
      if (priority === 'high') this._queuedQuote = null;
      return;
    }

    // Laufenden Spruch erst nach mind. 2/3 seiner Lesezeit ersetzen — sonst max. 1 Warteslot
    const elapsed = this.quoteBanner.maxTimer - this.quoteBanner.timer;
    const twoThirdsElapsed = elapsed >= (this.quoteBanner.maxTimer * 2) / 3;
    if (twoThirdsElapsed && !(priority === 'low' && this.quoteBanner.priority === 'high')) {
      this.quoteBanner = { text, timer: frames, maxTimer: frames, priority };
      this._queuedQuote = null;
      return;
    }

    if (priority === 'normal' && !this._queuedQuote) {
      this._queuedQuote = { text, frames, priority };
    }
  }

  _triggerShake(frames, intensity = 3) {
    this.shakeFrames = Math.max(this.shakeFrames, frames);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  _triggerFlash(color, frames = 4) {
    this.flashColor = color;
    this.flashFrames = frames;
  }

  // ---- Phase-Ticks ----

  _tickTitle(input) {
    this.phaseTimer++;
    this.titleIdleTicks++;
    this.audio?.setMusic('title');
    if (this.phaseTimer <= 12) return;

    if (input.justPressed.dodgeLeft) {
      this.titleIdleTicks = 0;
      this.tournamentMode = false;
      this.selectOpponentByIndex(this.selectedOpponentIndex - 1);
      return;
    }
    if (input.justPressed.dodgeRight) {
      this.titleIdleTicks = 0;
      this.tournamentMode = false;
      this.selectOpponentByIndex(this.selectedOpponentIndex + 1);
      return;
    }
    if (input.justPressed.select || input.justPressed.duck) {
      this.titleIdleTicks = 0;
      this.toggleTournamentMode();
      return;
    }
    if (input.anyConfirm) {
      this.titleIdleTicks = 0;
      this.startNewMatch();
      return;
    }
    // Arcade-Attract-Mode: nach 7,5 s Inaktivität automatisch Bestenliste einblenden
    if (this.titleIdleTicks >= 450) {
      this.titleIdleTicks = 0;
      this.openHighscoreList({ returnPhase: PHASE.TITLE, attract: true });
    }
  }

  _tickIntro(input) {
    this.phaseTimer--;
    this.audio?.setMusic('none');
    const canSkip = this.phaseTimer <= INTRO_TOTAL_TICKS - INTRO_SKIP_LOCK_TICKS;
    if (this.phaseTimer <= 0 || (canSkip && input.anyConfirm)) {
      this._beginRound(this.round);
    }
  }

  _beginRound(roundNum) {
    const cfg = this.oppConfig;
    this.round = roundNum;
    this.clockSeconds = ROUND_SECONDS;
    this.clockSubTicks = 0;
    this.roundPlayerKDs = 0;
    this.roundOppKDs = 0;
    this.player.state = PLAYER_STATE.IDLE;
    this.player.stateTimer = 0;
    this.player.hearts = Math.max(this.player.hearts, START_HEARTS);
    this.player.exhaustedTimer = 0;
    this.player.bufferedAction = null;

    this.opp.state = OPP_STATE.IDLE;
    this.opp.stateTimer = 0;
    this.opp.currentAttack = null;
    this.opp.comboQueue = [];
    this.opp.blockedStreak = 0;
    this.opp.idlePokeStreak = 0;
    this.opp.aiCooldown = cfg.ai.cooldownByRound[Math.min(2, roundNum - 1)];
    this.opp.guardZone = cfg.guard.initial;

    this.phase = PHASE.ROUND_INTRO;
    this.phaseTimer = 95;
    this.quoteBanner = null;
    this._queuedQuote = null;
    this._setCallout(TEXTS.calls.round(roundNum), '#ffe040', 55);
    this.audio?.playBell(1);
    this.audio?.setMusic('none');
  }

  _tickRoundIntro() {
    this.phaseTimer--;
    if (this.phaseTimer === 35) {
      this._setCallout(TEXTS.calls.fight, '#50ff70', 40);
      this.audio?.playBell(1);
    }
    if (this.phaseTimer <= 0) {
      this.phase = PHASE.FIGHT;
      this.audio?.setMusic(this.oppConfig.musicTrack || 'fight');
    }
  }

  _tickFight(input) {
    this.clockSubTicks++;
    if (this.clockSubTicks >= CLOCK_TICKS_PER_SEC) {
      this.clockSubTicks = 0;
      if (this.clockSeconds > 0) {
        this.clockSeconds--;
      }
      if (this.clockSeconds <= 0) {
        this._handleRoundEnd();
        return;
      }
    }

    this._tickPlayer(input);
    if (this.phase === PHASE.FIGHT) {
      this._tickOpponent();
    }
  }

  _bufferPlayerInput(input, freezeDecay = false) {
    let action = null;
    if (input.justPressed.superPunch) action = 'super';
    else if (input.justPressed.headLeft) action = 'headLeft';
    else if (input.justPressed.headRight) action = 'headRight';
    else if (input.justPressed.bodyLeft) action = 'bodyLeft';
    else if (input.justPressed.bodyRight) action = 'bodyRight';
    else if (input.justPressed.dodgeLeft) action = 'dodgeLeft';
    else if (input.justPressed.dodgeRight) action = 'dodgeRight';
    else if (input.justPressed.duck) action = 'duck';

    if (action) {
      this.player.bufferedAction = action;
      this.player.bufferTimer = 10; // Großzügig genug für Hitstop + Recovery
    } else if (!freezeDecay && this.player.bufferTimer > 0) {
      this.player.bufferTimer--;
      if (this.player.bufferTimer <= 0) {
        this.player.bufferedAction = null;
      }
    }
  }

  _consumeAction(input) {
    const p = this.player;
    const act = p.bufferedAction;
    const canPunch = p.hearts > 0 && p.state !== PLAYER_STATE.EXHAUSTED;

    if (act === 'dodgeLeft') {
      p.bufferedAction = null;
      p.state = PLAYER_STATE.DODGE_LEFT;
      p.stateTimer = 22;
      this.audio?.playDodge();
      return true;
    }
    if (act === 'dodgeRight') {
      p.bufferedAction = null;
      p.state = PLAYER_STATE.DODGE_RIGHT;
      p.stateTimer = 22;
      this.audio?.playDodge();
      return true;
    }
    if (act === 'duck') {
      p.bufferedAction = null;
      p.state = PLAYER_STATE.DUCK;
      p.stateTimer = 26;
      this.audio?.playDodge();
      return true;
    }

    if (act === 'super' && canPunch && p.stars > 0) {
      p.bufferedAction = null;
      p.stars--;
      this.starsUsed++;
      p.state = PLAYER_STATE.SUPER_WINDUP;
      p.stateTimer = 14;
      p.punchHitApplied = false;
      this._setCallout(TEXTS.calls.superPunch, '#ffe040', 40);
      this.audio?.playSuperWindup();
      return true;
    }

    if ((act === 'headLeft' || act === 'headRight' || act === 'bodyLeft' || act === 'bodyRight') && canPunch) {
      p.bufferedAction = null;
      p.punchSide = (act === 'headLeft' || act === 'bodyLeft') ? 'left' : 'right';
      p.punchTarget = (act === 'headLeft' || act === 'headRight') ? 'head' : 'body';
      p.state = PLAYER_STATE.PUNCH_WINDUP;
      const fastCombo = p.lastPunchSide && p.lastPunchSide !== p.punchSide;
      p.stateTimer = fastCombo ? 4 : 5;
      p.punchHitApplied = false;
      this.audio?.playPunchWhoosh();
      return true;
    }

    if (input.held.guard) {
      if (p.state === PLAYER_STATE.IDLE || p.state === PLAYER_STATE.EXHAUSTED) {
        p.state = PLAYER_STATE.GUARD;
        return true;
      }
    }

    return false;
  }

  _tickPlayer(input) {
    const p = this.player;

    if (p.hearts <= 0) {
      p.exhaustedTimer++;
      if (p.exhaustedTimer >= 150) {
        p.hearts = 6;
        p.exhaustedTimer = 0;
        if (p.state === PLAYER_STATE.EXHAUSTED) {
          p.state = PLAYER_STATE.IDLE;
        }
      }
    } else {
      p.exhaustedTimer = 0;
    }

    switch (p.state) {
      case PLAYER_STATE.IDLE:
      case PLAYER_STATE.EXHAUSTED:
        if (p.hearts <= 0) p.state = PLAYER_STATE.EXHAUSTED;
        this._consumeAction(input);
        break;

      case PLAYER_STATE.GUARD:
        if (!input.held.guard) {
          p.state = p.hearts > 0 ? PLAYER_STATE.IDLE : PLAYER_STATE.EXHAUSTED;
        } else if (p.bufferedAction) {
          this._consumeAction(input);
        }
        break;

      case PLAYER_STATE.DODGE_LEFT:
      case PLAYER_STATE.DODGE_RIGHT:
      case PLAYER_STATE.DUCK:
        p.stateTimer--;
        if (p.stateTimer <= 6 && p.bufferedAction && p.bufferedAction !== 'dodgeLeft' && p.bufferedAction !== 'dodgeRight' && p.bufferedAction !== 'duck') {
          if (this._consumeAction(input)) break;
        }
        if (p.stateTimer <= 0) {
          p.state = p.hearts > 0 ? PLAYER_STATE.IDLE : PLAYER_STATE.EXHAUSTED;
        }
        break;

      case PLAYER_STATE.PUNCH_WINDUP:
        p.stateTimer--;
        if (p.stateTimer <= 0) {
          p.state = PLAYER_STATE.PUNCH_ACTIVE;
          p.stateTimer = 4;
          this._resolvePlayerPunch(false);
        }
        break;

      case PLAYER_STATE.PUNCH_ACTIVE:
        p.stateTimer--;
        if (p.stateTimer <= 0) {
          p.state = PLAYER_STATE.PUNCH_RECOVER;
          p.stateTimer = 8;
        }
        break;

      case PLAYER_STATE.PUNCH_RECOVER:
        p.stateTimer--;
        if (p.stateTimer <= 3 && (p.bufferedAction === 'dodgeLeft' || p.bufferedAction === 'dodgeRight' || p.bufferedAction === 'duck')) {
          if (this._consumeAction(input)) break;
        }
        if (p.stateTimer <= 0) {
          p.state = p.hearts > 0 ? PLAYER_STATE.IDLE : PLAYER_STATE.EXHAUSTED;
          this._consumeAction(input);
        }
        break;

      case PLAYER_STATE.SUPER_WINDUP:
        p.stateTimer--;
        if (p.stateTimer <= 0) {
          p.state = PLAYER_STATE.SUPER_ACTIVE;
          p.stateTimer = 8;
          this._resolvePlayerPunch(true);
        }
        break;

      case PLAYER_STATE.SUPER_ACTIVE:
        p.stateTimer--;
        if (p.stateTimer <= 0) {
          p.state = PLAYER_STATE.SUPER_RECOVER;
          p.stateTimer = 14;
        }
        break;

      case PLAYER_STATE.SUPER_RECOVER:
        p.stateTimer--;
        if (p.stateTimer <= 0) {
          p.state = p.hearts > 0 ? PLAYER_STATE.IDLE : PLAYER_STATE.EXHAUSTED;
        }
        break;

      case PLAYER_STATE.HIT:
        p.stateTimer--;
        if (p.stateTimer <= 0) {
          p.state = p.hearts > 0 ? PLAYER_STATE.IDLE : PLAYER_STATE.EXHAUSTED;
        }
        break;
    }
  }

  _resolvePlayerPunch(isSuper) {
    const p = this.player;
    const o = this.opp;
    if (p.punchHitApplied) return;
    p.punchHitApplied = true;
    p.lastPunchSide = p.punchSide;

    if (o.state === OPP_STATE.KD_FALL || o.state === OPP_STATE.KD_DOWN || o.state === OPP_STATE.KD_RISE) {
      return;
    }

    const impactX = 128 + (p.punchSide === 'left' ? -14 : 14);
    const impactY = p.punchTarget === 'head' ? 102 : 140;

    // 1. SUPER-SCHLAG: durchbricht jede Deckung & Tech-Millionärs VR-Brille (armoredHead)!
    if (isSuper) {
      const dmg = 30;
      o.hp = Math.max(0, o.hp - dmg);
      o.hitSide = p.punchSide;
      o.hitZone = 'head';
      o.hitFlash = 10;
      o.currentAttack = null;
      o.comboQueue = [];
      o.telegraphFlash = false;
      o.blockedStreak = 0;
      this.score += 1000;
      this.hitstop = 10;
      this._triggerShake(12, 5);
      this._triggerFlash('#ffe040', 5);
      this._spawnSparks(128, 102, 14, '#ffe040', true);
      this.audio?.playHitSuper();
      this._setQuote(pickFromBag('marx.super', TEXTS.marxQuips.superPunch), { priority: 'normal' });

      if (o.hp <= 0) {
        this._startKnockdown('opp');
      } else {
        o.state = OPP_STATE.STUNNED;
        o.stateTimer = 48;
        o.stunHitsLeft = 4;
      }
      return;
    }

    // 2. Konter während Spott (Taunt) -> garantierter Stern + Stun!
    if (o.state === OPP_STATE.TAUNT) {
      o.blockedStreak = 0;
      this._applyOpponentHit(12, true, impactX, impactY, true);
      return;
    }

    // 3. Konter während Telegraph-Fenster!
    // WICHTIG (Anti-Mashing): Nur wer gezielt auf den Blitz wartet (nicht blind vorher
    // in den Windup gemasht hat) und die richtige Zone im Konterfenster trifft, kontert -> Stern!
    if (o.state === OPP_STATE.TELEGRAPH && o.currentAttack) {
      const atk = o.currentAttack;
      const inCounterWindow = o.stateTimer <= atk.counterWindowLast;
      const rightZone = p.punchTarget === atk.counterTarget;
      if (inCounterWindow && rightZone && !o.telegraphMashed) {
        o.currentAttack = null;
        o.comboQueue = [];
        o.telegraphFlash = false;
        o.blockedStreak = 0;
        this._applyOpponentHit(14, true, impactX, impactY, !o.counterGiven);
        o.counterGiven = true;
        return;
      }
      // Zu früh oder falsche Zone: Gegner blockt ab, Telegraph läuft weiter & Mashing-Konter gesperrt!
      o.telegraphMashed = true;
      const isArmored = this.oppConfig.guard.armoredHead && p.punchTarget === 'head';
      this._opponentBlockPunch(impactX, impactY, isArmored, true);
      return;
    }

    // 4. Offenes Konter-/Combo-Fenster nach Ausweichen (RECOVER) oder Taumeln (STUNNED / HIT mit Rest-Combo)
    if (o.state === OPP_STATE.RECOVER || o.state === OPP_STATE.STUNNED || (o.state === OPP_STATE.HIT && o.stunHitsLeft > 0)) {
      o.blockedStreak = 0;
      const dmg = p.punchTarget === 'head' ? 8 : 7;
      if (o.state === OPP_STATE.RECOVER) {
        // Off-by-one-Fix: 1. Treffer zählt bereits mit -> punishHits ist exakte Gesamtzahl!
        o.stunHitsLeft = Math.max(0, (o.currentAttack?.punishHits || 4) - 1);
      } else {
        o.stunHitsLeft = Math.max(0, o.stunHitsLeft - 1);
      }
      this._applyOpponentHit(dmg, false, impactX, impactY, false, false, true);
      return;
    }

    // 5. Gegner im IDLE (Neutral): Aktive Deckung! Blindes Mashing wird geblockt und bestraft!
    if (o.state === OPP_STATE.IDLE) {
      // VR-Brille (Tech-Millionär) blockt normale Kopfschläge im Neutral immer!
      if (this.oppConfig.guard.armoredHead && p.punchTarget === 'head') {
        this._opponentBlockPunch(impactX, impactY, true, false);
        return;
      }
      const blocked =
        (o.guardZone === 'high' && p.punchTarget === 'head') ||
        (o.guardZone === 'low' && p.punchTarget === 'body');

      if (blocked) {
        this._opponentBlockPunch(impactX, impactY, false, false);
      } else {
        // Offene Zone im Neutral: kurzer Streiftreffer (1-2 Schaden), Gegner schließt sofort Deckung;
        // nach 2 Neutral-Pokes kontert er mit einem Punish-Schlag (gegen Open-Zone-Cheese)!
        const pokeDmg = this.oppConfig.guard.armoredHead ? 2 : 1;
        o.guardZone = p.punchTarget === 'head' ? 'high' : 'low';
        o.guardSwitchTimer = 46;
        o.stunHitsLeft = 0;
        o.idlePokeStreak++;
        this._applyOpponentHit(pokeDmg, false, impactX, impactY, false, true, false);
        if (o.hp > 0 && o.idlePokeStreak >= 2) {
          o.idlePokeStreak = 0;
          o.blockedStreak = 0;
          const punishMove = Math.random() < 0.55 ? 'jab' : 'hook';
          this._startOpponentAttack(punishMove, [], true);
        } else {
          o.aiCooldown = Math.min(o.aiCooldown, 12);
        }
      }
      return;
    }

    // Gegner schlägt gerade zu oder ist schon am Blocken -> abgewehrt!
    this._opponentBlockPunch(impactX, impactY, false, o.state === OPP_STATE.STRIKE);
  }

  _applyOpponentHit(damage, isCounter, x, y, awardStar, keepState = false, inCombo = false) {
    const p = this.player;
    const o = this.opp;

    o.hp = Math.max(0, o.hp - damage);
    o.hitSide = p.punchSide;
    o.hitZone = p.punchTarget;
    o.hitFlash = 6;
    p.comboCount = inCombo ? p.comboCount + 1 : 1;

    const pts = isCounter ? 400 : (inCombo ? 120 + Math.min(p.comboCount, 5) * 40 : 40);
    this.score += pts;

    if (awardStar) {
      if (p.stars < MAX_STARS) p.stars++;
      this._setCallout(`${TEXTS.calls.counter} ${TEXTS.calls.star}`, '#ffe040', 55);
      this.hitstop = 7;
      this._triggerShake(7, 3);
      this._spawnSparks(x, y, 10, '#ffe040', true);
      this.audio?.playStarGet();
      this._setQuote(pickFromBag('marx.counter', TEXTS.marxQuips.counter), { priority: 'normal' });
    } else if (isCounter) {
      this._setCallout(TEXTS.calls.counter, '#50ff70', 40);
      this.hitstop = 5;
      this._triggerShake(5, 2);
      this._spawnSparks(x, y, 7, '#ffffff', false);
      this.audio?.playHitHeavy();
    } else {
      this.hitstop = keepState ? 2 : 3;
      this._triggerShake(3, 1.5);
      this._spawnSparks(x, y, 5, '#fff080', false);
      this.audio?.playHitLight();
    }

    if (o.hp <= 0) {
      this._startKnockdown('opp');
      return;
    }

    if (!keepState) {
      if (awardStar) {
        o.state = OPP_STATE.STUNNED;
        o.stateTimer = 46;
        o.stunHitsLeft = 4;
      } else {
        o.state = OPP_STATE.HIT;
        o.stateTimer = o.stunHitsLeft > 0 ? 22 : 12;
      }
    }
  }

  _opponentBlockPunch(x, y, armored = false, keepCurrentState = false) {
    const p = this.player;
    const o = this.opp;
    p.comboCount = 0;
    p.hearts = Math.max(0, p.hearts - 1);
    o.blockedStreak++;

    if (p.hearts === 0) {
      this._setCallout(TEXTS.calls.exhausted, '#ff78a8', 50);
      this.audio?.playExhausted();
    } else if (armored) {
      this._setCallout(TEXTS.calls.armor, '#d0e4ff', 36);
      this.audio?.playArmorClang();
    } else {
      this._setCallout(TEXTS.calls.block, '#b8c8e0', 22);
      this.audio?.playBlock();
    }
    this._spawnSparks(x, y, armored ? 7 : 4, armored ? '#ffffff' : '#a0b8d8', false);

    if (keepCurrentState) return;

    // Anti-Mashing: Nach 2-3 geblockten Schlägen kontert der Gegner SOFORT mit einem Punish-Schlag!
    const threshold = this.oppConfig.guard.counterAfterBlocks || 3;
    if (o.blockedStreak >= threshold) {
      o.blockedStreak = 0;
      o.idlePokeStreak = 0;
      const counterMove = Math.random() < 0.6 ? 'jab' : 'hook';
      this._startOpponentAttack(counterMove, [], true);
      return;
    }

    if (o.state === OPP_STATE.IDLE || o.state === OPP_STATE.HIT || o.state === OPP_STATE.STUNNED || o.state === OPP_STATE.BLOCKED) {
      o.state = OPP_STATE.BLOCKED;
      o.stateTimer = 10;
      // aiCooldown NICHT zurücksetzen — verkürzen damit der Gegner Druck macht!
      o.aiCooldown = Math.min(o.aiCooldown, 12);
    }
  }

  // ---- Datengetriebene Gegner-KI ----

  _tickOpponent() {
    const o = this.opp;
    const cfg = this.oppConfig;

    if (o.state === OPP_STATE.IDLE) {
      o.guardSwitchTimer--;
      if (o.guardSwitchTimer <= 0) {
        o.guardZone = o.guardZone === 'high' ? 'low' : 'high';
        const span = cfg.guard.switchMax - cfg.guard.switchMin;
        o.guardSwitchTimer = cfg.guard.switchMin + Math.floor(Math.random() * Math.max(1, span));
      }

      // Ruhiger Idle-Moment: rein kosmetische Spruch-Rotation (beeinflusst aiCooldown/Timing NICHT!)
      if (!this.quoteBanner) {
        this.idleBanterTimer--;
        if (this.idleBanterTimer <= 0 && o.aiCooldown > 14) {
          const oppText = this.getCurrentOpponentText();
          this._setQuote(pickFromBag(`${oppText.id}.taunt`, oppText.tauntQuotes), { priority: 'low' });
          this.idleBanterTimer = 210 + Math.floor(Math.random() * 110);
        }
      }

      o.aiCooldown--;
      if (o.aiCooldown <= 0) {
        this._chooseNextOpponentMove();
      }
      return;
    }

    switch (o.state) {
      case OPP_STATE.TAUNT:
        o.stateTimer--;
        if (o.stateTimer <= 0) {
          o.state = OPP_STATE.IDLE;
          o.aiCooldown = Math.min(o.aiCooldown, 28);
        }
        break;

      case OPP_STATE.TELEGRAPH: {
        const atk = o.currentAttack;
        o.stateTimer--;
        if (o.stateTimer === atk.flashAt) {
          o.telegraphFlash = true;
          this.audio?.playTelegraph(atk.audioCue);
        }
        if (o.stateTimer <= 0) {
          o.state = OPP_STATE.STRIKE;
          o.stateTimer = atk.strikeFrames;
          o.attackHitApplied = false;
          o.telegraphFlash = false;
          this.audio?.playPunchWhoosh();
        }
        break;
      }

      case OPP_STATE.STRIKE:
        if (!o.attackHitApplied && o.stateTimer <= o.currentAttack.strikeFrames - 1) {
          o.attackHitApplied = true;
          this._resolveOpponentStrike(o.currentAttack);
        }
        o.stateTimer--;
        if (o.stateTimer <= 0) {
          if (o.comboQueue.length > 0 && this.phase === PHASE.FIGHT) {
            const nextId = o.comboQueue.shift();
            this._startOpponentAttack(nextId, o.comboQueue);
          } else if (o.strikeLandedOnPlayer) {
            // Wenn der Gegner Marx getroffen hat, bleibt er NICHT 40 Frames offen, sondern geht direkt in Deckung!
            o.state = OPP_STATE.IDLE;
            o.currentAttack = null;
            o.aiCooldown = Math.min(28, cfg.ai.cooldownByRound[Math.min(2, this.round - 1)]);
          } else {
            // Sauber ausgewichen oder geblockt -> volles Konterfenster!
            o.state = OPP_STATE.RECOVER;
            o.stateTimer = o.currentAttack ? o.currentAttack.recoverFrames : 36;
          }
        }
        break;

      case OPP_STATE.RECOVER:
      case OPP_STATE.STUNNED:
        o.stateTimer--;
        if (o.stateTimer <= 0) {
          o.state = OPP_STATE.IDLE;
          o.currentAttack = null;
          o.stunHitsLeft = 0;
          o.blockedStreak = 0;
          o.idlePokeStreak = 0;
          const baseCd = cfg.ai.cooldownByRound[Math.min(2, this.round - 1)];
          o.aiCooldown = baseCd + Math.floor(Math.random() * cfg.ai.cooldownJitter);
        }
        break;

      case OPP_STATE.HIT:
      case OPP_STATE.BLOCKED:
        o.stateTimer--;
        if (o.stateTimer <= 0) {
          o.state = OPP_STATE.IDLE;
          o.stunHitsLeft = 0;
          // WICHTIG (Blocker #1): aiCooldown nach HIT/BLOCKED NICHT zurücksetzen, sondern deckeln!
          o.aiCooldown = Math.max(4, Math.min(o.aiCooldown, 20));
        }
        break;
    }
  }

  _chooseNextOpponentMove() {
    const o = this.opp;
    const cfg = this.oppConfig;
    const oppText = this.getCurrentOpponentText();
    o.blockedStreak = 0;

    if (Math.random() < cfg.ai.tauntChance && !this.quoteBanner) {
      o.state = OPP_STATE.TAUNT;
      o.stateTimer = 46;
      this._setQuote(pickFromBag(`${oppText.id}.taunt`, oppText.tauntQuotes), { priority: 'low' });
      this.audio?.playTaunt();
      return;
    }

    const roundTable = cfg.patterns[Math.min(cfg.patterns.length - 1, this.round - 1)];
    const totalW = roundTable.reduce((acc, entry) => acc + entry.weight, 0);
    let roll = Math.random() * totalW;
    let chosen = roundTable[0];
    for (const entry of roundTable) {
      roll -= entry.weight;
      if (roll <= 0) {
        chosen = entry;
        break;
      }
    }

    const [first, ...rest] = chosen.seq;
    this._startOpponentAttack(first, rest);
  }

  _startOpponentAttack(attackId, followUpSeq = [], isPunish = false) {
    const o = this.opp;
    const cfg = this.oppConfig;
    const atk = cfg.attacks[attackId] || cfg.attacks.jab;
    const speedBonus = (this.round - 1) * cfg.ai.speedPerRound;
    o.currentAttack = atk;
    o.comboQueue = [...followUpSeq];
    // Spruchbalken sitzt unten (y=227..238) weit weg von allen Tells -> darf während Telegraph lesbar bleiben!
    o.state = OPP_STATE.TELEGRAPH;
    // Garantiert mindestens flashAt + 4 Frames damit Blitz & Ton immer rechtzeitig zünden!
    o.stateTimer = Math.max(atk.flashAt + 4, atk.telegraphBase - speedBonus);
    o.telegraphFlash = false;
    // Punish-Konter nach Mashing/Cheese können nicht versehentlich per Mash ge-star-kontert werden -> Ausweichen!
    o.telegraphMashed = Boolean(isPunish);
    o.strikeLandedOnPlayer = false;
    o.counterGiven = false;
  }

  _resolveOpponentStrike(atk) {
    const p = this.player;
    this.opp.strikeLandedOnPlayer = false;

    const dodged =
      (p.state === PLAYER_STATE.DODGE_LEFT && atk.dodgeSafe.includes('left')) ||
      (p.state === PLAYER_STATE.DODGE_RIGHT && atk.dodgeSafe.includes('right')) ||
      (p.state === PLAYER_STATE.DUCK && atk.dodgeSafe.includes('duck'));

    if (dodged) {
      const gain = p.hearts === 0 ? 5 : 2;
      p.hearts = Math.min(MAX_HEARTS, p.hearts + gain);
      this.score += 50;
      return;
    }

    if (
      atk.dodgeSafe.length === 1 &&
      atk.dodgeSafe[0] === 'duck' &&
      (p.state === PLAYER_STATE.DODGE_LEFT || p.state === PLAYER_STATE.DODGE_RIGHT)
    ) {
      this._setCallout(TEXTS.calls.sweepHit, '#ffd040', 38);
    }

    if (p.state === PLAYER_STATE.GUARD) {
      if (atk.blockable) {
        p.hearts = Math.max(0, p.hearts - 1);
        p.hp = Math.max(1, p.hp - 2);
        this._triggerShake(4, 2);
        this._spawnSparks(128, 168, 5, '#80d0ff', false);
        this.audio?.playBlock();
        if (p.hearts === 0) {
          this._setCallout(TEXTS.calls.exhausted, '#ff78a8', 45);
          this.audio?.playExhausted();
        } else {
          this._setCallout(TEXTS.calls.block, '#80d0ff', 24);
        }
        return;
      } else {
        this._setCallout(TEXTS.calls.guardBreak, '#ff5050', 36);
      }
    }

    this.opp.strikeLandedOnPlayer = true;
    p.hp = Math.max(0, p.hp - atk.damage);
    p.hearts = Math.max(0, p.hearts - atk.heartCost);
    p.stars = Math.max(0, p.stars - 1);
    p.comboCount = 0;
    p.hitFlash = 10;
    p.bufferedAction = null;
    this.hitstop = 6;
    this._triggerShake(9, 4);
    this._triggerFlash('#ff3030', 4);
    this._spawnSparks(128, 174, 8, '#ff4040', false);
    this.audio?.playPlayerHit();

    if (p.hp <= 0) {
      this._startKnockdown('player');
    } else {
      p.state = PLAYER_STATE.HIT;
      p.stateTimer = 18;
      if (p.hearts === 0) {
        this._setCallout(TEXTS.calls.exhausted, '#ff78a8', 45);
        this.audio?.playExhausted();
      }
    }
  }

  // ---- Knockdown, 10-Count & Finish-Hold (~1,5 s) ----

  _startKnockdown(who) {
    const cfg = this.oppConfig;
    this.phase = PHASE.KNOCKDOWN;
    this.audio?.setMusic('none');
    this.audio?.playKnockdown();
    this._triggerShake(14, 5);
    this._triggerFlash('#ffffff', 6);
    this.hitstop = 10;

    if (who === 'opp') {
      this.roundOppKDs++;
      this.totalOppKDs++;
      this.opp.kdCountTotal++;
      this.opp.state = OPP_STATE.KD_FALL;
      this.opp.stateTimer = 36;
      this.opp.currentAttack = null;
      this.opp.comboQueue = [];
      this.opp.blockedStreak = 0;
      this.player.state = PLAYER_STATE.IDLE;
      this.score += 1500;

      const isTko = this.roundOppKDs >= 3;
      const willRise = !isTko && this.opp.kdCountTotal <= cfg.ai.maxRiseCount;
      const riseIdx = Math.min(cfg.ai.riseAtCounts.length - 1, this.opp.kdCountTotal - 1);
      this.kd = {
        who: 'opp',
        count: 0,
        subTimer: 45,
        isTko,
        willRise,
        riseAt: cfg.ai.riseAtCounts[riseIdx] || 6,
        done: false,
      };
      this._setCallout(isTko ? TEXTS.calls.tko : TEXTS.calls.knockdown, '#ffe040', 80);
      this._setQuote(pickFromBag('marx.kdOpp', TEXTS.marxQuips.knockdownOpp), { priority: 'high' });
    } else {
      this.roundPlayerKDs++;
      this.totalPlayerKDs++;
      this.player.state = PLAYER_STATE.KNOCKDOWN;
      this.player.riseProgress = 0;
      this.opp.state = OPP_STATE.TAUNT;
      this.opp.stateTimer = 999;

      const isTko = this.roundPlayerKDs >= 3;
      this.kd = {
        who: 'player',
        count: 0,
        subTimer: 45,
        isTko,
        willRise: !isTko,
        riseAt: 99,
        done: false,
      };
      this._setCallout(isTko ? TEXTS.calls.tko : TEXTS.calls.knockdown, '#ff4040', 80);
      this._setQuote(pickFromBag('marx.playerKd', TEXTS.marxQuips.playerKd), { priority: 'high' });
    }
  }

  _beginFinishHold(playerWon, method, bannerText, bannerColor) {
    this.phase = PHASE.FINISH_HOLD;
    this.phaseTimer = FINISH_HOLD_TICKS; // 90 Frames = 1,5 s sichtbar!
    this.pendingFinish = { playerWon, method };
    this._setCallout(bannerText, bannerColor, FINISH_HOLD_TICKS);
    if (playerWon) {
      this.player.state = PLAYER_STATE.WIN;
    } else {
      this.opp.state = OPP_STATE.WIN;
    }
  }

  _tickFinishHold() {
    this.phaseTimer--;
    if (this.phaseTimer <= 0 && this.pendingFinish) {
      const { playerWon, method } = this.pendingFinish;
      this.pendingFinish = null;
      this._finishMatch(playerWon, method);
    }
  }

  _tickKnockdown(input) {
    const kd = this.kd;
    const cfg = this.oppConfig;
    const oppText = this.getCurrentOpponentText();

    if (kd.who === 'opp' && this.opp.state === OPP_STATE.KD_FALL) {
      this.opp.stateTimer--;
      if (this.opp.stateTimer <= 0) {
        this.opp.state = OPP_STATE.KD_DOWN;
      }
      return;
    }

    if (kd.who === 'opp' && this.opp.state === OPP_STATE.KD_RISE) {
      this.opp.stateTimer--;
      if (this.opp.stateTimer <= 0) {
        this.opp.state = OPP_STATE.IDLE;
        this.opp.aiCooldown = 42;
        this.phase = PHASE.FIGHT;
        this.audio?.setMusic(cfg.musicTrack || 'fight');
      }
      return;
    }

    // Sofortiger TKO bei 3 KDs in einer Runde -> erst 1,5 s "T.K.O.!" zeigen!
    if (kd.isTko) {
      kd.subTimer--;
      if (kd.subTimer <= 0) {
        this.audio?.playBell(3);
        this._beginFinishHold(
          kd.who === 'opp',
          'tko',
          TEXTS.calls.tko,
          kd.who === 'opp' ? '#ffe040' : '#ff4040'
        );
      }
      return;
    }

    // Spieler-Aufstehen: Canvas-Tap (confirm), jeder Touch-/Tasten-Tap & jeder Gamepad-Knopf!
    if (kd.who === 'player' && kd.count >= 1 && kd.count < 10) {
      if (input.anyActionTap || input.anyConfirm || input.justPressed?.confirm) {
        this.player.riseProgress += 14;
        this.audio?.playMenuMove();
        if (this.player.riseProgress >= 100) {
          this.player.hp = Math.round(MAX_HP * (this.roundPlayerKDs === 1 ? 0.55 : 0.35));
          this.player.hearts = START_HEARTS;
          this.player.state = PLAYER_STATE.IDLE;
          this.opp.state = OPP_STATE.IDLE;
          this.opp.aiCooldown = 50;
          this._setCallout(TEXTS.calls.up, '#50ff70', 45);
          this.audio?.playBell(1);
          this.phase = PHASE.FIGHT;
          this.audio?.setMusic(cfg.musicTrack || 'fight');
          return;
        }
      }
    }

    kd.subTimer--;
    if (kd.subTimer <= 0) {
      kd.count++;
      kd.subTimer = 46;
      this.audio?.playCountTick(kd.count);

      if (kd.who === 'opp' && kd.willRise && kd.count >= kd.riseAt) {
        const idx = Math.min(cfg.ai.riseHpRatios.length - 1, this.opp.kdCountTotal - 1);
        this.opp.hp = Math.round(this.opp.maxHp * (cfg.ai.riseHpRatios[idx] || 0.35));
        this.opp.state = OPP_STATE.KD_RISE;
        this.opp.stateTimer = 42;
        this._setQuote(pickFromBag(`${oppText.id}.rise`, oppText.riseQuotes), { priority: 'high' });
        this._setCallout(TEXTS.calls.up, '#ffe040', 35);
        return;
      }

      if (kd.count >= 10) {
        this.audio?.playBell(3);
        this._beginFinishHold(
          kd.who === 'opp',
          'ko',
          TEXTS.calls.ko,
          kd.who === 'opp' ? '#ffe040' : '#ff4040'
        );
      }
    }
  }

  // ---- Rundenende & Zwischenrunde ----

  _handleRoundEnd() {
    this.audio?.playBell(2);
    this.audio?.setMusic('none');

    if (this.round >= 3) {
      const pRatio = this.player.hp / MAX_HP;
      const oRatio = this.opp.hp / this.opp.maxHp;
      const playerWins =
        this.totalOppKDs > this.totalPlayerKDs ||
        (this.totalOppKDs === this.totalPlayerKDs && pRatio >= oRatio);
      this._beginFinishHold(playerWins, 'decision', TEXTS.calls.timeUp, '#ffe040');
      return;
    }

    this.phase = PHASE.BETWEEN_ROUNDS;
    this.phaseTimer = 0;
    this.cornerBonusUsed = false;
    this.audio?.setMusic('corner');

    const oppText = this.getCurrentOpponentText();
    this.cornerQuip = pickFromBag('corner.engels', TEXTS.corner.engelsQuips);
    if (this.player.hearts <= 3) {
      this.cornerTip = TEXTS.corner.genericLowStamina;
    } else if (this.round === 1) {
      this.cornerTip = pickFromBag(`${oppText.id}.tip1`, oppText.coachTips.round1);
    } else {
      this.cornerTip = pickFromBag(`${oppText.id}.tip2`, oppText.coachTips.round2);
    }

    this.player.hp = Math.min(MAX_HP, this.player.hp + 20);
    this.player.hearts = START_HEARTS;
    this.opp.hp = Math.min(this.opp.maxHp, this.opp.hp + 12);
  }

  _tickBetweenRounds(input) {
    this.phaseTimer++;
    if (!this.cornerBonusUsed && input.justPressed.select) {
      this.triggerCornerBoost();
      return;
    }
    if (this.phaseTimer > 45 && input.anyConfirm) {
      this.audio?.playMenuSelect();
      this._beginRound(this.round + 1);
    }
  }

  _finishMatch(playerWon, method) {
    const oppText = this.getCurrentOpponentText();
    const nextOppId = getNextOpponentId(this.oppConfig.id);
    const isTournamentChampion = Boolean(this.tournamentMode && playerWon && !nextOppId);

    this.phase = PHASE.RESULT;
    this.phaseTimer = 0;
    if (playerWon) {
      this.player.state = PLAYER_STATE.WIN;
      this.score += method === 'ko' ? 5000 : (method === 'tko' ? 4000 : 2000);
      this.audio?.playVictory();
    } else {
      this.opp.state = OPP_STATE.WIN;
      this.audio?.playDefeat();
    }
    if (this.tournamentMode) {
      this.tournamentScore = this.score;
    }

    const boutNum = OPPONENT_ORDER.indexOf(this.oppConfig.id) + 1;
    const runEnded = !this.tournamentMode || isTournamentChampion || !playerWon;
    const finalScore = this.score;
    const qualifiesHighscore = runEnded && qualifiesForHighscore(finalScore);
    const hsTag = this.tournamentMode
      ? TEXTS.highscores.modeTourney(boutNum, OPPONENT_ORDER.length)
      : TEXTS.highscores.modeSingle;

    const tourneyBanner = pickFromBag('result.tourneyWin', TEXTS.result.tournamentWinBanners)
      .replace('{N}', String(OPPONENT_ORDER.length));
    this.result = {
      playerWon,
      method,
      nextOppId,
      isTournamentChampion,
      qualifiesHighscore,
      highscorePending: qualifiesHighscore,
      finalScore,
      boutNum,
      hsTag,
      portraitKey: this.oppConfig.portraitKey,
      banner: isTournamentChampion
        ? tourneyBanner
        : (playerWon
          ? pickFromBag(`${oppText.id}.winBanner`, oppText.winBanners)
          : pickFromBag('result.loseBanner', TEXTS.result.loseBanners)),
      oppQuote: playerWon
        ? pickFromBag(`${oppText.id}.lossQuote`, oppText.lossQuotes)
        : pickFromBag(`${oppText.id}.winQuote`, oppText.winQuotes),
    };
  }

  _tickResult(input) {
    this.phaseTimer++;
    if (this.phaseTimer > 45 && input.justPressed.select) {
      if (this.result?.highscorePending) {
        this.skipHighscoreEntry();
      } else {
        this.returnToTitle();
      }
      return;
    }
    if (this.phaseTimer > 50 && input.anyConfirm) {
      if (this.result?.highscorePending) {
        this.openHighscoreEntry();
      } else if (this.tournamentMode && this.result?.playerWon && this.result?.nextOppId) {
        this.startNextOpponent();
      } else {
        this.startNewMatch(this.oppConfig.id, this.tournamentMode && !this.result?.isTournamentChampion);
      }
    }
  }

  _tickHighscoreEntry(input) {
    this.phaseTimer++;
    if (!this.hsEntry) {
      this.phase = PHASE.RESULT;
      return;
    }
    if (this.phaseTimer < 10) return;

    // Direktes Tippen per Desktop-Tastatur (A-Z, ÄÖÜ, 0-9, Leerzeichen)
    if (Array.isArray(input.typedChars) && input.typedChars.length > 0) {
      for (const ch of input.typedChars) {
        if (ARCADE_CHARSET.includes(ch)) {
          this.hsEntry.chars[this.hsEntry.slot] = ch;
          if (this.hsEntry.slot < 2) this.hsEntry.slot++;
          this.audio?.playMenuMove();
        }
      }
      return;
    }

    // ▲ / ▼ Buchstaben wechseln (inkl. sanftem Halte-Repeat nach 20 Ticks)
    const upPressed = input.justPressed.menuUp;
    const downPressed = input.justPressed.menuDown;
    const holdDir = input.held.menuUp ? 1 : (input.held.menuDown ? -1 : 0);

    if (upPressed) {
      this.stepHighscoreChar(1);
      this.hsEntry.holdRepeatDir = 1;
      this.hsEntry.holdRepeatTimer = 20;
      return;
    }
    if (downPressed) {
      this.stepHighscoreChar(-1);
      this.hsEntry.holdRepeatDir = -1;
      this.hsEntry.holdRepeatTimer = 20;
      return;
    }
    if (holdDir !== 0 && holdDir === this.hsEntry.holdRepeatDir) {
      this.hsEntry.holdRepeatTimer--;
      if (this.hsEntry.holdRepeatTimer <= 0) {
        this.stepHighscoreChar(holdDir);
        this.hsEntry.holdRepeatTimer = 6;
      }
    } else {
      this.hsEntry.holdRepeatDir = holdDir;
      this.hsEntry.holdRepeatTimer = 20;
    }

    if (input.justPressed.menuLeft) {
      this.selectHighscoreSlot(this.hsEntry.slot - 1);
      return;
    }
    if (input.justPressed.menuRight) {
      this.selectHighscoreSlot(this.hsEntry.slot + 1);
      return;
    }
    if (input.justPressed.menuBack) {
      if (this.hsEntry.slot > 0) {
        this.selectHighscoreSlot(this.hsEntry.slot - 1);
      }
      return;
    }
    if (input.justPressed.menuConfirm || input.justPressed.superPunch) {
      // START bestätigt direkt oder schaltet weiter; am letzten Slot immer speichern
      const forceSubmit = Boolean(input.justPressed.superPunch && !input.justPressed.bodyRight && !input.justPressed.headRight);
      this.confirmHighscoreSlot(forceSubmit);
    }
  }

  _tickHighscoreList(input) {
    this.phaseTimer++;
    if (this.hsList.attract && this.phaseTimer >= 390) {
      this.closeHighscoreList();
      return;
    }
    if (this.phaseTimer < 16) return;
    const attractDirWake = Boolean(
      this.hsList.attract &&
      (input.justPressed.menuLeft || input.justPressed.menuRight || input.justPressed.dodgeLeft || input.justPressed.dodgeRight)
    );
    if (
      attractDirWake ||
      input.justPressed.menuConfirm ||
      input.justPressed.menuBack ||
      input.justPressed.select ||
      input.justPressed.confirm ||
      input.anyConfirm
    ) {
      this.closeHighscoreList();
    }
  }

  getPlayerFrameName() {
    const p = this.player;
    const bob = Math.floor(this.tickCount / 14) % 2 === 0 ? '1' : '2';
    if (p.hitFlash >= 7 && p.state === PLAYER_STATE.HIT) return 'hit_flash';
    switch (p.state) {
      case PLAYER_STATE.IDLE: return `idle_${bob}`;
      case PLAYER_STATE.GUARD: return 'guard';
      case PLAYER_STATE.DODGE_LEFT: return 'dodge_left';
      case PLAYER_STATE.DODGE_RIGHT: return 'dodge_right';
      case PLAYER_STATE.DUCK: return 'duck';
      case PLAYER_STATE.PUNCH_WINDUP:
      case PLAYER_STATE.PUNCH_ACTIVE:
      case PLAYER_STATE.PUNCH_RECOVER:
        return `punch_${p.punchSide}_${p.punchTarget}`;
      case PLAYER_STATE.SUPER_WINDUP: return 'super_windup';
      case PLAYER_STATE.SUPER_ACTIVE:
      case PLAYER_STATE.SUPER_RECOVER: return 'super_punch';
      case PLAYER_STATE.HIT: return 'hit';
      case PLAYER_STATE.EXHAUSTED: return `exhausted_${bob}`;
      case PLAYER_STATE.KNOCKDOWN: return 'ko';
      case PLAYER_STATE.WIN: return `win_${bob}`;
      default: return 'idle_1';
    }
  }

  getOpponentFrameName() {
    const o = this.opp;
    const bob = Math.floor(this.tickCount / 16) % 2 === 0 ? '1' : '2';
    if (o.hitFlash >= 4 && (o.state === OPP_STATE.HIT || o.state === OPP_STATE.STUNNED)) return 'hit_flash';
    switch (o.state) {
      case OPP_STATE.IDLE: return o.guardZone === 'high' ? 'guard_high' : 'guard_low';
      case OPP_STATE.TAUNT: return `taunt_${bob}`;
      case OPP_STATE.TELEGRAPH: {
        const atk = o.currentAttack?.id || 'jab';
        if (atk === 'jab') return 'jab_telegraph';
        const flashStep = o.telegraphFlash
          ? (Math.floor(this.tickCount / 3) % 2 === 0 ? '2' : '1')
          : '1';
        return `${atk}_telegraph_${flashStep}`;
      }
      case OPP_STATE.STRIKE: return `${o.currentAttack?.id || 'jab'}_strike`;
      case OPP_STATE.RECOVER: return `idle_${bob}`;
      case OPP_STATE.HIT:
        if (o.hitZone === 'body') return 'hit_body';
        return o.hitSide === 'left' ? 'hit_head_left' : 'hit_head_right';
      case OPP_STATE.BLOCKED: return 'blocked';
      case OPP_STATE.STUNNED: return `stunned_${bob}`;
      case OPP_STATE.KD_FALL: return 'kd_fall';
      case OPP_STATE.KD_DOWN: return 'kd_down';
      case OPP_STATE.KD_RISE: return 'kd_rise';
      case OPP_STATE.WIN: return 'win';
      default: return 'idle_1';
    }
  }
}
