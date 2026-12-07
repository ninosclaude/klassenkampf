// Verzögerungsfreier Unified Input Manager:
// 1. 8BitDo NES Bluetooth-Controller (verbindliches NES-Original-Mapping unter iPadOS Safari)
// 2. iPad Touch-Buttons (Pointer Events, Multi-Touch, null 300ms-Delay)
// 3. Tastatur (Desktop-Test)
// Wird exakt einmal pro 60-Hz-Logik-Tick gesampelt.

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
];

const DOUBLE_TAP_WINDOW_TICKS = 18; // 300ms bei 60 Hz für Doppelt-Runter = Ducken

export class InputManager {
  constructor(onUserGesture) {
    this.onUserGesture = onUserGesture;

    this._keysDown = new Set();
    this._touchPointers = new Map();
    this._touchQueued = new Set();
    this._prevHeld = this._emptyMap();

    // Gamepad-Status (inkl. 8BitDo-Erkennung beim ersten Knopfdruck unter Safari)
    this.gamepadConnected = false;
    this.gamepadName = '';
    this.swapAB = this._loadSwapAB();
    this._gpPrevDown = false;
    this._gpDownReleaseAge = 999;
    this._gpDuckLatch = 0;

    // Ausgabe pro 60-Hz-Tick
    this.held = this._emptyMap();
    this.justPressed = this._emptyMap();
    this.anyConfirm = false;
    this.anyActionTap = false;

    this._bindKeyboard();
    this._bindGamepadEvents();
  }

  _emptyMap() {
    const m = {};
    for (const a of ACTIONS) m[a] = false;
    return m;
  }

  _bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat) {
        this.onUserGesture?.();
      }
      this._keysDown.add(e.code);
    }, { passive: false });

    window.addEventListener('keyup', (e) => {
      this._keysDown.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this._keysDown.clear();
      this._touchPointers.clear();
    });
  }

  _bindGamepadEvents() {
    window.addEventListener('gamepadconnected', (e) => {
      this.gamepadConnected = true;
      this.gamepadName = e.gamepad?.id || '8BitDo / Gamepad';
      this._notifyGamepadChange?.();
    });
    window.addEventListener('gamepaddisconnected', () => {
      const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : [];
      this.gamepadConnected = pads.length > 0;
      this.gamepadName = pads[0]?.id || '';
      this._notifyGamepadChange?.();
    });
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
    this._touchQueued.add('confirm');
  }

  _readGamepad() {
    const state = this._emptyMap();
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
      if (this.gamepadConnected) {
        this.gamepadConnected = false;
        this.gamepadName = '';
        this._notifyGamepadChange?.();
      }
      this._gpPrevDown = false;
      this._gpDownReleaseAge = 999;
      this._gpDuckLatch = 0;
      return state;
    }

    if (!this.gamepadConnected) {
      this.gamepadConnected = true;
      this.gamepadName = pad.id || '8BitDo / Gamepad';
      this._notifyGamepadChange?.();
    }

    const btn = (i) => Boolean(pad.buttons[i] && (pad.buttons[i].pressed || pad.buttons[i].value > 0.5));
    const ax0 = pad.axes[0] || 0;
    const ax1 = pad.axes[1] || 0;
    const DEAD = 0.45;

    // D-Pad: deckt sowohl Standard buttons[12..15] als auch axes[0]/axes[1] ab (8BitDo Pairing-Modi!)
    const left = btn(14) || ax0 < -DEAD;
    const right = btn(15) || ax0 > DEAD;
    const up = btn(12) || ax1 < -DEAD;
    const down = btn(13) || ax1 > DEAD;

    if (left) state.dodgeLeft = true;
    if (right) state.dodgeRight = true;

    // NES-Original-Mapping für Runter:
    // Runter = Blocken (Deckung), Doppelt-Runter (innerhalb 18 Ticks) = Ducken!
    if (this._gpDuckLatch > 0) this._gpDuckLatch--;
    if (down && !this._gpPrevDown) {
      if (this._gpDownReleaseAge <= DOUBLE_TAP_WINDOW_TICKS) {
        this._gpDuckLatch = 4; // Löst Ducken aus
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
    // Bonus für 4-Schulter-Controller (SN30/Pro/Xbox): L1/R1 ebenfalls Deckung
    if (btn(4) || btn(5)) {
      state.guard = true;
    }

    // Verbindliches NES-Original-Schlag-Mapping:
    // B (buttons[0], Fallback X=buttons[2]) = Linker Schlag
    // A (buttons[1]) = Rechter Schlag
    // Optional per Pausenmenü-Schalter "A/B TAUSCHEN" invertierbar (für unterschiedliche 8BitDo-Modi)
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

    // Start (buttons[9]) = ★ Star-Punch im Kampf (und Start/Bestätigen im Menü)
    // Y (buttons[3]) ebenfalls optional Star-Punch für 4-Button-Pads
    if (btn(9) || btn(3)) {
      state.superPunch = true;
    }
    if (btn(9) || btn(0) || btn(1)) {
      state.confirm = true;
    }

    // Select (buttons[8]) = Zwischenrunden-Recovery / Menü-Pause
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
    if (k.has('ArrowLeft') || k.has('KeyA')) state.dodgeLeft = true;
    if (k.has('ArrowRight') || k.has('KeyD')) state.dodgeRight = true;
    if (k.has('ArrowDown') || k.has('KeyS')) state.duck = true;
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

  _readTouch() {
    const state = this._emptyMap();
    for (const action of this._touchPointers.values()) {
      if (action in state) state[action] = true;
    }
    for (const action of this._touchQueued) {
      if (action in state) state[action] = true;
    }
    this._touchQueued.clear();
    return state;
  }

  poll() {
    const kb = this._readKeyboard();
    const gp = this._readGamepad();
    const tc = this._readTouch();

    for (const a of ACTIONS) {
      const now = kb[a] || gp[a] || tc[a];
      this.justPressed[a] = now && !this._prevHeld[a];
      this.held[a] = now;
      this._prevHeld[a] = now;
    }

    this.anyActionTap =
      this.justPressed.headLeft ||
      this.justPressed.headRight ||
      this.justPressed.bodyLeft ||
      this.justPressed.bodyRight ||
      this.justPressed.dodgeLeft ||
      this.justPressed.dodgeRight ||
      this.justPressed.duck ||
      this.justPressed.superPunch;

    this.anyConfirm =
      this.justPressed.confirm ||
      this.justPressed.headLeft ||
      this.justPressed.headRight ||
      this.justPressed.bodyLeft ||
      this.justPressed.bodyRight ||
      this.justPressed.superPunch;
  }
}
