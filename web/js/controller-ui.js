// Virtueller 1987-NES-Controller für Touch/Web (split linke/rechte Hälfte im Dock)
// - Rendert design.art controller.png + controller.json ganzzahlig scharf (imageSmoothingEnabled = false)
// - Exaktes 8BitDo-Mapping über InputManager (Multitouch, Daumen-Gleiten auf D-Pad, Edge-Queue, swapAB)
// - Zeichnet bei ausgeblendeten Wings (echtes Gamepad verbunden) dieselben TON-/PAUSE-Pixel-Icons in der Ecke.

function rectContains(r, x, y) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function getDpadCenter(hits) {
  const rects = [hits.up, hits.down, hits.left, hits.right].filter(Boolean);
  if (!rects.length) return { cx: 19, cy: 58 };
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const r of rects) {
    if (r.x < minX) minX = r.x;
    if (r.y < minY) minY = r.y;
    if (r.x + r.w > maxX) maxX = r.x + r.w;
    if (r.y + r.h > maxY) maxY = r.y + r.h;
  }
  return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, minX, minY, maxX, maxY };
}

// Sauberer Fallback, falls controller.json noch nicht geladen ist
const FALLBACK_WINGS = {
  left: {
    w: 38,
    h: 132,
    base: 'wing_left',
    parts: [
      { id: 'ton', frame: 'ton', pressed: 'ton_down', x: 7, y: 6, hit: { x: 2, y: 2, w: 34, h: 18 } },
      {
        id: 'dpad',
        frame: 'dpad',
        x: 5,
        y: 38,
        hits: {
          up: { x: 11, y: 34, w: 16, h: 16 },
          down: { x: 11, y: 62, w: 16, h: 16 },
          left: { x: 1, y: 48, w: 16, h: 16 },
          right: { x: 21, y: 48, w: 16, h: 16 },
        },
      },
      { id: 'select', frame: 'select', pressed: 'select_down', x: 7, y: 102, hit: { x: 3, y: 96, w: 32, h: 24 } },
    ],
  },
  right: {
    w: 38,
    h: 132,
    base: 'wing_right',
    parts: [
      { id: 'pause', frame: 'pause', pressed: 'pause_down', x: 7, y: 6, hit: { x: 2, y: 2, w: 34, h: 18 } },
      { id: 'a', frame: 'a', pressed: 'a_down', x: 19, y: 36, hit: { x: 18, y: 32, w: 19, h: 24 } },
      { id: 'b', frame: 'b', pressed: 'b_down', x: 4, y: 58, hit: { x: 1, y: 54, w: 19, h: 24 } },
      { id: 'start', frame: 'start', pressed: 'start_down', x: 7, y: 102, hit: { x: 3, y: 96, w: 32, h: 24 } },
    ],
  },
};

export class VirtualNesController {
  constructor({
    leftCanvas,
    rightCanvas,
    miniTonCanvas,
    miniPauseCanvas,
    dockFsCanvas,
    miniFsCanvas,
    assets,
    input,
    onToggleMute,
    onTogglePause,
  }) {
    this.leftCanvas = leftCanvas;
    this.rightCanvas = rightCanvas;
    this.miniTonCanvas = miniTonCanvas;
    this.miniPauseCanvas = miniPauseCanvas;
    this.dockFsCanvas = dockFsCanvas;
    this.miniFsCanvas = miniFsCanvas;
    this.assets = assets;
    this.input = input;
    this.onToggleMute = onToggleMute;
    this.onTogglePause = onTogglePause;

    this._activePointers = new Map(); // pointerId -> { wingSide, partId, part }
    this._uiPressed = { ton: false, pause: false, fs: false };
    this._wingScale = { left: 4, right: 4 };

    this._bindWingCanvas(leftCanvas, 'left');
    this._bindWingCanvas(rightCanvas, 'right');
    this._bindMiniCanvas(miniTonCanvas, 'ton', () => this.onToggleMute?.());
    this._bindMiniCanvas(miniPauseCanvas, 'pause', () => this.onTogglePause?.());
    this._bindFsPressState(dockFsCanvas?.parentElement || dockFsCanvas);
    this._bindFsPressState(miniFsCanvas?.parentElement || miniFsCanvas);
  }

