// 256x240 8-Bit NES Canvas-Renderer für "Klassenkampf — Weihnachtsedition"
// Nutzt design.art Spritesheets aus web/assets/ wenn vorhanden, sonst gestochen scharfe
// prozedurale NES-Pixelgrafik (flächiger ruhiger Ringboden, kräftige schwarze Outlines,
// klare Telegraphs, eigenes minimalistisches HUD).

import { PHASE, PLAYER_STATE, OPP_STATE, MAX_HP } from './engine.js';
import { TEXTS } from './texts.js';
import { OPPONENT_ORDER, getOpponentConfig } from './opponents.js';
import { drawPixelText, drawWrappedPixelText, measurePixelText } from './font.js';

export const LOGICAL_W = 256;
export const LOGICAL_H = 240;

// Dynamische 1:1 48x48 Portrait-Hitboxen auf dem Titelscreen (4 Karten: 10px Abstand; 5 Karten: 2px Abstand -> 100% nativ!)
export function getTitleCardRects() {
  const n = OPPONENT_ORDER.length;
  const cardW = 48;
  const gap = n >= 5 ? 2 : 10;
  const totalW = n * cardW + (n - 1) * gap;
  const startX = Math.floor((LOGICAL_W - totalW) / 2);
  return OPPONENT_ORDER.map((id, i) => ({
    id,
    index: i,
    x: startX + i * (cardW + gap),
    y: 72,
    w: cardW,
    h: 48,
  }));
}
export const TITLE_CARD_RECTS = getTitleCardRects();
export const TITLE_MODE_RECT = { x: 16, y: 135, w: 140, h: 13 };
export const TITLE_HS_RECT = { x: 162, y: 135, w: 78, h: 13 };
export const TITLE_START_RECT = { x: 24, y: 152, w: 208, h: 16 };
export const CORNER_BOOST_RECT = { x: 20, y: 174, w: 216, h: 16 };
export const HS_ENTRY_BOXES = [
  { x: 80, y: 104, w: 28, h: 32 },
  { x: 114, y: 104, w: 28, h: 32 },
  { x: 148, y: 104, w: 28, h: 32 },
];

const C = {
  bgNight: '#0c1430',
  hudBg: '#0b1024',
  hudBorder: '#e8edf8',
  matGreen: '#1a6b3c',
  matDark: '#12502c',
  matLine: '#e8edf8',
  apronRed: '#b81d24',
  apronDark: '#7a1016',
  ropeWhite: '#f4f4f4',
  ropeRed: '#d82028',
  skin: '#f4b888',
  skinDark: '#c88054',
  beard: '#f0f4f8',
  beardShade: '#b8c4d4',
  marxRed: '#d81e28',
  marxRedDark: '#8c1018',
  gold: '#f8d030',
  goldDark: '#b88810',
  coatBrown: '#6c3c1c',
  coatFur: '#e8d8b8',
  hairDark: '#1c1c28',
  black: '#080810',
  white: '#ffffff',
  hpGreen: '#38d858',
  hpWarn: '#f8b820',
  hpRed: '#e82830',
  exhaustPink: '#f48ca8',
};

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function outlinedRect(ctx, x, y, w, h, fill, border = C.black) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  ctx.fillStyle = border;
  ctx.fillRect(rx - 1, ry - 1, rw + 2, rh + 2);
  ctx.fillStyle = fill;
  ctx.fillRect(rx, ry, rw, rh);
}

export class RetroRenderer {
  constructor(canvas, assets) {
    this.canvas = canvas;
    this.displayCtx = canvas.getContext('2d', { alpha: false });
    this.displayCtx.imageSmoothingEnabled = false;

    // Internes 256x240-Logik-Canvas; wird mit devicePixelRatio ganzzahlig scharf geblittet (2x Retina!)
    this.buffer = document.createElement('canvas');
    this.buffer.width = LOGICAL_W;
    this.buffer.height = LOGICAL_H;
    this.ctx = this.buffer.getContext('2d', { alpha: false });
    this.ctx.imageSmoothingEnabled = false;

    this.assets = assets;
  }

  setDisplaySize(cssW, cssH, dpr = window.devicePixelRatio || 1) {
    const scaleDpr = Math.max(1, Math.round(dpr));
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    const backingW = Math.max(LOGICAL_W, Math.round(cssW * scaleDpr));
    const backingH = Math.max(LOGICAL_H, Math.round(cssH * scaleDpr));
    if (this.canvas.width !== backingW || this.canvas.height !== backingH) {
      this.canvas.width = backingW;
      this.canvas.height = backingH;
    }
    this.displayCtx.imageSmoothingEnabled = false;
  }

  render(engine, uiState = {}) {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;

    ctx.save();
    // Screen Shake
    if (engine.shakeFrames > 0) {
      const mag = engine.shakeIntensity;
      const sx = Math.round((Math.random() * 2 - 1) * mag);
      const sy = Math.round((Math.random() * 2 - 1) * mag);
      ctx.translate(sx, sy);
    }

    switch (engine.phase) {
      case PHASE.TITLE:
        this._renderTitle(ctx, engine, uiState);
        break;
      case PHASE.INTRO:
        this._renderIntro(ctx, engine);
        break;
      case PHASE.BETWEEN_ROUNDS:
        this._renderBetweenRounds(ctx, engine);
        break;
      case PHASE.RESULT:
        this._renderResult(ctx, engine);
        break;
      case PHASE.HIGHSCORE_ENTRY:
        this._renderHighscoreEntry(ctx, engine);
        break;
      case PHASE.HIGHSCORE_LIST:
        this._renderHighscoreList(ctx, engine);
        break;
      default:
        this._renderFightScene(ctx, engine, uiState);
        break;
    }

    // Kurzer Bildschirm-Blitz bei K.O. / Super-Schlag / Treffer
    if (engine.flashFrames > 0) {
      ctx.fillStyle = engine.flashColor;
      ctx.globalAlpha = Math.min(0.45, engine.flashFrames * 0.11);
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      ctx.globalAlpha = 1;
    }

    ctx.restore();

    // Scharfer Nearest-Neighbor-Blit aufs Retina-Canvas
    this.displayCtx.imageSmoothingEnabled = false;
    this.displayCtx.drawImage(
      this.buffer,
      0, 0, LOGICAL_W, LOGICAL_H,
      0, 0, this.canvas.width, this.canvas.height
    );
  }

  // ---- TITELBILD MIT 4-GEGNER-AUSWAHL & TURNIER-MODUS ----

