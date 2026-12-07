// Verzögerungsfreier Unified Input Manager: Touch (iPad), Web Gamepad API & Tastatur.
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
  'confirm',
];

export class InputManager {
  constructor(onUserGesture) {
    this.onUserGesture = onUserGesture;

    // Aktuelle rohe Quellen
    this._keysDown = new Set();
    this._touchPointers = new Map(); // pointerId -> action
    this._touchQueued = new Set(); // Einmalige Klick-/Tap-Trigger (z. B. Canvas-Tap)
    this._prevHeld = this._emptyMap();

    // Gamepad-Status
    this.gamepadConnected = false;
    this.gamepadName = '';
    this._gpDownHoldFrames = 0;

    // Ausgabe pro Tick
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
      this.gamepadName = e.gamepad?.id || 'Gamepad';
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

  // Bindet alle Touch-Buttons mit data-action="..." verzögerungsfrei per Pointer Events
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
      this._gpDownHoldFrames = 0;
      return state;
    }

    if (!this.gamepadConnected) {
      this.gamepadConnected = true;
      this.gamepadName = pad.id || 'Gamepad';
      this._notifyGamepadChange?.();
    }

    const btn = (i) => Boolean(pad.buttons[i] && pad.buttons[i].pressed);
    const ax0 = pad.axes[0] || 0;
    const ax1 = pad.axes[1] || 0;
    const DEAD = 0.45;

    const left = btn(14) || ax0 < -DEAD;
    const right = btn(15) || ax0 > DEAD;
    const up = btn(12) || ax1 < -DEAD;
    const down = btn(13) || ax1 > DEAD;

    if (left) state.dodgeLeft = true;
    if (right) state.dodgeRight = true;

    // Steuerkreuz Unten: kurzes Drücken = Ducken, Halten (>10 Frames) = Deckung; zusätzlich L1/R1 sofort Deckung!
    if (down) {
      this._gpDownHoldFrames++;
      if (this._gpDownHoldFrames <= 10) {
        state.duck = true;
      } else {
        state.guard = true;
      }
    } else {
      this._gpDownHoldFrames = 0;
    }
    if (btn(4) || btn(5) || btn(6) || btn(7)) {
      state.guard = true;
    }

    // Schläge: NES-Mapping — A(0)/X(2) = Linker Schlag, B(1) = Rechter Schlag; Oben+Schlag = Kopf, neutral = Körper!
    const punchLeft = btn(0) || btn(2);
    const punchRight = btn(1);
    if (punchLeft) {
      if (up) state.headLeft = true;
      else state.bodyLeft = true;
    }
    if (punchRight) {
      if (up) state.headRight = true;
      else state.bodyRight = true;
    }

    // Y(3) oder Select(8) = ★ Super-Schlag
    if (btn(3) || btn(8)) {
      state.superPunch = true;
    }

    // Start(9) = Pause / Bestätigen
    if (btn(9)) {
      state.pause = true;
      state.confirm = true;
    }
    if (btn(0) || btn(1)) {
      state.confirm = true;
    }

    // Jede Gamepad-Eingabe entsperrt Audio
    if (Object.values(state).some(Boolean)) {
      this.onUserGesture?.();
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

    // Direkte Kopf-Tasten (U/I oder Q/E)
    if (k.has('KeyU') || k.has('KeyQ')) state.headLeft = true;
    if (k.has('KeyI') || k.has('KeyE')) state.headRight = true;

    // Klassisches NES-Mapping (J/Z = links, K/X = rechts; mit Oben/W = Kopf, sonst Körper)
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

  // Einmal pro 60-Hz-Tick aufrufen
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
