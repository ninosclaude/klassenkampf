// Einstiegspunkt: Fixer 60-Hz-Logik-Akkumulator (120-Hz-ProMotion-sicher!),
// entkoppeltes Retina-Rendering (256x240 ganzzahlig skaliert via visualViewport),
// iPadOS Safari Audio-Unlock, PWA-Service-Worker und UI-Anbindung.

import { BoxingEngine, PHASE, TICK_HZ } from './engine.js';
import { RetroAudio } from './audio.js';
import { AssetStore } from './assets.js';
import {
  RetroRenderer,
  LOGICAL_W,
  LOGICAL_H,
  getTitleCardRects,
  TITLE_MODE_RECT,
  CORNER_BOOST_RECT,
} from './renderer.js';
import { InputManager } from './input.js';
import { TEXTS } from './texts.js';

export function createFixedStepper(hz = TICK_HZ, maxTicksPerFrame = 5) {
  const stepMs = 1000 / hz;
  let accumulator = 0;
  return function step(deltaMs, onTick) {
    const clamped = Math.min(Math.max(0, deltaMs), 100);
    accumulator += clamped;
    let ran = 0;
    while (accumulator >= stepMs - 1e-6 && ran < maxTicksPerFrame) {
      onTick();
      accumulator = Math.max(0, accumulator - stepMs);
      ran++;
    }
    return ran;
  };
}

// Nur im Browser starten (ermöglicht direkten Node-Import von createFixedStepper für 120-Hz-Tests)
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  boot();
}