  _renderTitle(ctx, engine, uiState = {}) {
    if (this.assets.images.title) {
      ctx.drawImage(this.assets.images.title, 0, 0, LOGICAL_W, LOGICAL_H);
      // Mittelbereich (y=68..182) sauber abdunkeln, damit die 4 Gegner-Portraits knackscharf stehen
      rect(ctx, 4, 67, LOGICAL_W - 8, 114, '#0c1538');
      this._drawSnow(ctx, engine);
    } else {
      rect(ctx, 0, 0, LOGICAL_W, LOGICAL_H, C.bgNight);
      this._drawSnow(ctx, engine);
      this._drawFairyLightBorder(ctx, engine.tickCount);
      drawPixelText(ctx, TEXTS.title.main, 128, 16, '#f02830', { scale: 2, align: 'center', outline: true, shadow: '#000000' });
      outlinedRect(ctx, 40, 38, 176, 13, C.gold, C.black);
      drawPixelText(ctx, `★ ${TEXTS.title.edition} ★`, 128, 41, '#7a1016', { align: 'center', shadow: null });
      outlinedRect(ctx, 18, 186, 220, 15, C.apronRed, C.white);
      drawPixelText(ctx, TEXTS.title.org, 128, 190, C.white, { align: 'center' });
    }

    // Auswählbare Gegner-Portraits (1:1 native 48x48 Pixel-Art für 4 oder 5 Gegner!)
    const pulse = Math.floor(engine.tickCount / 14) % 2 === 0;
    const selIdx = engine.selectedOpponentIndex;
    const cards = getTitleCardRects();

    cards.forEach((card) => {
      const cfg = getOpponentConfig(card.id);
      const isSelected = card.index === selIdx;
      const borderCol = isSelected ? (pulse ? C.gold : C.white) : '#384c78';
      // Rahmen
      if (isSelected) {
        rect(ctx, card.x - 2, card.y - 2, card.w + 4, card.h + 4, borderCol);
      } else {
        rect(ctx, card.x - 1, card.y - 1, card.w + 2, card.h + 2, borderCol);
      }

      // Portrait zeichnen
      if (!this.assets.drawSprite(ctx, 'portraits', cfg.portraitKey, card.x + 24, card.y + 24, { centerY: true })) {
        rect(ctx, card.x, card.y, card.w, card.h, '#1d2b58');
        drawPixelText(ctx, String(card.index + 1), card.x + 24, card.y + 20, C.gold, { align: 'center' });
      }

      // Nicht ausgewählte leicht abdunkeln (im Einzelkampf), im Turnier alle hell!
      if (!isSelected && !engine.tournamentMode) {
        ctx.fillStyle = 'rgba(8, 12, 28, 0.38)';
        ctx.fillRect(card.x, card.y, card.w, card.h);
      }
    });

    // Ausgewählter Gegner: Name + Schwierigkeit
    const selCfg = engine.getSelectedOpponentConfig();
    const selText = TEXTS.opponents[selCfg.textKey];
    drawPixelText(
      ctx,
      `${selText.name} • ${selCfg.difficulty}`,
      128,
      124,
      selCfg.difficultyColor,
      { align: 'center' }
    );

    // Modus-Umschalter (Einzelkampf vs. Turnier 1..N) + ★ TOP 10 Bestenliste
    const mr = TITLE_MODE_RECT;
    const totalOpps = OPPONENT_ORDER.length;
    outlinedRect(
      ctx,
      mr.x,
      mr.y,
      mr.w,
      mr.h,
      engine.tournamentMode ? '#2b1e08' : '#122044',
      engine.tournamentMode ? C.gold : '#5070b0'
    );
    drawPixelText(
      ctx,
      engine.tournamentMode ? TEXTS.title.modeTournament(totalOpps) : TEXTS.title.modeSingle,
      mr.x + Math.floor(mr.w / 2),
      mr.y + 3,
      engine.tournamentMode ? C.gold : '#b8d4ff',
      { align: 'center', shadow: null }
    );

    const hr = TITLE_HS_RECT;
    outlinedRect(ctx, hr.x, hr.y, hr.w, hr.h, '#141c38', C.gold);
    drawPixelText(
      ctx,
      TEXTS.title.top10Button,
      hr.x + Math.floor(hr.w / 2),
      hr.y + 3,
      C.gold,
      { align: 'center', shadow: null }
    );

    // Start-Prompt (blinkt leicht im Rahmen)
    const sr = TITLE_START_RECT;
    outlinedRect(ctx, sr.x, sr.y, sr.w, sr.h, pulse ? '#162850' : '#0c1632', C.gold);
    drawPixelText(ctx, TEXTS.title.prompt, 128, sr.y + 5, pulse ? C.gold : C.white, { align: 'center', shadow: null });

    // Status-Zeile darunter: Gamepad erkannt ODER Safari-Ton-Hinweis
    if (uiState.gamepadConnected) {
      outlinedRect(ctx, 56, 171, 144, 10, '#0c2818', '#50ff80');
      drawPixelText(ctx, TEXTS.title.gamepadReady, 128, 173, '#70ff98', { align: 'center', shadow: null });
    } else if (!uiState.audioReady && !uiState.audioMuted) {
      drawPixelText(ctx, TEXTS.title.audioHint, 128, 172, '#a8dcff', { align: 'center' });
    } else {
      drawPixelText(ctx, TEXTS.title.chooseHint, 128, 172, '#90b8e8', { align: 'center' });
    }

    if (this.assets.images.title) {
      const footerText = !uiState.isStandalone
        ? TEXTS.title.pwaHint
        : (engine.tournamentMode
          ? `TURNIER: ALLE ${totalOpps} GEGNER NACHEINANDER!`
          : `KAMPF ${selIdx + 1}/${totalOpps}: MARX VS. ${selText.name}`);
      drawPixelText(ctx, footerText, 128, 229, '#142048', { align: 'center', shadow: null });
    }
  }

  // ---- KAMPF-ANKÜNDIGUNG (TALE OF THE TAPE) ----

  _renderIntro(ctx, engine) {
    const oppText = engine.getCurrentOpponentText();
    const cfg = engine.oppConfig;
    const boutNum = OPPONENT_ORDER.indexOf(cfg.id) + 1;
    const totalOpps = OPPONENT_ORDER.length;

    rect(ctx, 0, 0, LOGICAL_W, LOGICAL_H, '#0d1428');
    this._drawSnow(ctx, engine);

    outlinedRect(ctx, 14, 12, 228, 16, C.apronRed, C.gold);
    const hdr = engine.tournamentMode
      ? `TURNIER KAMPF ${boutNum}/${totalOpps} • ${cfg.difficulty}`
      : `WEIHNACHTS-KAMPF ${boutNum}/${totalOpps} • ${cfg.difficulty}`;
    drawPixelText(ctx, hdr, 128, 17, C.white, { align: 'center' });

    // Marx Box
    outlinedRect(ctx, 14, 38, 106, 108, '#162448', C.white);
    this._drawMarxPortrait(ctx, 67, 100, engine.tickCount);
    drawPixelText(ctx, TEXTS.fighter.playerName, 67, 104, C.gold, { align: 'center' });
    drawWrappedPixelText(ctx, TEXTS.fighter.playerTitle, 67, 116, 98, C.white, { align: 'center', lineHeight: 8 });
    drawPixelText(ctx, '1848-0', 67, 134, '#60ff80', { align: 'center' });

    // Gegner Box
    outlinedRect(ctx, 136, 38, 106, 108, '#28182e', C.gold);
    this._drawOpponentPortrait(ctx, engine.opp.portraitKey, 189, 100, engine.tickCount);
    drawPixelText(ctx, oppText.name, 189, 104, '#ff7070', { align: 'center' });
    drawWrappedPixelText(ctx, oppText.title, 189, 116, 98, C.white, { align: 'center', lineHeight: 8 });
    drawPixelText(ctx, oppText.record, 189, 134, C.gold, { align: 'center' });

    drawPixelText(ctx, 'VS', 128, 78, C.gold, { scale: 2, align: 'center', outline: true });

    // Gegner-Spruch (rotiert über Shuffle-Bag)
    outlinedRect(ctx, 14, 158, 228, 40, '#101828', C.hudBorder);
    drawPixelText(ctx, `${oppText.name} SAGT:`, 22, 164, C.gold);
    drawWrappedPixelText(ctx, `"${engine.currentIntroQuote || oppText.introQuotes[0]}"`, 22, 176, 212, C.white, { lineHeight: 9 });

    if (engine.phaseTimer <= 210 && Math.floor(engine.tickCount / 22) % 2 === 0) {
      drawPixelText(ctx, TEXTS.title.prompt, 128, 214, '#70ff90', { align: 'center' });
    }
  }

  // ---- ZWISCHENRUNDE (CORNER SCREEN) ----

