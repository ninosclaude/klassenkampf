// Verzögerungsfreier Unified Input Manager:
// - Edge-Queues für Touch (pointerdown) & Tastatur (keydown): kurze Taps (< 1 Tick) gehen NIE verloren!
// - 8BitDo NES Bluetooth-Controller (verbindliches NES-Original-Mapping + A/B-Tausch im Pausenmenü)
// - Canvas-Taps & jeder Gamepad-Knopf zählen beim Aufstehen nach Knockdown.

const ACTIONS = [
  'dodgeLeft',
  'dodgeRight',
  'duck',
  'guard',
  'headLeft',
  'headRight',
  'bodyLeft',
  'bodyRight',
  'superPunch',
  'pause',
  'select',
  'confirm',
  // Arcade-Menü & Initialen-Eingabe (identisch für Gamepad, Touch-NES & Tastatur)
  'menuUp',
  'menuDown',
  'menuLeft',
  'menuRight',
  'menuConfirm',
  'menuBack',
];

const DOUBLE_TAP_WINDOW_TICKS = 18; // 300ms bei 60 Hz für Doppelt-Runter = Ducken

export class InputManager {
  constructor(onUserGesture) {
    this.onUserGesture = onUserGesture;

    this._keysDown = new Set();
    this._touchPointers = new Map(); // pointerId -> action (Legacy/Test Halte-Zustand)
    this._touchJustPressed = new Set(); // Flanken-Queue für kurze Touch-Taps (< 1 Tick)
    this._keyJustPressed = new Set();   // Flanken-Queue für kurze Tasten-Taps (< 1 Tick)
    this._typedCharQueue = [];          // Direkte Tastatur-Zeichen für Arcade-Initialen
    this._prevHeld = this._emptyMap();

    // Virtueller NES-Controller (exaktes 8BitDo-Mapping, Multitouch & Daumen-Gleiten)
    this._vpadHeld = {
      up: false,
      down: false,
      left: false,
      right: false,
      b: false,
      a: false,
      start: false,
      select: false,
    };
    this._vpadDownPressTs = -9999;
    this._vpadDownReleaseTs = -9999;
    this._vpadDuckLatch = 0;

    // Gamepad-Status
    this.gamepadConnected = false;
    this.gamepadName = '';
    this._simulatedGamepad = false;
    this.swapAB = this._loadSwapAB();
    this._gpPrevDown = false;
    this._gpDownReleaseAge = 999;
    this._gpDuckLatch = 0;
    this._gpPrevRawButtons = new Array(16).fill(false);

    // Ausgabe pro 60-Hz-Tick
    this.held = this._emptyMap();
    this.justPressed = this._emptyMap();
    this.typedChars = [];
    this.anyConfirm = false;
    this.anyActionTap = false;
    this.anyGamepadPress = false;

    this._bindKeyboard();
    this._bindGamepadEvents();
  }

  _emptyMap() {
    const m = {};
    for (const a of ACTIONS) m[a] = false;
    return m;
  }

  _keyCodeToActions(code) {
    const up = this._keysDown.has('ArrowUp') || this._keysDown.has('KeyW');
    const out = [];
    if (code === 'ArrowUp' || code === 'KeyW') out.push('menuUp');
    if (code === 'ArrowDown' || code === 'KeyS') { out.push('duck'); out.push('menuDown'); }
    if (code === 'ArrowLeft' || code === 'KeyA') { out.push('dodgeLeft'); out.push('menuLeft'); }
    if (code === 'ArrowRight' || code === 'KeyD') { out.push('dodgeRight'); out.push('menuRight'); }
    if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') out.push('guard');
    if (code === 'KeyU' || code === 'KeyQ') out.push('headLeft');
    if (code === 'KeyI' || code === 'KeyE') out.push('headRight');
    if (code === 'KeyJ' || code === 'KeyZ') out.push(up ? 'headLeft' : 'bodyLeft');
    if (code === 'KeyK' || code === 'KeyX') out.push(up ? 'headRight' : 'bodyRight');
    if (code === 'Enter' || code === 'KeyC') { out.push('superPunch'); out.push('confirm'); }
    if (code === 'Enter') out.push('menuConfirm');
    if (code === 'Backspace' || code === 'Escape') out.push('menuBack');
    if (code === 'Space') out.push('confirm');
    if (code === 'Tab' || code === 'KeyR') out.push('select');
    if (code === 'KeyP' || code === 'Escape') out.push('pause');
    return out;
  }