async function boot() {
  const canvas = document.getElementById('game-canvas');
  const stageWrap = document.getElementById('stage-wrap');
  const superBtn = document.getElementById('btn-super');
  const audioBtn = document.getElementById('btn-audio');
  const audioUnlockPill = document.getElementById('btn-audio-unlock');
  const pauseBtn = document.getElementById('btn-pause');
  const gpBadge = document.getElementById('gamepad-badge');
  const pauseModal = document.getElementById('pause-modal');
  const resultBar = document.getElementById('result-actions');
  const nextOppBtn = document.getElementById('btn-next-opp');

  const audio = new RetroAudio();
  const assets = new AssetStore('./assets');
  const engine = new BoxingEngine(audio);
  const renderer = new RetroRenderer(canvas, assets);
  const input = new InputManager(() => audio.unlock());

  input.bindTouchButtons(document);

  // Jede erste echte Bildschirm-Berührung (touchstart / pointerdown / click) entsperrt iPadOS Safari Audio
  const unlockOnce = () => audio.unlock();
  window.addEventListener('touchstart', unlockOnce, { passive: true });
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('click', unlockOnce, { passive: true });

  // Canvas-Tap:
  // - Blockiert, wenn Pause-Modal offen ist (#6)
  // - Titelscreen: Direkt-Tap auf 4 Portraits & Modus-Schalter
  // - Zwischenrunde: Direkt-Tap auf Extra-Kraft-Schub-Box (#8)
  // - Knockdown / Menüs: Aufsteh-Tap / Weiter (#4)
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio.unlock();
    if (pauseModal.classList.contains('is-open')) return;

    const rect = canvas.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * LOGICAL_W;
    const ly = ((e.clientY - rect.top) / Math.max(1, rect.height)) * LOGICAL_H;

    if (engine.phase === PHASE.TITLE) {
      for (const card of getTitleCardRects()) {
        if (lx >= card.x - 3 && lx <= card.x + card.w + 3 && ly >= card.y - 3 && ly <= card.y + card.h + 4) {
          engine.tournamentMode = false;
          if (engine.selectedOpponentIndex === card.index) {
            engine.startNewMatch(card.id);
          } else {
            engine.selectOpponentByIndex(card.index);
          }
          return;
        }
      }
      const mr = TITLE_MODE_RECT;
      if (lx >= mr.x && lx <= mr.x + mr.w && ly >= mr.y - 2 && ly <= mr.y + mr.h + 2) {
        engine.toggleTournamentMode();
        return;
      }
      engine.startNewMatch();
      return;
    }

    if (engine.phase === PHASE.BETWEEN_ROUNDS && !engine.cornerBonusUsed) {
      const cb = CORNER_BOOST_RECT;
      if (lx >= cb.x && lx <= cb.x + cb.w && ly >= cb.y - 2 && ly <= cb.y + cb.h + 2) {
        engine.triggerCornerBoost();
        return;
      }
    }

    input.triggerCanvasTap();
  }, { passive: false });

  // Globale iOS/iPadOS Safari Gesten-Blockade
  document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyM' && !e.repeat) {
      toggleMuteUI();
    }
  });

  function toggleMuteUI() {
    audio.unlock();
    const muted = audio.toggleMute();
    audioBtn.textContent = muted ? 'AUS' : 'TON';
    audioBtn.setAttribute('aria-label', muted ? TEXTS.hud.audioOff : TEXTS.hud.audioOn);
  }

  audioBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    toggleMuteUI();
  }, { passive: false });

  audioUnlockPill.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio.unlock();
  }, { passive: false });

  pauseBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio.unlock();
    if (engine.phase === PHASE.FIGHT || engine.phase === PHASE.ROUND_INTRO || engine.phase === PHASE.KNOCKDOWN) {
      engine.togglePause();
      syncOverlays();
    } else {
      pauseModal.classList.toggle('is-open');
    }
  }, { passive: false });

  const swapAbBtn = document.getElementById('btn-swap-ab');
  function syncSwapAbBtn() {
    swapAbBtn.textContent = `A/B TAUSCHEN: ${input.swapAB ? 'AN' : 'AUS'}`;
    swapAbBtn.classList.toggle('primary', input.swapAB);
  }
  syncSwapAbBtn();
  swapAbBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio.unlock();
    input.toggleSwapAB();
    audio.playMenuMove();
    syncSwapAbBtn();
  }, { passive: false });

  document.getElementById('btn-resume').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    engine.setPaused(false);
    pauseModal.classList.remove('is-open');
  }, { passive: false });

  // Backdrop-Tap schließt Pause-Modal sauber (blockiert Eingaben dahinter)
  pauseModal.addEventListener('pointerdown', (e) => {
    if (e.target === pauseModal) {
      e.preventDefault();
      engine.setPaused(false);
      pauseModal.classList.remove('is-open');
    }
  }, { passive: false });

  document.getElementById('btn-restart').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    pauseModal.classList.remove('is-open');
    engine.startNewMatch();
  }, { passive: false });

  document.getElementById('btn-title').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    pauseModal.classList.remove('is-open');
    engine.returnToTitle();
  }, { passive: false });

  nextOppBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio.unlock();
    engine.startNextOpponent();
  }, { passive: false });

  document.getElementById('btn-rematch').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio.unlock();
    engine.startNewMatch(engine.oppConfig.id, engine.tournamentMode && !engine.result?.isTournamentChampion);
  }, { passive: false });

  document.getElementById('btn-result-title').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    engine.returnToTitle();
  }, { passive: false });

  input.onGamepadChange(() => {
    gpBadge.classList.toggle('is-connected', input.gamepadConnected);
    gpBadge.textContent = input.gamepadConnected ? TEXTS.hud.gamepadBadgeOk : 'PAD';
  });

  // Ganzzahlige Pixel-Skalierung (visualViewport minus Docks/Safe-Area) + 2x Retina Backing-Store
  function resizeCanvas() {
    const rect = stageWrap.getBoundingClientRect();
    const vv = window.visualViewport;
    // Begrenze Höhe zusätzlich auf visualViewport für iPadOS Safari Adressleisten-Übergänge
    const maxH = vv ? Math.min(rect.height, vv.height - 12) : rect.height;
    const availW = Math.max(1, Math.floor(rect.width - 6));
    const availH = Math.max(1, Math.floor(maxH - 6));

    const intScale = Math.floor(Math.min(availW / LOGICAL_W, availH / LOGICAL_H));
    let cssW, cssH;
    if (intScale >= 1) {
      cssW = LOGICAL_W * intScale;
      cssH = LOGICAL_H * intScale;
    } else {
      const ratio = Math.min(availW / LOGICAL_W, availH / LOGICAL_H);
      cssW = Math.floor(LOGICAL_W * ratio);
      cssH = Math.floor(LOGICAL_H * ratio);
    }
    renderer.setDisplaySize(cssW, cssH, window.devicePixelRatio || 1);
  }

  window.addEventListener('resize', resizeCanvas);
  window.visualViewport?.addEventListener('resize', resizeCanvas);
  window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 80));
  resizeCanvas();

  function syncOverlays() {
    const hasStar = engine.player.stars > 0 && engine.phase === PHASE.FIGHT && engine.player.hearts > 0;
    superBtn.classList.toggle('has-star', hasStar);
    superBtn.dataset.stars = String(engine.player.stars);

    if (engine.phase === PHASE.FIGHT || engine.phase === PHASE.ROUND_INTRO || engine.phase === PHASE.KNOCKDOWN) {
      pauseModal.classList.toggle('is-open', engine.paused);
    }
    resultBar.classList.toggle('is-visible', engine.phase === PHASE.RESULT);
    const showNext = Boolean(engine.phase === PHASE.RESULT && engine.result?.nextOppId && engine.result?.playerWon);
    nextOppBtn.style.display = showNext ? '' : 'none';

    // Safari-Audio-Unlock-Pill nur zeigen, wenn Spieler (z.B. per Gamepad) schon im Spiel ist,
    // Audio aber noch auf eine erste Bildschirm-Berührung wartet
    const needsAudioTap = !audio.isReady() && !audio.muted && engine.phase !== PHASE.TITLE;
    audioUnlockPill.classList.toggle('is-visible', needsAudioTap);
  }

  // Externe Assets (design.art) vor erstem Frame laden (max. 400ms Timeout)
  await Promise.race([
    assets.loadAll(),
    new Promise((r) => setTimeout(r, 400)),
  ]);

  // Optionaler QA-/Vorschau-Shortcut (?preview=fight|intro|corner|win&opp=miet-hai|kryptobro|baron-monopol|tech-millionaer|koenig-leberkaes)
  const params = new URLSearchParams(window.location.search);
  const previewMode = params.get('preview');
  const previewOpp = params.get('opp');
  if (previewOpp) {
    engine.selectOpponentById(previewOpp);
  }
  if (previewMode === 'fight') {
    engine.startNewMatch(previewOpp || null);
    engine.phase = PHASE.FIGHT;
    engine.player.stars = 1;
  } else if (previewMode === 'intro') {
    engine.startNewMatch(previewOpp || null);
  } else if (previewMode === 'corner') {
    engine.startNewMatch(previewOpp || null);
    engine.phase = PHASE.BETWEEN_ROUNDS;
    engine.cornerTip = engine.getCurrentOpponentText().coachTips.round1[0];
    engine.cornerQuip = TEXTS.corner.engelsQuips[0];
  } else if (previewMode === 'win') {
    engine.startNewMatch(previewOpp || null);
    engine.score = 12450;
    engine.totalOppKDs = 3;
    engine.starsUsed = 2;
    engine._finishMatch(true, 'tko');
  }

  const isStandalone = Boolean(
    window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator.standalone === true
  );

  const getUiState = () => ({
    gamepadConnected: input.gamepadConnected,
    audioReady: audio.isReady(),
    audioMuted: audio.muted,
    isStandalone,
  });

  syncOverlays();
  renderer.render(engine, getUiState());

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // ---- Haupt-Loop: Fixer 60-Hz-Logik-Akkumulator, entkoppeltes Rendering (120-Hz-ProMotion-sicher!) ----
  const stepFixed = createFixedStepper(TICK_HZ, 5);
  let lastTs = performance.now();

  function frame(now) {
    const delta = now - lastTs;
    lastTs = now;

    stepFixed(delta, () => {
      input.poll();
      // Falls Pause-Modal auf Titelscreen/Intro offen ist: Escape/Select/Start schließt es, blockiert Eingaben dahinter!
      const modalOpenOutsideFight = pauseModal.classList.contains('is-open') && !engine.paused;
      if (modalOpenOutsideFight) {
        if (input.justPressed.pause || input.justPressed.select || input.justPressed.confirm) {
          pauseModal.classList.remove('is-open');
          audio.playMenuMove();
        }
        return;
      }
      engine.tick(input);
    });

    syncOverlays();
    renderer.render(engine, getUiState());
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
  window.__KLASSENKAMPF__ = { engine, assets, audio, input, resizeCanvas };
}