  _renderBetweenRounds(ctx, engine) {
    rect(ctx, 0, 0, LOGICAL_W, LOGICAL_H, '#101830');
    outlinedRect(ctx, 18, 12, 220, 15, C.apronRed, C.gold);
    drawPixelText(ctx, TEXTS.corner.header(engine.round), 128, 16, C.white, { align: 'center', shadow: null });

    // Trockener Engels-Einzeiler im freien Band zwischen Header und Coach-Box
    if (engine.cornerQuip) {
      drawPixelText(ctx, engine.cornerQuip, 128, 33, '#90dcff', { align: 'center' });
    }

    // Coach-Portrait links + Taktik-Box rechts
    outlinedRect(ctx, 20, 44, 64, 64, '#14301c', C.white);
    if (!this.assets.drawSprite(ctx, 'portraits', 'trainer', 52, 76, { centerY: true })) {
      this._drawMarxPortrait(ctx, 52, 102, engine.tickCount);
    }

    outlinedRect(ctx, 94, 44, 142, 64, '#121c34', C.gold);
    drawPixelText(ctx, TEXTS.corner.coachName + ':', 100, 50, C.gold);
    drawWrappedPixelText(ctx, engine.cornerTip, 100, 62, 130, C.white, { lineHeight: 9 });

    // Status-Balken Erholung
    outlinedRect(ctx, 20, 120, 216, 46, '#0c1224', C.hudBorder);
    drawPixelText(ctx, `MARX KRAFT: ${Math.round((engine.player.hp / MAX_HP) * 100)}%   ♥ ${engine.player.hearts}`, 30, 127, '#60ff80');
    drawPixelText(ctx, `${engine.opp.shortName}: ${Math.round((engine.opp.hp / engine.opp.maxHp) * 100)}%`, 30, 139, '#ff8070');
    drawPixelText(ctx, `PUNKTE: ${engine.score}`, 30, 151, C.gold);

    // Tippbarer Extra-Kraft-Schub-Button (funktioniert per Touch-Tap UND Gamepad-Select!)
    if (!engine.cornerBonusUsed) {
      const cb = CORNER_BOOST_RECT;
      outlinedRect(ctx, cb.x, cb.y, cb.w, cb.h, '#123820', '#60ff80');
      drawPixelText(ctx, TEXTS.corner.selectHint, 128, cb.y + 4, '#80ff98', { align: 'center', shadow: null });
    } else if (engine.callout) {
      drawPixelText(ctx, engine.callout.text, 128, 179, engine.callout.color, { align: 'center', outline: true });
    }

    if (Math.floor(engine.tickCount / 22) % 2 === 0) {
      outlinedRect(ctx, 16, 200, 224, 16, '#142438', C.gold);
      drawPixelText(ctx, TEXTS.corner.continuePrompt, 128, 205, C.gold, { align: 'center', shadow: null });
    }
  }

  // ---- ERGEBNIS-SCREEN ----

  _renderResult(ctx, engine) {
    const res = engine.result;
    const won = res?.playerWon;
    rect(ctx, 0, 0, LOGICAL_W, LOGICAL_H, won ? '#0f2038' : '#240f18');
    this._drawSnow(ctx, engine);
    if (won) this._drawFairyLightBorder(ctx, engine.tickCount);

    const title = res?.isTournamentChampion
      ? TEXTS.result.tournamentWinTitle
      : (won ? TEXTS.result.winTitle : TEXTS.result.loseTitle);
    drawPixelText(ctx, title, 128, 20, won ? C.gold : '#ff5858', { scale: 1, align: 'center', outline: true });
    drawPixelText(ctx, TEXTS.result.methods[res?.method || 'ko'], 128, 34, C.white, { align: 'center' });

    // Sieger-Figur
    outlinedRect(ctx, 20, 48, 72, 76, '#14223a', won ? C.gold : '#ff5858');
    if (won) {
      this._drawMarxPortrait(ctx, 56, 112, engine.tickCount);
    } else {
      this._drawOpponentPortrait(ctx, engine.opp.portraitKey, 56, 112, engine.tickCount);
    }

    // Statistik-Box
    outlinedRect(ctx, 102, 48, 134, 76, '#0c1224', C.hudBorder);
    drawPixelText(ctx, `${TEXTS.result.stats.score}: ${engine.score}`, 110, 56, C.gold);
    drawPixelText(ctx, `${TEXTS.result.stats.round}: ${engine.round} / 3`, 110, 70, C.white);
    drawPixelText(ctx, `${TEXTS.result.stats.knockdowns}: ${engine.totalOppKDs}`, 110, 84, '#60ff80');
    drawPixelText(ctx, `${TEXTS.result.stats.starsUsed}: ${engine.starsUsed}`, 110, 98, '#90d8ff');

    // Satirischer Abschlussspruch (lässt unten Platz für die DOM-Buttons -> kein Doppel-Button/Überlapp!)
    outlinedRect(ctx, 16, 132, 224, 52, '#101828', won ? '#60ff80' : '#ff7070');
    drawWrappedPixelText(ctx, res?.banner || '', 128, 138, 212, C.gold, { align: 'center', lineHeight: 8 });
    drawWrappedPixelText(ctx, `"${res?.oppQuote || ''}"`, 128, 161, 212, '#d8e4f8', { align: 'center', lineHeight: 8 });

    // Logo der Gastgeber (design.art Pixel-Adaption), Text als Fallback
    const lg = this.assets.images.logo;
    if (lg) {
      ctx.drawImage(lg, 128 - (lg.width >> 1), 187);
    } else {
      drawPixelText(ctx, TEXTS.title.org, 128, 194, '#a8b8d0', { align: 'center' });
    }
  }

  // ---- HIGHSCORE-LISTE & ARCADE-INITIALEN-EINGABE (docs/art/WAVE8_SPEC.md) ----

  _drawCandyRule(ctx, y) {
    for (let x = 16; x < 240; x += 4) {
      const col = ((x - 16) / 4) % 2 === 0 ? C.marxRed : C.white;
      rect(ctx, x, y, Math.min(4, 240 - x), 2, col);
    }
  }

  _drawHudMiniIcon(ctx, portraitKey, x, y, w = 12, h = 12) {
    const pSheet = this.assets.sheets.portraits;
    const pFrame = pSheet?.frames?.[portraitKey || 'miet_hai'];
    if (pSheet && pFrame) {
      rect(ctx, x, y, w, h, '#000000');
      ctx.drawImage(
        pSheet.image,
        pFrame.x + 6, pFrame.y + 4, pFrame.w - 12, pFrame.h - 12,
        x, y, w, h
      );
      return true;
    }
    return false;
  }

  _renderHighscoreList(ctx, engine) {
    const hs = TEXTS.highscores;
    const listState = engine.hsList || { entries: [], highlightId: null, attract: false };
    const entries = listState.entries || [];
    const pulseGold = Math.floor(engine.tickCount / 16) % 2 === 0 ? C.gold : C.goldDark;

    // Shared Frame
    rect(ctx, 0, 0, LOGICAL_W, LOGICAL_H, C.hudBg);
    outlinedRect(ctx, 4, 4, 248, 232, C.hudBg, C.hudBorder);

    // Titel + Zuckerstangen-Trennlinie
    drawPixelText(ctx, hs.title, 128, 12, C.gold, { scale: 2, align: 'center', shadow: '#000000' });
    this._drawCandyRule(ctx, 30);

    // Spaltenköpfe (y=38, dim #667090)
    const dim = '#667090';
    drawPixelText(ctx, hs.colRank, 26, 38, dim, { align: 'right', shadow: null });
    drawPixelText(ctx, hs.colName, 34, 38, dim, { shadow: null });
    drawPixelText(ctx, hs.colPoints, 104, 38, dim, { align: 'right', shadow: null });
    drawPixelText(ctx, hs.colOpp, 112, 38, dim, { shadow: null });
    drawPixelText(ctx, hs.colDate, 240, 38, dim, { align: 'right', shadow: null });

    const podiumCols = [C.gold, '#c8d0e0', '#d88848'];
    for (let i = 0; i < 10; i++) {
      const y = 50 + i * 16;
      const item = entries[i] || null;
      const isNew = Boolean(item && listState.highlightId && item.id === listState.highlightId);
      const rankCol = i < 3 ? podiumCols[i] : C.white;

      if (isNew) {
        outlinedRect(ctx, 8, y - 4, 240, 15, C.marxRed, pulseGold);
        drawPixelText(ctx, '►', 8, y, C.gold, { shadow: null });
      }

      if (!item) {
        drawPixelText(ctx, `${i + 1}.`, 26, y, rankCol, { align: 'right', shadow: null });
        drawPixelText(ctx, hs.emptyName, 34, y, dim, { shadow: null });
        drawPixelText(ctx, hs.emptyScore, 104, y, dim, { align: 'right', shadow: null });
        continue;
      }

      drawPixelText(ctx, `${i + 1}.`, 26, y, isNew ? C.white : rankCol, { align: 'right', shadow: null });
      drawPixelText(ctx, item.initials, 34, y, isNew ? C.gold : rankCol, { shadow: null });
      drawPixelText(ctx, String(item.score).padStart(6, '0'), 104, y, C.white, { align: 'right', shadow: null });
      this._drawHudMiniIcon(ctx, item.portraitKey, 112, y - 3, 12, 12);
      drawPixelText(ctx, item.tag, 128, y, isNew ? C.white : '#88a8f8', { shadow: null });
      drawPixelText(ctx, item.date, 240, y, isNew ? C.white : dim, { align: 'right', shadow: null });
    }

    const footer = listState.attract ? hs.footerBack : hs.footerContinue;
    drawPixelText(ctx, footer, 128, 214, '#88a8f8', { align: 'center', shadow: null });
  }