  _bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      this._keysDown.add(e.code);
      if (!e.repeat) {
        this.onUserGesture?.();
        // Flanke sofort in Queue speichern -> überlebt auch keydown+keyup im selben Tick!
        for (const act of this._keyCodeToActions(e.code)) {
          this._keyJustPressed.add(act);
        }
        // Direktes Tippen von Einzelzeichen (A-Z, ÄÖÜ, 0-9, Leerzeichen) für Arcade-Initialen
        if (typeof e.key === 'string' && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          this._typedCharQueue.push(e.key.toUpperCase());
        }
      }
    }, { passive: false });

    window.addEventListener('keyup', (e) => {
      this._keysDown.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this._keysDown.clear();
      this._touchPointers.clear();
      this._touchJustPressed.clear();
      this._keyJustPressed.clear();
      this._typedCharQueue.length = 0;
      this.clearVirtualPad();
    });
  }

  _bindGamepadEvents() {
    window.addEventListener('gamepadconnected', (e) => {
      this.gamepadConnected = true;
      this.gamepadName = e.gamepad?.id || '8BitDo / Gamepad';
      this.clearVirtualPad();
      this._notifyGamepadChange?.();
    });
    window.addEventListener('gamepaddisconnected', () => {
      if (this._simulatedGamepad) return;
      const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : [];
      this.gamepadConnected = pads.length > 0;
      this.gamepadName = pads[0]?.id || '';
      this._notifyGamepadChange?.();
    });
  }

  setSimulatedGamepad(connected, name = '8BitDo NES30 (Simuliert)') {
    this._simulatedGamepad = Boolean(connected);
    this.gamepadConnected = this._simulatedGamepad;
    this.gamepadName = this._simulatedGamepad ? name : '';
    if (this._simulatedGamepad) this.clearVirtualPad();
    this._notifyGamepadChange?.();
  }

  clearVirtualPad() {
    for (const k of Object.keys(this._vpadHeld)) {
      this._vpadHeld[k] = false;
    }
    this._vpadDuckLatch = 0;
  }

  getVirtualPadState() {
    return { ...this._vpadHeld };
  }

  // Setzt eine virtuelle NES-Taste ('up'|'down'|'left'|'right'|'b'|'a'|'start'|'select')
  // und füllt bei pos. Flanke sofort die Sub-Tick Edge-Queue (kein Tap-Verlust < 16,7ms!).
  setVirtualPadButton(btn, pressed) {
    if (!(btn in this._vpadHeld)) return;
    const prev = this._vpadHeld[btn];
    const next = Boolean(pressed);
    this._vpadHeld[btn] = next;

    if (next && !prev) {
      this.onUserGesture?.();
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (btn === 'up') {
        this._touchJustPressed.add('menuUp');
      } else if (btn === 'left') {
        this._touchJustPressed.add('dodgeLeft');
        this._touchJustPressed.add('menuLeft');
      } else if (btn === 'right') {
        this._touchJustPressed.add('dodgeRight');
        this._touchJustPressed.add('menuRight');
      } else if (btn === 'down') {
        this._touchJustPressed.add('menuDown');
        const sinceRelease = now - this._vpadDownReleaseTs;
        const prevTapDur = this._vpadDownReleaseTs - this._vpadDownPressTs;
        if (sinceRelease >= 0 && sinceRelease <= 320 && prevTapDur >= 0 && prevTapDur <= 350) {
          this._vpadDuckLatch = 5;
          this._touchJustPressed.add('duck');
          this._vpadDownPressTs = -9999;
          this._vpadDownReleaseTs = -9999;
        } else {
          this._vpadDownPressTs = now;
          this._touchJustPressed.add('guard');
        }
      } else if (btn === 'b') {
        const isLeft = !this.swapAB;
        const act = this._vpadHeld.up
          ? (isLeft ? 'headLeft' : 'headRight')
          : (isLeft ? 'bodyLeft' : 'bodyRight');
        this._touchJustPressed.add(act);
        this._touchJustPressed.add('confirm');
        this._touchJustPressed.add('menuBack');
      } else if (btn === 'a') {
        const isLeft = this.swapAB;
        const act = this._vpadHeld.up
          ? (isLeft ? 'headLeft' : 'headRight')
          : (isLeft ? 'bodyLeft' : 'bodyRight');
        this._touchJustPressed.add(act);
        this._touchJustPressed.add('confirm');
        this._touchJustPressed.add('menuConfirm');
      } else if (btn === 'start') {
        this._touchJustPressed.add('superPunch');
        this._touchJustPressed.add('confirm');
        this._touchJustPressed.add('menuConfirm');
      } else if (btn === 'select') {
        this._touchJustPressed.add('select');
        this._touchJustPressed.add('pause');
      }
    } else if (!next && prev && btn === 'down') {
      this._vpadDownReleaseTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    }
  }

  // Komfort-Helper fürs Daumen-Gleiten auf dem D-Pad: setzt genau eine Richtung (oder null)
  setVirtualDpadDirection(dir) {
    const dirs = ['up', 'down', 'left', 'right'];
    for (const d of dirs) {
      if (d !== dir && this._vpadHeld[d]) {
        this.setVirtualPadButton(d, false);
      }
    }
    if (dir && dirs.includes(dir) && !this._vpadHeld[dir]) {
      this.setVirtualPadButton(dir, true);
    }
  }

  onGamepadChange(cb) {
    this._notifyGamepadChange = cb;
  }

  _loadSwapAB() {
    try {
      return window.localStorage?.getItem('klassenkampf_swap_ab') === '1';
    } catch {
      return false;
    }
  }

  toggleSwapAB() {
    this.swapAB = !this.swapAB;
    try {
      window.localStorage?.setItem('klassenkampf_swap_ab', this.swapAB ? '1' : '0');
    } catch {}
    return this.swapAB;
  }

  bindTouchButtons(root) {
    const buttons = root.querySelectorAll('[data-action]');
    buttons.forEach((btn) => {
      const action = btn.dataset.action;

      const start = (e) => {
        e.preventDefault();
        this.onUserGesture?.();
        const pid = e.pointerId ?? 'mouse';
        this._touchPointers.set(pid, action);
        // Flanke direkt queuen -> selbst 1-ms-Touch-Taps (< 1 Tick) gehen niemals verloren!
        if (action in this.held) {
          this._touchJustPressed.add(action);
        }
        btn.classList.add('is-pressed');
        try {
          if (e.pointerId !== undefined && btn.setPointerCapture) {
            btn.setPointerCapture(e.pointerId);
          }
        } catch {}
      };

      const end = (e) => {
        e.preventDefault();
        const pid = e.pointerId ?? 'mouse';
        if (this._touchPointers.get(pid) === action) {
          this._touchPointers.delete(pid);
        }
        btn.classList.remove('is-pressed');
      };

      btn.addEventListener('pointerdown', start, { passive: false });
      btn.addEventListener('pointerup', end, { passive: false });
      btn.addEventListener('pointercancel', end, { passive: false });
      btn.addEventListener('lostpointercapture', end, { passive: false });
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    });
  }

  triggerCanvasTap() {
    this.onUserGesture?.();
    this._touchJustPressed.add('confirm');
  }

  triggerAction(action) {
    if (action in this.held) {
      this._touchJustPressed.add(action);
    }
  }

  _readGamepad() {
    const state = this._emptyMap();
    this.anyGamepadPress = false;
    if (!navigator.getGamepads) return state;

    const pads = navigator.getGamepads();
    let pad = null;
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) {
        pad = pads[i];
        break;
      }
    }

    if (!pad) {
      if (this.gamepadConnected && !this._simulatedGamepad) {
        this.gamepadConnected = false;
        this.gamepadName = '';
        this._notifyGamepadChange?.();
      }
      this._gpPrevDown = false;
      this._gpDownReleaseAge = 999;
      this._gpDuckLatch = 0;
      this._gpPrevRawButtons.fill(false);
      return state;
    }

    if (!this.gamepadConnected) {
      this.gamepadConnected = true;
      this.gamepadName = pad.id || '8BitDo / Gamepad';
      this.clearVirtualPad();
      this._notifyGamepadChange?.();
    }

    const btn = (i) => Boolean(pad.buttons[i] && (pad.buttons[i].pressed || pad.buttons[i].value > 0.5));

    // Jeder beliebige Gamepad-Knopfdruck (für Aufsteh-Mashing nach Knockdown!)
    const maxB = Math.min(16, pad.buttons.length);
    for (let i = 0; i < maxB; i++) {
      const pressed = btn(i);
      if (pressed && !this._gpPrevRawButtons[i]) {
        this.anyGamepadPress = true;
      }
      this._gpPrevRawButtons[i] = pressed;
    }

    const ax0 = pad.axes[0] || 0;
    const ax1 = pad.axes[1] || 0;
    const DEAD = 0.45;

    const left = btn(14) || ax0 < -DEAD;
    const right = btn(15) || ax0 > DEAD;
    const up = btn(12) || ax1 < -DEAD;
    const down = btn(13) || ax1 > DEAD;

    if (left) { state.dodgeLeft = true; state.menuLeft = true; }
    if (right) { state.dodgeRight = true; state.menuRight = true; }
    if (up) state.menuUp = true;
    if (down) state.menuDown = true;

    // Runter = Blocken, Doppelt-Runter (<= 18 Ticks) = Ducken
    if (this._gpDuckLatch > 0) this._gpDuckLatch--;
    if (down && !this._gpPrevDown) {
      if (this._gpDownReleaseAge <= DOUBLE_TAP_WINDOW_TICKS) {
        this._gpDuckLatch = 4;
        this._gpDownReleaseAge = 999;
      }
    } else if (!down && this._gpPrevDown) {
      this._gpDownReleaseAge = 0;
    } else if (!down && this._gpDownReleaseAge < 999) {
      this._gpDownReleaseAge++;
    }
    this._gpPrevDown = down;

    if (this._gpDuckLatch > 0) {
      state.duck = true;
    } else if (down) {
      state.guard = true;
    }
    if (btn(4) || btn(5)) {
      state.guard = true;
    }

    const leftBtnIdx = this.swapAB ? 1 : 0;
    const rightBtnIdx = this.swapAB ? 0 : 1;
    const punchLeft = btn(leftBtnIdx) || btn(2);
    const punchRight = btn(rightBtnIdx);
    if (punchLeft) {
      if (up) state.headLeft = true;
      else state.bodyLeft = true;
    }
    if (punchRight) {
      if (up) state.headRight = true;
      else state.bodyRight = true;
    }

    if (btn(9) || btn(3)) {
      state.superPunch = true;
    }
    if (btn(9) || btn(0) || btn(1)) {
      state.confirm = true;
    }
    if (btn(1) || btn(9)) {
      state.menuConfirm = true;
    }
    if (btn(0)) {
      state.menuBack = true;
    }
    if (btn(8)) {
      state.select = true;
      state.pause = true;
    }

    return state;
  }

  _readKeyboard() {
    const k = this._keysDown;
    const state = this._emptyMap();

    const up = k.has('ArrowUp') || k.has('KeyW');
    if (up) state.menuUp = true;
    if (k.has('ArrowLeft') || k.has('KeyA')) { state.dodgeLeft = true; state.menuLeft = true; }
    if (k.has('ArrowRight') || k.has('KeyD')) { state.dodgeRight = true; state.menuRight = true; }
    if (k.has('ArrowDown') || k.has('KeyS')) { state.duck = true; state.menuDown = true; }
    if (k.has('Enter')) state.menuConfirm = true;
    if (k.has('Backspace') || k.has('Escape')) state.menuBack = true;
    if (k.has('Space') || k.has('ShiftLeft') || k.has('ShiftRight')) state.guard = true;

    if (k.has('KeyU') || k.has('KeyQ')) state.headLeft = true;
    if (k.has('KeyI') || k.has('KeyE')) state.headRight = true;

    if (k.has('KeyJ') || k.has('KeyZ')) {
      if (up) state.headLeft = true;
      else state.bodyLeft = true;
    }
    if (k.has('KeyK') || k.has('KeyX')) {
      if (up) state.headRight = true;
      else state.bodyRight = true;
    }

    if (k.has('Enter') || k.has('KeyC')) {
      state.superPunch = true;
      state.confirm = true;
    }
    if (k.has('Space')) {
      state.confirm = true;
    }
    if (k.has('Tab') || k.has('KeyR')) {
      state.select = true;
    }
    if (k.has('KeyP') || k.has('Escape')) {
      state.pause = true;
    }

    return state;
  }

  _readTouchHeld() {
    const state = this._emptyMap();
    for (const action of this._touchPointers.values()) {
      if (action in state) state[action] = true;
    }

    // Virtueller NES-Controller (identisches 8BitDo-Mapping)
    const v = this._vpadHeld;
    if (v.up) state.menuUp = true;
    if (v.down) state.menuDown = true;
    if (v.left) { state.dodgeLeft = true; state.menuLeft = true; }
    if (v.right) { state.dodgeRight = true; state.menuRight = true; }
    if (this._vpadDuckLatch > 0) {
      this._vpadDuckLatch--;
      state.duck = true;
    } else if (v.down) {
      state.guard = true;
    }
    if (v.b) {
      const isLeft = !this.swapAB;
      state[v.up ? (isLeft ? 'headLeft' : 'headRight') : (isLeft ? 'bodyLeft' : 'bodyRight')] = true;
      state.confirm = true;
      state.menuBack = true;
    }
    if (v.a) {
      const isLeft = this.swapAB;
      state[v.up ? (isLeft ? 'headLeft' : 'headRight') : (isLeft ? 'bodyLeft' : 'bodyRight')] = true;
      state.confirm = true;
      state.menuConfirm = true;
    }
    if (v.start) {
      state.superPunch = true;
      state.confirm = true;
      state.menuConfirm = true;
    }
    if (v.select) {
      state.select = true;
      state.pause = true;
    }

    return state;
  }

  poll() {
    const kb = this._readKeyboard();
    const gp = this._readGamepad();
    const tc = this._readTouchHeld();

    for (const a of ACTIONS) {
      const heldNow = kb[a] || gp[a] || tc[a];
      const queuedEdge = this._touchJustPressed.has(a) || this._keyJustPressed.has(a);
      this.justPressed[a] = (heldNow && !this._prevHeld[a]) || queuedEdge;
      this.held[a] = heldNow || queuedEdge;
      this._prevHeld[a] = heldNow;
    }

    this._touchJustPressed.clear();
    this._keyJustPressed.clear();
    this.typedChars = this._typedCharQueue.splice(0);

    // Aufsteh-Taps nach Knockdown: Canvas-Tap (confirm), jeder Touch-/Tasten-Tap & jeder Gamepad-Knopf!
    this.anyActionTap =
      this.justPressed.confirm ||
      this.justPressed.headLeft ||
      this.justPressed.headRight ||
      this.justPressed.bodyLeft ||
      this.justPressed.bodyRight ||
      this.justPressed.dodgeLeft ||
      this.justPressed.dodgeRight ||
      this.justPressed.duck ||
      this.justPressed.guard ||
      this.justPressed.superPunch ||
      this.anyGamepadPress;

    this.anyConfirm =
      this.justPressed.confirm ||
      this.justPressed.headLeft ||
      this.justPressed.headRight ||
      this.justPressed.bodyLeft ||
      this.justPressed.bodyRight ||
      this.justPressed.superPunch;
  }
}