  _bindFsPressState(el) {
    if (!el) return;
    const down = () => { this._uiPressed.fs = true; };
    const up = () => { this._uiPressed.fs = false; };
    el.addEventListener('pointerdown', down, { passive: true });
    el.addEventListener('pointerup', up, { passive: true });
    el.addEventListener('pointercancel', up, { passive: true });
    el.addEventListener('pointerleave', up, { passive: true });
  }

  _getWingSpec(side) {
    return this.assets.controller?.wings?.[side] || FALLBACK_WINGS[side];
  }

  _clientToWing(canvas, wing, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(1, rect.width)) * wing.w;
    const y = ((clientY - rect.top) / Math.max(1, rect.height)) * wing.h;
    return { x, y };
  }

  _getWingZones(wing) {
    const parts = wing.parts || [];
    const byId = Object.fromEntries(parts.map((p) => [p.id, p]));
    const ctrl = this.assets.controller;
    const partBox = (p) => {
      if (!p) return null;
      if (p.hit) return p.hit;
      const f = ctrl?.frames?.[p.frame];
      return { x: p.x || 0, y: p.y || 0, w: f?.w || 16, h: f?.h || 12 };
    };
    const topBtn = byId.ton || byId.pause;
    const botBtn = byId.select || byId.start;
    const topBox = partBox(topBtn);
    const botBox = partBox(botBtn);
    // Großzügige Party-Touch-Zonen (volle Flügelbreite):
    // Oben = TON/PAUSE, Unten = SELECT/START, gesamte Mitte dazwischen = D-Pad-Sektoren bzw. B/A (>= 64 CSS-px!)
    const topCut = topBox ? Math.min(wing.h * 0.24, topBox.y + topBox.h + 4) : 22;
    const botCut = botBox ? Math.max(wing.h * 0.72, botBox.y - 4) : wing.h - 28;
    return { byId, topBtn, botBtn, topCut, botCut };
  }

  _resolveDpadSector(dpadPart, x, y, requireDeadzone = false) {
    const f = this.assets.controller?.frames?.[dpadPart.frame];
    const cx = dpadPart.center?.x ?? (f ? dpadPart.x + f.w / 2 : getDpadCenter(dpadPart.hits || {}).cx);
    const cy = dpadPart.center?.y ?? (f ? dpadPart.y + f.h / 2 : getDpadCenter(dpadPart.hits || {}).cy);
    const dz = dpadPart.deadzone ?? 3;
    const dx = x - cx;
    const dy = y - cy;
    // Beim Gleiten Deadzone aus controller.json respektieren; beim frischen Tap sofort Richtung wählen
    if (requireDeadzone && Math.hypot(dx, dy) < dz) return null;
    if (Math.abs(dx) >= Math.abs(dy)) {
      return dx < 0 ? 'left' : 'right';
    }
    return dy < 0 ? 'up' : 'down';
  }

  _resolveRightFaceButton(wing, x, y) {
    const aPart = wing.parts.find((p) => p.id === 'a');
    const bPart = wing.parts.find((p) => p.id === 'b');
    if (!aPart && !bPart) return null;
    if (aPart && !bPart) return aPart;
    if (bPart && !aPart) return bPart;

    const hitA = rectContains(aPart.hit, x, y);
    const hitB = rectContains(bPart.hit, x, y);
    if (hitA && !hitB) return aPart;
    if (hitB && !hitA) return bPart;

    // Außerhalb/zwischen den gezeichneten Kreisen: nächstgelegene Taste (B oder A) -> riesige >= 64px Zonen!
    const center = (p) => {
      const f = this.assets.controller?.frames?.[p.frame];
      if (f) return { cx: p.x + f.w / 2, cy: p.y + f.h / 2 };
      const h = p.hit || { x: p.x, y: p.y, w: 14, h: 14 };
      return { cx: h.x + h.w / 2, cy: h.y + h.h / 2 };
    };
    const ca = center(aPart);
    const cb = center(bPart);
    const da = Math.hypot(x - ca.cx, y - ca.cy);
    const db = Math.hypot(x - cb.cx, y - cb.cy);
    return da <= db ? aPart : bPart;
  }

  _bindWingCanvas(canvas, side) {
    if (!canvas) return;

    const handleDown = (e) => {
      e.preventDefault();
      const wing = this._getWingSpec(side);
      const { x, y } = this._clientToWing(canvas, wing, e.clientX, e.clientY);
      const pid = e.pointerId ?? 'mouse';
      const { byId, topBtn, botBtn, topCut, botCut } = this._getWingZones(wing);

      // 1. Oberer Bereich (TON / PAUSE) — volle Flügelbreite, komfortable Höhe
      if (topBtn && (rectContains(topBtn.hit, x, y) || y <= topCut)) {
        this._activePointers.set(pid, { wingSide: side, partId: topBtn.id, part: topBtn });
        if (topBtn.id === 'ton') {
          this._uiPressed.ton = true;
          this.onToggleMute?.();
        } else if (topBtn.id === 'pause') {
          this._uiPressed.pause = true;
          this.onTogglePause?.();
        }
        try {
          if (e.pointerId !== undefined && canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
        } catch {}
        return;
      }

      // 2. Unterer Bereich (SELECT / START) — volle Flügelbreite
      if (botBtn && (rectContains(botBtn.hit, x, y) || y >= botCut)) {
        this._activePointers.set(pid, { wingSide: side, partId: botBtn.id, part: botBtn });
        this.input.setVirtualPadButton(botBtn.id, true);
        try {
          if (e.pointerId !== undefined && canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
        } catch {}
        return;
      }

      // 3. Gesamter mittlerer Flügelbereich (inkl. controller.json dpad.area): links = D-Pad-Sektorenzone, rechts = großzügige B/A-Zonen (>= 64px)
      if (side === 'left' && byId.dpad && (!byId.dpad.area || rectContains(byId.dpad.area, x, y) || (y > topCut && y < botCut))) {
        const dir = this._resolveDpadSector(byId.dpad, x, y, false);
        if (dir) {
          this._activePointers.set(pid, { wingSide: side, partId: 'dpad', part: byId.dpad });
          this.input.setVirtualDpadDirection(dir);
          try {
            if (e.pointerId !== undefined && canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
          } catch {}
        }
        return;
      }

      if (side === 'right') {
        const picked = this._resolveRightFaceButton(wing, x, y);
        if (picked) {
          this._activePointers.set(pid, { wingSide: side, partId: picked.id, part: picked });
          this.input.setVirtualPadButton(picked.id, true);
          try {
            if (e.pointerId !== undefined && canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
          } catch {}
        }
      }
    };

    const handleMove = (e) => {
      const pid = e.pointerId ?? 'mouse';
      const active = this._activePointers.get(pid);
      if (!active || active.wingSide !== side) return;
      e.preventDefault();
      if (active.partId === 'dpad') {
        const wing = this._getWingSpec(side);
        const { x, y } = this._clientToWing(canvas, wing, e.clientX, e.clientY);
        const dir = this._resolveDpadSector(active.part, x, y, true);
        this.input.setVirtualDpadDirection(dir);
      }
    };

    const handleUp = (e) => {
      const pid = e.pointerId ?? 'mouse';
      const active = this._activePointers.get(pid);
      if (!active || active.wingSide !== side) return;
      e.preventDefault();
      this._activePointers.delete(pid);

      // Nur loslassen, wenn kein zweiter Finger dieselbe Taste hält
      const stillHeld = Array.from(this._activePointers.values()).some((a) => a.partId === active.partId);
      if (stillHeld) return;

      if (active.partId === 'dpad') {
        this.input.setVirtualDpadDirection(null);
      } else if (active.partId === 'ton') {
        this._uiPressed.ton = false;
      } else if (active.partId === 'pause') {
        this._uiPressed.pause = false;
      } else {
        this.input.setVirtualPadButton(active.partId, false);
      }
    };

    canvas.addEventListener('pointerdown', handleDown, { passive: false });
    canvas.addEventListener('pointermove', handleMove, { passive: false });
    canvas.addEventListener('pointerup', handleUp, { passive: false });
    canvas.addEventListener('pointercancel', handleUp, { passive: false });
    canvas.addEventListener('lostpointercapture', handleUp, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  _bindMiniCanvas(canvas, kind, onTap) {
    if (!canvas) return;
    const down = (e) => {
      e.preventDefault();
      this._uiPressed[kind] = true;
      onTap();
    };
    const up = (e) => {
      e.preventDefault();
      this._uiPressed[kind] = false;
    };
    canvas.addEventListener('pointerdown', down, { passive: false });
    canvas.addEventListener('pointerup', up, { passive: false });
    canvas.addEventListener('pointercancel', up, { passive: false });
    canvas.addEventListener('lostpointercapture', up, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  clearActivePointers() {
    this._activePointers.clear();
    this._uiPressed.ton = false;
    this._uiPressed.pause = false;
    this._uiPressed.fs = false;
  }

  resize() {
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    for (const [side, canvas] of [['left', this.leftCanvas], ['right', this.rightCanvas]]) {
      if (!canvas) continue;
      const parent = canvas.parentElement;
      if (!parent) continue;
      const rect = parent.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      const wing = this._getWingSpec(side);
      // Ganzzahlige Pixel-Skalierung (4x = 152 CSS-px auf iPad Pro 13")
      const intScale = Math.floor(Math.min(rect.width / wing.w, rect.height / wing.h));
      const scale = Math.max(1, intScale);
      this._wingScale[side] = scale;
      const cssW = wing.w * scale;
      const cssH = wing.h * scale;
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
    }

    // Mini-Corner-Buttons (für Gamepad-Auto-Hide-Modus) & Fullscreen-Buttons (4x = 88x44 CSS-px >= 44px Touch-Ziel!)
    this._resizeMiniCanvas(this.miniTonCanvas, 'ton', dpr, 4);
    this._resizeMiniCanvas(this.miniPauseCanvas, 'pause', dpr, 4);
    this._resizeMiniCanvas(this.dockFsCanvas, 'fs_enter', dpr, 4);
    this._resizeMiniCanvas(this.miniFsCanvas, 'fs_enter', dpr, 4);
  }

  _resizeMiniCanvas(canvas, frameKey, dpr, scale = 4) {
    if (!canvas) return;
    const f = this.assets.controller?.frames?.[frameKey] || { w: 22, h: 11 };
    const cssW = f.w * scale;
    const cssH = f.h * scale;
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
  }

  render({ muted, hasStar, isFullscreen = false, tickCount }) {
    const padState = this.input.getVirtualPadState();
    this._renderWing(this.leftCanvas, 'left', padState, { muted, hasStar, tickCount });
    this._renderWing(this.rightCanvas, 'right', padState, { muted, hasStar, tickCount });
    this._renderMiniButton(this.miniTonCanvas, 'ton', muted, this._uiPressed.ton);
    this._renderMiniButton(this.miniPauseCanvas, 'pause', false, this._uiPressed.pause);
    this._renderMiniButton(this.dockFsCanvas, 'fs', isFullscreen, this._uiPressed.fs);
    this._renderMiniButton(this.miniFsCanvas, 'fs', isFullscreen, this._uiPressed.fs);
  }

  _drawFrame(ctx, ctrl, frameName, x, y) {
    const f = ctrl?.frames?.[frameName];
    if (!ctrl || !f) return false;
    ctx.drawImage(ctrl.image, f.x, f.y, f.w, f.h, x, y, f.w, f.h);
    return true;
  }

  _renderWing(canvas, side, padState, { muted, hasStar, tickCount }) {
    if (!canvas || canvas.width === 0 || canvas.height === 0) return;
    const ctx = canvas.getContext('2d');
    const wing = this._getWingSpec(side);
    const scaleX = canvas.width / wing.w;
    const scaleY = canvas.height / wing.h;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    ctx.imageSmoothingEnabled = false;

    const ctrl = this.assets.controller;
    if (!ctrl) {
      this._renderFallbackWing(ctx, side, wing, padState, { muted, hasStar, tickCount });
      return;
    }

    this._drawFrame(ctx, ctrl, wing.base, 0, 0);

    for (const part of wing.parts) {
      let frameName = part.frame;

      if (part.id === 'dpad') {
        const pMap = typeof part.pressed === 'object' ? part.pressed : null;
        if (padState.up) frameName = pMap?.up || 'dpad_up';
        else if (padState.down) frameName = pMap?.down || 'dpad_down';
        else if (padState.left) frameName = pMap?.left || 'dpad_left';
        else if (padState.right) frameName = pMap?.right || 'dpad_right';
      } else if (part.id === 'ton') {
        if (muted) {
          frameName = this._uiPressed.ton ? 'ton_off_down' : 'ton_off';
        } else {
          frameName = this._uiPressed.ton ? (part.pressed || 'ton_down') : part.frame;
        }
      } else if (part.id === 'pause') {
        frameName = this._uiPressed.pause ? (part.pressed || 'pause_down') : part.frame;
      } else if (part.id === 'start') {
        if (padState.start) {
          frameName = (hasStar && ctrl.frames.start_star_down)
            ? 'start_star_down'
            : (part.pressed || 'start_down');
        } else if (hasStar && ctrl.frames.start_star && Math.floor(tickCount / 16) % 2 === 0) {
          frameName = 'start_star';
        }
      } else if (padState[part.id]) {
        frameName = part.pressed || `${part.frame}_down`;
      }

      if (!this._drawFrame(ctx, ctrl, frameName, part.x, part.y)) {
        this._drawFrame(ctx, ctrl, part.frame, part.x, part.y);
      }

      // Gold-Pulsrahmen um START wenn Marx >= 1 Stern hat (falls kein separates start_star-Frame existiert)
      if (part.id === 'start' && hasStar && !ctrl.frames.start_star && !padState.start) {
        const f = ctrl.frames[part.frame];
        if (f && Math.floor(tickCount / 14) % 2 === 0) {
          ctx.fillStyle = '#f8d030';
          ctx.fillRect(part.x - 1, part.y - 1, f.w + 2, 1);
          ctx.fillRect(part.x - 1, part.y + f.h, f.w + 2, 1);
          ctx.fillRect(part.x - 1, part.y, 1, f.h);
          ctx.fillRect(part.x + f.w, part.y, 1, f.h);
        }
      }
    }
  }

  _renderMiniButton(canvas, kind, toggled, pressed) {
    if (!canvas || canvas.width === 0 || canvas.height === 0) return;
    const ctrl = this.assets.controller;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;

    let frameName = kind;
    if (kind === 'ton') {
      frameName = toggled ? (pressed ? 'ton_off_down' : 'ton_off') : (pressed ? 'ton_down' : 'ton');
    } else if (kind === 'pause') {
      frameName = pressed ? 'pause_down' : 'pause';
    } else if (kind === 'fs') {
      frameName = toggled ? (pressed ? 'fs_exit_down' : 'fs_exit') : (pressed ? 'fs_enter_down' : 'fs_enter');
    }

    const fallbackKey = kind === 'fs' ? (toggled ? 'fs_exit' : 'fs_enter') : kind;
    const f = ctrl?.frames?.[frameName] || ctrl?.frames?.[fallbackKey];
    if (ctrl && f) {
      ctx.drawImage(ctrl.image, f.x, f.y, f.w, f.h, 0, 0, canvas.width, canvas.height);
      return;
    }

    // Fallback-Pixel-Button
    ctx.fillStyle = pressed ? '#303848' : '#20242c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#d8dce4';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, canvas.width - 3, canvas.height - 3);
    ctx.fillStyle = (kind === 'ton' && toggled) ? '#ff6068' : '#f8f8f8';
    ctx.font = `bold ${Math.round(canvas.height * 0.45)}px ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = kind === 'ton' ? (toggled ? 'AUS' : 'TON') : (kind === 'fs' ? (toggled ? '><' : '<>') : 'II');
    ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 1);
  }

  _renderFallbackWing(ctx, side, wing, padState, { muted, hasStar }) {
    // Schlichtes NES-Gehäuse als Platzhalter bis controller.png geladen ist
    ctx.fillStyle = '#c8ccd4';
    ctx.fillRect(0, 0, wing.w, wing.h);
    ctx.fillStyle = '#2c303a';
    ctx.fillRect(3, 3, wing.w - 6, wing.h - 6);
    if (side === 'left') {
      ctx.fillStyle = '#181a20';
      ctx.fillRect(14, 42, 10, 28);
      ctx.fillRect(5, 51, 28, 10);
      ctx.fillStyle = '#505868';
      ctx.fillRect(8, 104, 22, 8);
      ctx.fillStyle = muted ? '#a02028' : '#304058';
      ctx.fillRect(8, 8, 22, 10);
    } else {
      ctx.fillStyle = padState.a ? '#ff5050' : '#d81e28';
      ctx.fillRect(20, 38, 12, 12);
      ctx.fillStyle = padState.b ? '#ff5050' : '#d81e28';
      ctx.fillRect(6, 58, 12, 12);
      ctx.fillStyle = hasStar ? '#f8d030' : '#505868';
      ctx.fillRect(8, 104, 22, 8);
      ctx.fillStyle = '#304058';
      ctx.fillRect(8, 8, 22, 10);
    }
  }
}