  _renderHighscoreEntry(ctx, engine) {
    const hs = TEXTS.highscores;
    const e = engine.hsEntry || { chars: ['A', 'A', 'A'], slot: 0, score: 0, rank: 1, tag: hs.modeSingle, portraitKey: 'miet_hai' };
    const pulseGold = Math.floor(engine.tickCount / 16) % 2 === 0 ? C.gold : C.goldDark;

    // Shared Frame
    rect(ctx, 0, 0, LOGICAL_W, LOGICAL_H, C.hudBg);
    outlinedRect(ctx, 4, 4, 248, 232, C.hudBg, C.hudBorder);

    // Titel + Zuckerstangen-Linie
    drawPixelText(ctx, hs.entryTitle, 128, 16, C.gold, { scale: 2, align: 'center', shadow: '#000000' });
    this._drawCandyRule(ctx, 34);

    // Platz + Punkte
    drawPixelText(ctx, hs.place(e.rank), 128, 44, C.white, { align: 'center', shadow: null });
    drawPixelText(ctx, String(e.score).padStart(6, '0'), 128, 56, C.white, { scale: 2, align: 'center', shadow: '#000000' });

    // Modus-Zeile: 12x12 Gegner-Icon + Tag zentriert auf x=128
    const tagW = measurePixelText(e.tag, 1);
    const pairW = 12 + 4 + tagW;
    const pairX = Math.round(128 - pairW / 2);
    this._drawHudMiniIcon(ctx, e.portraitKey, pairX, 77, 12, 12);
    drawPixelText(ctx, e.tag, pairX + 16, 80, '#88a8f8', { shadow: null });

    // 3 Buchstaben-Boxen (28x32 bei x=80, 114, 148, y=104)
    for (let i = 0; i < 3; i++) {
      const box = HS_ENTRY_BOXES[i];
      const ch = e.chars[i] || ' ';
      const isActive = i === e.slot;
      const isDone = i < e.slot;

      if (isActive) {
        // 2px Gold-Rahmen (outer 30x34 bei box-1 + inner line)
        rect(ctx, box.x - 1, box.y - 1, box.w + 2, box.h + 2, pulseGold);
        rect(ctx, box.x + 1, box.y + 1, box.w - 2, box.h - 2, C.hudBg);

        // Goldene Dreiecke (7px breit): ▲ Apex y=97 (97..100), ▼ Apex y=143 (140..143), Mitte box.x+14
        const cx = box.x + 14;
        for (let row = 0; row < 4; row++) {
          const half = row;
          rect(ctx, cx - half, 97 + row, half * 2 + 1, 1, C.gold);
          rect(ctx, cx - half, 143 - row, half * 2 + 1, 1, C.gold);
        }
      } else {
        outlinedRect(ctx, box.x, box.y, box.w, box.h, C.hudBg, C.hudBorder);
      }

      const letterCol = isActive ? C.gold : (isDone ? C.white : '#667090');
      drawPixelText(ctx, ch, box.x + 7, box.y + 6, letterCol, { scale: 3, shadow: null });
    }

    // Steuerungs-Hinweise (y=160 & y=172, hellblau #88a8f8)
    drawPixelText(ctx, hs.entryHint1, 128, 160, '#88a8f8', { align: 'center', shadow: null });
    drawPixelText(ctx, hs.entryHint2, 128, 172, '#88a8f8', { align: 'center', shadow: null });
  }

  // ---- KAMPF-SZENE ----

  _renderFightScene(ctx, engine, uiState = {}) {
    // 1. Ring & Publikum
    this._drawRing(ctx, engine);

    // 2. HUD oben (y=0..38)
    this._drawHUD(ctx, engine, uiState);

    // 3. Gegner (Miet-Hai)
    this._drawOpponent(ctx, engine);

    // 4. Spieler (Karl Marx, Rückansicht)
    this._drawPlayer(ctx, engine);

    // 5. Treffer-Funken / Sterne
    this._drawParticles(ctx, engine);

    // 6. Spruch-Banner am unteren Rand y=227..238 (hält HUD, Ring-Logos, Gegner-Tells, Callouts & 10-Count 100% frei!)
    const canShowQuote = Boolean(engine.quoteBanner);
    if (canShowQuote) {
      const isMarx = engine.quoteBanner.text.startsWith('MARX:');
      outlinedRect(ctx, 6, 227, 244, 11, isMarx ? '#281018' : '#0c1430', isMarx ? '#ff6068' : C.gold);
      drawPixelText(ctx, engine.quoteBanner.text, 128, 229, isMarx ? '#ffe898' : C.white, { align: 'center', shadow: null });
    }

    // 7. 10-Count-Status früh bestimmen, damit Callout beim Count sauber drüber sitzt
    const showCount =
      (engine.phase === PHASE.KNOCKDOWN && engine.kd.count > 0 && !engine.kd.isTko) ||
      (engine.phase === PHASE.FINISH_HOLD && engine.kd.count >= 10 && engine.pendingFinish?.method === 'ko');

    // Callout (KONTER!, STERN!, RUNDE 1, K.O.!, ZEIT UM!) — bei y=104 (beim Count y=84),
    // nie über UNTERSCHLEISSHEIM (y=40..51) und nie über dem Spruchbalken (y=227..238)!
    if (engine.callout) {
      const baseCallY = showCount ? 84 : 104;
      const lift = Math.min(4, Math.floor((engine.callout.maxTimer - engine.callout.timer) * 0.2));
      const y = baseCallY - lift;
      drawPixelText(ctx, engine.callout.text, 128, y, engine.callout.color, {
        scale: engine.callout.text.length <= 9 ? 2 : 1,
        align: 'center',
        outline: true,
        shadow: '#000000',
      });
    }

    // 8. 10-Count bei Knockdown (bleibt auch bei "10" im FINISH_HOLD 1,5 s sichtbar!)
    if (showCount) {
      drawPixelText(ctx, String(engine.kd.count), 128, 108, C.gold, {
        scale: 3,
        align: 'center',
        outline: true,
        shadow: '#000000',
      });

      if (engine.phase === PHASE.KNOCKDOWN && engine.kd.who === 'player') {
        outlinedRect(ctx, 48, 150, 160, 10, '#101018', C.white);
        rect(ctx, 48, 150, Math.round(1.6 * Math.min(100, engine.player.riseProgress)), 10, '#50ff70');
        if (Math.floor(engine.tickCount / 10) % 2 === 0) {
          drawPixelText(ctx, TEXTS.calls.tapToRise, 128, 166, C.gold, { align: 'center', outline: true });
        }
      }
    }
  }

