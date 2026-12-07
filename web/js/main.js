// Einstiegspunkt: Fixer 60-Hz-Logik-Akkumulator, entkoppeltes Rendering,
// iPad-Integer-Skalierung, PWA-Service-Worker und UI-Anbindung.

import { BoxingEngine, PHASE, TICK_HZ } from './engine.js';
import { RetroAudio } from './audio.js';
import { AssetStore } from './assets.js';
import { RetroRenderer, LOGICAL_W, LOGICAL_H } from './renderer.js';
import { InputManager } from './input.js';
import { TEXTS } from './texts.js';

const canvas = document.getElementById('game-canvas');
const stageWrap = document.getElementById('stage-wrap');
const superBtn = document.getElementById('btn-super');
const audioBtn = document.getElementById('btn-audio');
const pauseBtn = document.getElementById('btn-pause');
const gpBadge = document.getElementById('gamepad-badge');
const pauseModal = document.getElementById('pause-modal');
const resultBar = document.getElementById('result-actions');

const audio = new RetroAudio();
const assets = new AssetStore('./assets');
const engine = new BoxingEngine(audio);
const renderer = new RetroRenderer(canvas, assets);
const input = new InputManager(() => audio.unlock());

// Touch-Buttons verzögerungsfrei binden
input.bindTouchButtons(document);

// Canvas-Tap für Titel / Intro / Zwischenrunde / Ergebnis
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  input.triggerCanvasTap();
}, { passive: false });

// Globale iOS/iPadOS Safari Gesten-Blockade gegen versehentliches Zoomen/Scrollen
document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
document.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

// Tastatur-Shortcut M für Ton an/aus
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM' && !e.repeat) {
    toggleMuteUI();
  }
});

// UI-Buttons im Letterbox-Rand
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

pauseBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  audio.unlock();
  if (engine.phase === PHASE.FIGHT || engine.phase === PHASE.ROUND_INTRO || engine.phase === PHASE.KNOCKDOWN) {
    engine.togglePause();
    syncOverlays();
  } else {
    // Auf Titelscreen zeigt Pause-Button direkt die Steuerungsübersicht
    pauseModal.classList.toggle('is-open');
  }
}, { passive: false });

document.getElementById('btn-resume').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  engine.paused = false;
  pauseModal.classList.remove('is-open');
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

document.getElementById('btn-rematch').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  engine.startNewMatch();
}, { passive: false });

document.getElementById('btn-result-title').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  engine.returnToTitle();
}, { passive: false });

input.onGamepadChange(() => {
  gpBadge.classList.toggle('is-connected', input.gamepadConnected);
  gpBadge.textContent = input.gamepadConnected ? TEXTS.hud.gamepadConnected : 'PAD';
});

// Ganzzahlige Pixel-Skalierung (Integer Scaling) für scharfe 1987-NES-Optik
function resizeCanvas() {
  const rect = stageWrap.getBoundingClientRect();
  const availW = Math.max(1, Math.floor(rect.width));
  const availH = Math.max(1, Math.floor(rect.height));

  const intScale = Math.floor(Math.min(availW / LOGICAL_W, availH / LOGICAL_H));
  if (intScale >= 1) {
    canvas.style.width = `${LOGICAL_W * intScale}px`;
    canvas.style.height = `${LOGICAL_H * intScale}px`;
  } else {
    // Fallback für extrem kleine Fenster
    const ratio = Math.min(availW / LOGICAL_W, availH / LOGICAL_H);
    canvas.style.width = `${Math.floor(LOGICAL_W * ratio)}px`;
    canvas.style.height = `${Math.floor(LOGICAL_H * ratio)}px`;
  }
}

window.addEventListener('resize', resizeCanvas);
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
}

// Externe Assets (design.art) vor erstem Frame laden (max. 400ms Timeout -> niemals blockierend)
await Promise.race([
  assets.loadAll(),
  new Promise((r) => setTimeout(r, 400)),
]);

// Optionaler QA-/Vorschau-Shortcut per Query-Param (?preview=fight|intro|corner|win)
const previewMode = new URLSearchParams(window.location.search).get('preview');
if (previewMode === 'fight') {
  engine.startNewMatch();
  engine.phase = PHASE.FIGHT;
  engine.player.stars = 1;
} else if (previewMode === 'intro') {
  engine.startNewMatch();
} else if (previewMode === 'corner') {
  engine.startNewMatch();
  engine.phase = PHASE.BETWEEN_ROUNDS;
  engine.cornerTip = TEXTS.corner.tips.round1[0];
} else if (previewMode === 'win') {
  engine.startNewMatch();
  engine.score = 12450;
  engine.totalOppKDs = 3;
  engine.starsUsed = 2;
  engine._finishMatch(true, 'tko');
}

// Ersten Frame sofort rendern
syncOverlays();
renderer.render(engine);

// PWA Service Worker registrieren
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// ---- Haupt-Loop: Fixer 60-Hz-Logik-Akkumulator, entkoppeltes Rendering ----

const STEP_MS = 1000 / TICK_HZ;
let lastTs = performance.now();
let accumulator = 0;

function frame(now) {
  let delta = now - lastTs;
  lastTs = now;
  if (delta > 100) delta = 100; // Spiral-of-Death-Schutz nach Tab-Wechsel
  accumulator += delta;

  let ticks = 0;
  while (accumulator >= STEP_MS && ticks < 5) {
    input.poll();
    engine.tick(input);
    accumulator -= STEP_MS;
    ticks++;
  }

  syncOverlays();
  renderer.render(engine);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Debug-/QA-Hook (harmlos, hilfreich für Playtest & automatisierte Checks)
window.__KLASSENKAMPF__ = { engine, assets, audio, input };