  _drawRing(ctx, engine) {
    if (this.assets.images.ring) {
      ctx.drawImage(this.assets.images.ring, 0, 0, LOGICAL_W, LOGICAL_H);
      return;
    }

    // Dunkler Winterhimmel hinter dem Publikum
    rect(ctx, 0, 38, LOGICAL_W, 58, '#0c1228');

    // Dezente Weihnachts-Lichterkette ganz oben unter dem HUD (y=41)
    const bulbColors = ['#ff3838', '#ffe040', '#40e860', '#48b8ff'];
    const phase = Math.floor(engine.tickCount / 24);
    for (let bx = 8; bx < LOGICAL_W; bx += 16) {
      const col = bulbColors[(Math.floor(bx / 16) + phase) % bulbColors.length];
      rect(ctx, bx, 40, 2, 2, col);
    }

    // Schlichtes 1987-NES-Pixelpublikum (ruhige 2 Reihen, wippend bei Action)
    const crowdCheer = engine.phase === PHASE.KNOCKDOWN || engine.callout ? (Math.floor(engine.tickCount / 6) % 2) : 0;
    const hatCols = ['#c8242c', '#248048', '#2864b8', '#d89820', '#983898'];
    for (let row = 0; row < 2; row++) {
      const baseY = 48 + row * 12;
      for (let i = 0; i < 24; i++) {
        const px = 12 + i * 10 + (row * 4);
        const hop = ((i + row) % 2 === 0 ? crowdCheer : 0);
        const y = baseY - hop;
        // Mütze + Kopf + Schulter (sehr reduziert für maximale Lesbarkeit)
        rect(ctx, px, y, 6, 2, hatCols[(i + row * 2) % hatCols.length]);
        rect(ctx, px + 1, y + 2, 4, 4, '#d8986c');
        rect(ctx, px + 2, y + 3, 1, 1, C.black);
        rect(ctx, px + 4, y + 3, 1, 1, C.black);
        rect(ctx, px - 1, y + 6, 8, 5, row === 0 ? '#202840' : '#303854');
      }
    }

    // Flacher, ruhiger Ringboden (entscheidend für 1987-NES-Lesbarkeit!)
    rect(ctx, 0, 96, LOGICAL_W, 144, C.matGreen);
    // Sehr dezente Ring-Randlinie
    rect(ctx, 0, 96, LOGICAL_W, 2, C.matDark);

    // Dezenter Ring-Apron mit "BO UNTERSCHLEISSHEIM"
    rect(ctx, 10, 84, LOGICAL_W - 20, 12, C.apronRed);
    rect(ctx, 10, 84, LOGICAL_W - 20, 1, C.white);
    rect(ctx, 10, 95, LOGICAL_W - 20, 1, C.apronDark);
    drawPixelText(ctx, 'DIE LINKE • BO UNTERSCHLEISSHEIM', 128, 87, '#fff2c0', { align: 'center', shadow: '#5a080c' });

    // 3 Zuckerstangen-Ringseile (rot-weiß gestreift, schlicht!)
    const ropeYs = [55, 66, 77];
    for (const ry of ropeYs) {
      rect(ctx, 8, ry - 1, LOGICAL_W - 16, 4, C.black);
      for (let rx = 8; rx < LOGICAL_W - 8; rx += 8) {
        rect(ctx, rx, ry, 4, 2, C.ropeWhite);
        rect(ctx, rx + 4, ry, Math.min(4, LOGICAL_W - 8 - rx - 4), 2, C.ropeRed);
      }
    }

    // Eckpfosten links & rechts
    outlinedRect(ctx, 4, 48, 8, 48, C.ropeWhite, C.black);
    for (let py = 50; py < 94; py += 10) {
      rect(ctx, 4, py, 8, 4, C.ropeRed);
    }
    outlinedRect(ctx, LOGICAL_W - 12, 48, 8, 48, C.ropeWhite, C.black);
    for (let py = 50; py < 94; py += 10) {
      rect(ctx, LOGICAL_W - 12, py, 8, 4, C.ropeRed);
    }

    // Schräge Seiten-Seile in Perspektive
    ctx.fillStyle = C.ropeWhite;
    for (let s = 0; s < 10; s++) {
      ctx.fillRect(4 - Math.floor(s * 0.4), 56 + s * 4, 3, 2);
      ctx.fillRect(LOGICAL_W - 7 + Math.floor(s * 0.4), 56 + s * 4, 3, 2);
    }
  }

  // ---- MINIMALISTISCHES NES-HUD (nutzt design.art hud.png + hud.json wenn vorhanden) ----

  _drawHUD(ctx, engine, uiState = {}) {
    const mins = Math.floor(engine.clockSeconds / 60);
    const secs = String(engine.clockSeconds % 60).padStart(2, '0');

    if (this.assets.hud) {
      const h = this.assets.hud;
      const s = h.slots;
      ctx.drawImage(h.image, 0, 0, h.w, h.h);

      // Herzen (links oben)
      const heartCol = engine.player.hearts === 0
        ? (Math.floor(engine.tickCount / 10) % 2 === 0 ? '#ff6090' : '#602040')
        : (engine.player.hearts <= 3 ? '#ff7070' : C.white);
      drawPixelText(ctx, String(engine.player.hearts).padStart(2, ' '), s.hearts.x, s.hearts.y, heartCol);

      // Sterne (links unten)
      drawPixelText(ctx, String(engine.player.stars), s.stars.x, s.stars.y, engine.player.stars > 0 ? C.gold : '#667090');

      // Spieler-HP-Balken
      const bp = s.barPlayer;
      rect(ctx, bp.x, bp.y, bp.w, bp.h, bp.empty);
      const pFill = Math.ceil((engine.player.hp / MAX_HP) * bp.w);
      rect(ctx, bp.x, bp.y, pFill, bp.h, engine.player.hp > 24 ? bp.color : '#ff5050');

      // Gegner-Mini-Icon im HUD-Slot aktualisieren (für Gegner 2-5!)
      if (s.oppIcon && engine.opp.portraitKey !== 'miet_hai') {
        this._drawHudMiniIcon(ctx, engine.opp.portraitKey, s.oppIcon.x, s.oppIcon.y, s.oppIcon.w, s.oppIcon.h);
      }

      // Gegner-HP-Balken
      const bo = s.barOpp;
      rect(ctx, bo.x, bo.y, bo.w, bo.h, bo.empty);
      const oFill = Math.ceil((engine.opp.hp / engine.opp.maxHp) * bo.w);
      rect(ctx, bo.x, bo.y, oFill, bo.h, bo.color);

      // Punkte-Zeile: Priorität ERSCHÖPFT > ★ X/START (oder ★ START im Touch-Modus) > PUNKTE:
      const pts = s.points;
      const ptsY = Math.max(25, pts.y - 2);
      if (engine.player.hearts === 0 && Math.floor(engine.tickCount / 14) % 2 === 0) {
        drawPixelText(ctx, TEXTS.hud.exhausted, pts.x + Math.floor(pts.w / 2), ptsY, '#ff78a8', { align: 'center', shadow: null });
      } else {
        if (engine.player.stars >= 1) {
          const hintLabel = uiState.gamepadConnected ? TEXTS.hud.starHintGamepad : TEXTS.hud.starHintTouch;
          const hintCol = Math.floor(engine.tickCount / 16) % 2 === 0 ? C.gold : C.goldDark;
          drawPixelText(ctx, hintLabel, pts.x, ptsY, hintCol, { shadow: null });
        } else {
          drawPixelText(ctx, `${TEXTS.hud.points}:`, pts.x, ptsY, '#98e0b0', { shadow: null });
        }
        drawPixelText(ctx, String(engine.score).padStart(6, '0'), pts.x + pts.w, ptsY, C.white, { align: 'right', shadow: null });
      }

      // Timer & Runde
      drawPixelText(ctx, `${mins}:${secs}`, s.timer.x + Math.floor(s.timer.w / 2), s.timer.y, C.white, { align: 'center', shadow: null });
      drawPixelText(ctx, `${TEXTS.hud.roundShort} ${engine.round}`, s.round.x + Math.floor(s.round.w / 2), s.round.y, C.gold, { align: 'center', shadow: null });
      return;
    }

    rect(ctx, 0, 0, LOGICAL_W, 38, C.hudBg);
    rect(ctx, 0, 37, LOGICAL_W, 1, C.apronRed);

    // Links: Sterne & Herzen
    outlinedRect(ctx, 4, 4, 28, 14, '#141c38', C.hudBorder);
    drawPixelText(ctx, `★${engine.player.stars}`, 18, 8, engine.player.stars > 0 ? C.gold : '#667090', { align: 'center' });

    const lowHearts = engine.player.hearts <= 3;
    const heartColor = engine.player.hearts === 0
      ? (Math.floor(engine.tickCount / 10) % 2 === 0 ? '#ff6090' : '#602040')
      : (lowHearts ? '#ff7070' : '#ff3848');
    outlinedRect(ctx, 36, 4, 34, 14, '#141c38', C.hudBorder);
    drawPixelText(ctx, `♥${engine.player.hearts}`, 53, 8, heartColor, { align: 'center' });

    if (engine.player.hearts === 0) {
      drawPixelText(ctx, 'ERSCHÖPFT', 37, 24, '#ff78a8', { align: 'center' });
    } else {
      drawPixelText(ctx, `P:${engine.score}`, 4, 24, C.gold);
    }

    // Mitte: 2 Lebensbalken (MARX & MIET-HAI)
    const barW = 54;
    const barH = 8;

    drawPixelText(ctx, TEXTS.fighter.playerShort, 76, 4, '#80e8ff');
    outlinedRect(ctx, 76, 13, barW, barH, '#241420', C.hudBorder);
    const pFill = Math.ceil((engine.player.hp / MAX_HP) * barW);
    const pColor = engine.player.hp > 32 ? C.hpGreen : (engine.player.hp > 16 ? C.hpWarn : C.hpRed);
    rect(ctx, 76, 13, pFill, barH, pColor);

    drawPixelText(ctx, engine.opp.shortName, 190, 4, '#ff9070', { align: 'right' });
    outlinedRect(ctx, 136, 13, barW, barH, '#241420', C.hudBorder);
    const oFill = Math.ceil((engine.opp.hp / engine.opp.maxHp) * barW);
    const oColor = engine.opp.hp > engine.opp.maxHp * 0.33 ? '#f8c830' : '#f04038';
    rect(ctx, 136, 13, oFill, barH, oColor);

    outlinedRect(ctx, 76, 24, 114, 10, '#102818', '#50c878');
    drawPixelText(ctx, `${TEXTS.hud.points}: ${String(engine.score).padStart(5, '0')}`, 133, 26, '#e8ffe8', { align: 'center' });

    outlinedRect(ctx, 196, 4, 56, 30, '#102818', C.hudBorder);
    drawPixelText(ctx, `${mins}:${secs}`, 224, 9, C.white, { align: 'center' });
    drawPixelText(ctx, `${TEXTS.hud.roundShort} ${engine.round}`, 224, 22, C.gold, { align: 'center' });
  }

  // ---- GEGNER: MIET-HAI ----

  _drawOpponent(ctx, engine) {
    const o = engine.opp;
    const baseX = 128;
    const baseY = 200;

    // Zuerst externes Sprite von design.art prüfen!
    // Hinweis design.art (Commit ed55c07): Strike-Reichweite und Telegraph-Glints/Flashes
    // sind bereits exakt in die Sprites eingebrannt — kein doppeltes dy/Glint im Code!
    const frameName = engine.getOpponentFrameName();
    let dx = 0;
    let dy = 0;
    if (o.state === OPP_STATE.HIT) {
      dx = o.hitSide === 'left' ? 5 : -5;
    } else if (o.state === OPP_STATE.STUNNED) {
      dx = Math.round(Math.sin(engine.tickCount * 0.45) * 3);
    } else if (o.state === OPP_STATE.KD_FALL) {
      const t = 1 - o.stateTimer / 36;
      dx = Math.round(t * 10);
      dy = Math.round(t * 6);
    }

    if (this.assets.drawSprite(ctx, o.sheetKey || 'miet-hai', frameName, baseX, baseY, { dx, dy })) {
      if (o.state === OPP_STATE.STUNNED) {
        this._drawStunStars(ctx, baseX, baseY - 144, engine.tickCount);
      }
      return;
    }

    // Prozeduraler 1987-NES-Platzhalter für MIET-HAI
    const bob = o.state === OPP_STATE.IDLE ? Math.round(Math.sin(engine.tickCount * 0.14) * 2) : 0;
    let x = baseX + dx;
    let y = baseY + dy + bob;

    // Knockdown-Zustände
    if (o.state === OPP_STATE.KD_FALL) {
      const t = 1 - o.stateTimer / 36;
      y = baseY - 12 + Math.round(t * 28);
      x = baseX + Math.round(t * 16);
    } else if (o.state === OPP_STATE.KD_DOWN) {
      this._drawMietHaiDown(ctx, baseX, baseY - 6);
      return;
    } else if (o.state === OPP_STATE.KD_RISE) {
      y = baseY + Math.round((o.stateTimer / 42) * 22);
    }

    const flashWhite = o.hitFlash > 0 && Math.floor(o.hitFlash / 2) % 2 === 0;
    const atkId = o.currentAttack?.id;
    const isCrouch = o.state === OPP_STATE.TELEGRAPH && atkId === 'uppercut';
    if (isCrouch) y += 12;

    // Schatten auf dem Ringboden
    rect(ctx, x - 26, baseY - 4, 52, 7, C.matDark);

    // Beine & Schuhe
    outlinedRect(ctx, x - 18, y - 26, 12, 22, '#241828');
    outlinedRect(ctx, x + 6, y - 26, 12, 22, '#241828');
    outlinedRect(ctx, x - 21, y - 6, 15, 6, C.black);
    outlinedRect(ctx, x + 6, y - 6, 15, 6, C.black);

    // Box-Hose (weinrot mit Goldstreifen)
    outlinedRect(ctx, x - 22, y - 42, 44, 18, '#7c1428');
    rect(ctx, x - 22, y - 42, 44, 4, C.gold);

    // Oberkörper (protziger Vermieter-Pelzmantel / Nadelstreifen-Weste)
    const torsoFill = flashWhite ? C.white : C.coatBrown;
    outlinedRect(ctx, x - 24, y - 72, 48, 30, torsoFill);
    // Weißes Hemd + rote Krawatte + Goldkette in der Mitte
    if (!flashWhite) {
      rect(ctx, x - 8, y - 70, 16, 26, '#e8e8f0');
      rect(ctx, x - 2, y - 68, 4, 18, '#d82028');
      // Goldkette
      rect(ctx, x - 9, y - 66, 18, 2, C.gold);
      // Pelzkragen
      outlinedRect(ctx, x - 22, y - 75, 44, 6, C.coatFur);
    }

    // Kopf (schmierig gegelte Haare, Sonnenbrille, breites Grinsen)
    const headDx = o.state === OPP_STATE.HIT && o.hitZone === 'head' ? (o.hitSide === 'left' ? 5 : -5) : 0;
    const hx = x + headDx;
    const hy = y - 96;
    outlinedRect(ctx, hx - 13, hy, 26, 22, flashWhite ? C.white : C.skin);
    // Gegelte Haare
    outlinedRect(ctx, hx - 14, hy - 4, 28, 7, C.hairDark);
    rect(ctx, hx - 10, hy - 3, 8, 2, '#484868');

    // Sonnenbrille (BLITZT GELB beim Telegraph!)
    const glassesFlash = o.telegraphFlash && Math.floor(engine.tickCount / 2) % 2 === 0;
    const lensCol = glassesFlash ? '#fff850' : '#101420';
    outlinedRect(ctx, hx - 11, hy + 5, 9, 5, lensCol, C.black);
    outlinedRect(ctx, hx + 2, hy + 5, 9, 5, lensCol, C.black);
    rect(ctx, hx - 2, hy + 6, 4, 2, C.black);
    if (!glassesFlash) {
      rect(ctx, hx - 9, hy + 6, 2, 1, '#90d8ff');
      rect(ctx, hx + 4, hy + 6, 2, 1, '#90d8ff');
    }

    // Grinsen / Treffer-Mund
    if (o.state === OPP_STATE.HIT || o.state === OPP_STATE.STUNNED) {
      outlinedRect(ctx, hx - 5, hy + 14, 10, 5, '#401018');
    } else {
      outlinedRect(ctx, hx - 7, hy + 14, 14, 4, C.white, C.black);
      rect(ctx, hx - 3, hy + 14, 1, 4, C.black);
      rect(ctx, hx + 2, hy + 14, 1, 4, C.black);
    }

    // Handschuhe (Gold-Boxhandschuhe — Position zeigt KLAR Deckung & Telegraph!)
    let lgx = x - 26, lgy = y - 62, lgSize = 15;
    let rgx = x + 11, rgy = y - 62, rgSize = 15;

    if (o.state === OPP_STATE.IDLE) {
      if (o.guardZone === 'high') {
        // Hohe Deckung vor dem Gesicht -> Körper offen!
        lgx = x - 20; lgy = y - 82;
        rgx = x + 5;  rgy = y - 82;
      } else {
        // Tiefe Deckung vor dem Bauch -> Kopf offen!
        lgx = x - 20; lgy = y - 56;
        rgx = x + 5;  rgy = y - 56;
      }
    } else if (o.state === OPP_STATE.BLOCKED) {
      lgx = x - 16; lgy = y - 70;
      rgx = x + 1;  rgy = y - 70;
    } else if (o.state === OPP_STATE.TAUNT) {
      // Hält goldenen Hausschlüssel provokant hoch!
      const wave = Math.round(Math.sin(engine.tickCount * 0.35) * 4);
      rgx = x + 18; rgy = y - 92 + wave;
      lgx = x - 26; lgy = y - 58;
      // Goldener Schlüssel in der rechten Hand
      outlinedRect(ctx, rgx + 4, rgy - 14, 6, 14, C.gold);
      outlinedRect(ctx, rgx + 2, rgy - 18, 10, 6, C.gold);
    } else if (o.state === OPP_STATE.TELEGRAPH) {
      const shake = o.telegraphFlash ? (Math.floor(engine.tickCount / 2) % 2 === 0 ? -2 : 2) : 0;
      if (atkId === 'jab') {
        // Zieht rechte Hand weit nach hinten -> schneller Jab!
        rgx = x + 22 + shake; rgy = y - 78;
        lgx = x - 22; lgy = y - 66;
      } else if (atkId === 'hook') {
        // Schwingt weit seitlich aus -> schwerer Eigenbedarfs-Haken!
        rgx = x + 32 + shake; rgy = y - 66;
        lgx = x - 24; lgy = y - 62;
        // Blitzender Goldschlüssel als visuelles Signal!
        outlinedRect(ctx, rgx + 10, rgy - 8, 5, 10, '#fff060');
      } else if (atkId === 'uppercut') {
        // Beide Fäuste tief zusammen, pulsiert rot-gold -> Nebenkosten-Hammer!
        lgx = x - 24 + shake; lgy = y - 48;
        rgx = x + 10 - shake; rgy = y - 46;
      }
    } else if (o.state === OPP_STATE.STRIKE) {
      // Riesige Faust schießt nach vorne in Richtung Spieler!
      if (atkId === 'jab') {
        rgx = x - 8; rgy = y - 54; rgSize = 24;
      } else if (atkId === 'hook') {
        rgx = x - 16; rgy = y - 58; rgSize = 26;
      } else {
        rgx = x - 10; rgy = y - 72; rgSize = 28;
      }
    } else if (o.state === OPP_STATE.STUNNED) {
      lgx = x - 30; lgy = y - 52;
      rgx = x + 16; rgy = y - 52;
    } else if (o.state === OPP_STATE.WIN) {
      const pump = Math.floor(engine.tickCount / 14) % 2 === 0 ? -8 : 0;
      lgx = x - 26; lgy = y - 94 + pump;
      rgx = x + 12; rgy = y - 94 + pump;
    }

    const gloveCol = (o.state === OPP_STATE.TELEGRAPH && o.telegraphFlash)
      ? (atkId === 'uppercut' ? '#ff4030' : '#fff060')
      : C.gold;

    outlinedRect(ctx, lgx, lgy, lgSize, lgSize, gloveCol);
    rect(ctx, lgx + 2, lgy + 2, 4, 3, C.white);
    outlinedRect(ctx, rgx, rgy, rgSize, rgSize, gloveCol);
    rect(ctx, rgx + 2, rgy + 2, 4, 3, C.white);

    // Deutlicher Telegraph-Glint (Auge / Ausrufezeichen)
    if (o.state === OPP_STATE.TELEGRAPH && o.telegraphFlash) {
      this._drawTelegraphGlint(ctx, hx + 16, hy + 2, engine.tickCount);
    }

    // Taumel-Sterne
    if (o.state === OPP_STATE.STUNNED) {
      this._drawStunStars(ctx, hx, hy - 8, engine.tickCount);
    }
  }

  _drawMietHaiDown(ctx, cx, cy) {
    // Miet-Hai liegt flach auf dem Ringboden
    outlinedRect(ctx, cx - 34, cy - 10, 68, 12, C.coatBrown);
    outlinedRect(ctx, cx - 40, cy - 12, 16, 12, C.skin);
    rect(ctx, cx - 38, cy - 8, 10, 4, C.black); // schiefe Sonnenbrille
    outlinedRect(ctx, cx + 22, cy - 14, 12, 12, C.gold);
  }

  // ---- SPIELER: KARL MARX (RÜCKANSICHT) ----

  _drawPlayer(ctx, engine) {
    const p = engine.player;
    const baseX = 128;
    const baseY = 239;

    // Hinweis design.art (Commit ed55c07): Dodges (±17px), Duck und Punch-Lunge nach oben
    // sind direkt in marx.png eingebrannt -> kein doppeltes Verschieben bei geladenem Sprite!
    let spriteDx = 0;
    let spriteDy = 0;
    if (p.state === PLAYER_STATE.HIT) {
      spriteDx = Math.round(Math.sin(engine.tickCount * 1.1) * 4);
    }

    const frameName = engine.getPlayerFrameName();
    const alpha = (p.state === PLAYER_STATE.EXHAUSTED && Math.floor(engine.tickCount / 8) % 2 === 0) ? 0.72 : 1;

    if (this.assets.drawSprite(ctx, 'marx', frameName, baseX, baseY, { dx: spriteDx, dy: spriteDy, alpha })) {
      return;
    }

    // Fallback-Offsets nur für prozedurale Platzhalter
    let dx = 0;
    let dy = 0;
    if (p.state === PLAYER_STATE.DODGE_LEFT) dx = -28;
    else if (p.state === PLAYER_STATE.DODGE_RIGHT) dx = 28;
    else if (p.state === PLAYER_STATE.DUCK) dy = 14;
    else if (p.state === PLAYER_STATE.HIT) {
      dx = Math.round(Math.sin(engine.tickCount * 1.1) * 5);
      dy = 5;
    } else if (p.state === PLAYER_STATE.PUNCH_ACTIVE) {
      dy = -8;
      dx = p.punchSide === 'left' ? -5 : 5;
    } else if (p.state === PLAYER_STATE.SUPER_ACTIVE) {
      dy = -16;
    }

    // Prozeduraler 1987-NES-Platzhalter für KARL MARX (Rückansicht)
    const bob = (p.state === PLAYER_STATE.IDLE || p.state === PLAYER_STATE.EXHAUSTED)
      ? Math.round(Math.sin(engine.tickCount * 0.2) * 2)
      : 0;
    const x = baseX + dx;
    const y = baseY + dy + bob;

    if (p.state === PLAYER_STATE.KNOCKDOWN) {
      outlinedRect(ctx, x - 26, baseY - 12, 52, 12, C.marxRed);
      outlinedRect(ctx, x - 14, baseY - 18, 28, 12, C.beard);
      outlinedRect(ctx, x - 12, baseY - 22, 24, 7, C.marxRed);
      return;
    }

    const exhausted = p.state === PLAYER_STATE.EXHAUSTED;
    const flashHit = p.hitFlash > 0 && Math.floor(p.hitFlash / 2) % 2 === 0;
    const suitCol = flashHit ? C.white : (exhausted ? C.exhaustPink : C.marxRed);
    const skinCol = flashHit ? C.white : (exhausted ? '#f8b8c8' : C.skin);
    const beardCol = exhausted ? '#ffd8e4' : C.beard;

    ctx.save();
    // Schatten
    rect(ctx, x - 18, baseY - 4, 36, 5, C.matDark);

    // Beine & Schuhe
    outlinedRect(ctx, x - 12, y - 20, 9, 16, skinCol);
    outlinedRect(ctx, x + 3, y - 20, 9, 16, skinCol);
    outlinedRect(ctx, x - 14, y - 6, 11, 6, C.black);
    outlinedRect(ctx, x + 3, y - 6, 11, 6, C.black);

    // Rote Box-Hose mit weißem Bund
    outlinedRect(ctx, x - 15, y - 34, 30, 15, suitCol);
    rect(ctx, x - 15, y - 34, 30, 3, C.white);

    // Roter Ringer-Oberkörper (leicht schmaler als Gegner -> Underdog-Feeling!)
    outlinedRect(ctx, x - 14, y - 54, 28, 20, suitCol);
    rect(ctx, x - 6, y - 52, 12, 16, C.marxRedDark);

    // Ikonischer weißer Rauschebart & wallendes Haar (von hinten seitlich klar erkennbar!)
    outlinedRect(ctx, x - 15, y - 70, 30, 16, beardCol);
    rect(ctx, x - 13, y - 56, 26, 3, C.beardShade);

    // Rote Weihnachtsmütze mit weißem Pelzrand & Bommel!
    outlinedRect(ctx, x - 14, y - 74, 28, 5, C.white);
    outlinedRect(ctx, x - 11, y - 82, 22, 9, C.marxRed);
    outlinedRect(ctx, x + 9, y - 79, 6, 6, C.white); // Bommel seitlich!

    // Boxhandschuhe (rot!) — dynamische Posen
    let lgx = x - 24, lgy = y - 58, lgS = 11;
    let rgx = x + 13, rgy = y - 58, rgS = 11;

    if (p.state === PLAYER_STATE.GUARD) {
      // Deckung eng vors Gesicht gezogen!
      lgx = x - 14; lgy = y - 70;
      rgx = x + 3;  rgy = y - 70;
    } else if (p.state === PLAYER_STATE.PUNCH_WINDUP) {
      if (p.punchSide === 'left') { lgx = x - 26; lgy = y - 46; }
      else { rgx = x + 15; rgy = y - 46; }
    } else if (p.state === PLAYER_STATE.PUNCH_ACTIVE || p.state === PLAYER_STATE.PUNCH_RECOVER) {
      const reachY = p.punchTarget === 'head' ? y - 104 : y - 78;
      if (p.punchSide === 'left') {
        lgx = x - 12; lgy = reachY; lgS = 13;
        // Armlinie
        outlinedRect(ctx, x - 15, reachY + 10, 7, Math.max(4, (y - 54) - reachY), skinCol);
      } else {
        rgx = x - 1; rgy = reachY; rgS = 13;
        outlinedRect(ctx, x + 8, reachY + 10, 7, Math.max(4, (y - 54) - reachY), skinCol);
      }
    } else if (p.state === PLAYER_STATE.SUPER_WINDUP) {
      // Goldene Aufladung!
      lgx = x - 22; lgy = y - 44;
      rgx = x + 12; rgy = y - 44;
      outlinedRect(ctx, x - 20, y - 86, 40, 3, C.gold);
    } else if (p.state === PLAYER_STATE.SUPER_ACTIVE || p.state === PLAYER_STATE.SUPER_RECOVER) {
      // Mächtiger Solidar-Uppercut!
      rgx = x - 6; rgy = y - 114; rgS = 16;
      outlinedRect(ctx, x - 2, y - 100, 9, 46, C.gold);
    } else if (p.state === PLAYER_STATE.WIN) {
      const up = Math.floor(engine.tickCount / 12) % 2 === 0 ? -8 : 0;
      lgx = x - 24; lgy = y - 84 + up;
      rgx = x + 13; rgy = y - 84 + up;
    }

    const gloveFill = (p.state === PLAYER_STATE.SUPER_ACTIVE || p.state === PLAYER_STATE.SUPER_WINDUP) ? C.gold : suitCol;
    outlinedRect(ctx, lgx, lgy, lgS, lgS, gloveFill);
    rect(ctx, lgx + 2, lgy + 2, 3, 2, C.white);
    outlinedRect(ctx, rgx, rgy, rgS, rgS, gloveFill);
    rect(ctx, rgx + 2, rgy + 2, 3, 2, C.white);

    ctx.restore();
  }

  // ---- PORTRAITS (für Titel, Intro, Zwischenrunde, Ergebnis) ----

  _drawMarxPortrait(ctx, cx, bottomY, tick) {
    if (this.assets.drawSprite(ctx, 'portraits', 'marx', cx, bottomY - 26, { centerY: true })) return;
    const y = bottomY - 12;
    const bob = Math.floor(tick / 20) % 2;
    // Schultern
    outlinedRect(ctx, cx - 18, y - 14, 36, 14, C.marxRed);
    // Gesicht & voller weißer Rauschebart
    outlinedRect(ctx, cx - 12, y - 36 + bob, 24, 22, C.skin);
    outlinedRect(ctx, cx - 15, y - 24 + bob, 30, 14, C.beard);
    outlinedRect(ctx, cx - 10, y - 18 + bob, 20, 10, C.beard);
    // Augen & Lächeln
    rect(ctx, cx - 7, y - 30 + bob, 3, 3, C.black);
    rect(ctx, cx + 4, y - 30 + bob, 3, 3, C.black);
    rect(ctx, cx - 4, y - 22 + bob, 8, 2, '#9a2028');
    // Weihnachtsmütze
    outlinedRect(ctx, cx - 15, y - 40 + bob, 30, 5, C.white);
    outlinedRect(ctx, cx - 12, y - 49 + bob, 24, 9, C.marxRed);
    outlinedRect(ctx, cx + 10, y - 46 + bob, 6, 6, C.white);
    // Rote Handschuhe links/rechts
    outlinedRect(ctx, cx - 24, y - 20, 10, 10, C.marxRed);
    outlinedRect(ctx, cx + 14, y - 20, 10, 10, C.marxRed);
  }

  _drawOpponentPortrait(ctx, portraitKey, cx, bottomY, tick) {
    if (this.assets.drawSprite(ctx, 'portraits', portraitKey || 'miet_hai', cx, bottomY - 26, { centerY: true })) return;
    this._drawMietHaiPortrait(ctx, cx, bottomY, tick);
  }

  _drawMietHaiPortrait(ctx, cx, bottomY, tick) {
    if (this.assets.drawSprite(ctx, 'portraits', 'miet_hai', cx, bottomY - 26, { centerY: true })) return;
    const y = bottomY - 12;
    const bob = Math.floor(tick / 22) % 2;
    // Pelzmantel-Schultern
    outlinedRect(ctx, cx - 20, y - 14, 40, 14, C.coatBrown);
    outlinedRect(ctx, cx - 16, y - 18, 32, 5, C.coatFur);
    // Kopf
    outlinedRect(ctx, cx - 12, y - 38 + bob, 24, 22, C.skin);
    outlinedRect(ctx, cx - 13, y - 43 + bob, 26, 6, C.hairDark);
    // Sonnenbrille
    outlinedRect(ctx, cx - 10, y - 32 + bob, 8, 5, C.black, C.black);
    outlinedRect(ctx, cx + 2, y - 32 + bob, 8, 5, C.black, C.black);
    rect(ctx, cx - 8, y - 31 + bob, 2, 1, '#90d8ff');
    rect(ctx, cx + 4, y - 31 + bob, 2, 1, '#90d8ff');
    // Haifisch-Grinsen
    outlinedRect(ctx, cx - 7, y - 22 + bob, 14, 4, C.white, C.black);
    // Goldener Schlüssel
    outlinedRect(ctx, cx + 16, y - 34 + bob, 6, 16, C.gold);
    outlinedRect(ctx, cx + 14, y - 39 + bob, 10, 6, C.gold);
  }

  // ---- EFFEKTE ----

  _drawTelegraphGlint(ctx, x, y, tick) {
    const r = 4 + (Math.floor(tick / 2) % 2) * 3;
    ctx.fillStyle = '#fff860';
    ctx.fillRect(x - r, y, r * 2 + 1, 2);
    ctx.fillRect(x, y - r, 2, r * 2 + 1);
    ctx.fillStyle = C.white;
    ctx.fillRect(x - 1, y - 1, 4, 4);
  }

  _drawStunStars(ctx, cx, cy, tick) {
    for (let i = 0; i < 3; i++) {
      const a = tick * 0.18 + (i * Math.PI * 2) / 3;
      const sx = Math.round(cx + Math.cos(a) * 16);
      const sy = Math.round(cy + Math.sin(a) * 4);
      rect(ctx, sx - 2, sy, 5, 1, C.gold);
      rect(ctx, sx, sy - 2, 1, 5, C.gold);
      rect(ctx, sx, sy, 1, 1, C.white);
    }
  }

  _drawParticles(ctx, engine) {
    for (const p of engine.particles) {
      // Banner-Streifen y=40..51 (UNTERSCHLEISSHEIM) immer frei halten
      if (p.y < 54) continue;
      if (p.star) {
        rect(ctx, p.x - 2, p.y, 5, 1, p.color);
        rect(ctx, p.x, p.y - 2, 1, 5, p.color);
      } else {
        rect(ctx, p.x, p.y, p.size, p.size, p.color);
      }
    }
  }

  _drawSnow(ctx, engine) {
    ctx.fillStyle = '#d8ecff';
    for (const f of engine.snowflakes) {
      ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
    }
  }

  _drawFairyLightBorder(ctx, tick) {
    const cols = ['#ff3838', '#ffe040', '#40e860', '#48b8ff'];
    const shift = Math.floor(tick / 18);
    for (let x = 6; x < LOGICAL_W; x += 14) {
      const c = cols[(Math.floor(x / 14) + shift) % cols.length];
      rect(ctx, x, 4, 4, 4, c);
      rect(ctx, x, LOGICAL_H - 8, 4, 4, c);
    }
  }
}
