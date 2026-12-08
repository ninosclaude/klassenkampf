// 4-Kanal NES-APU WebAudio Synthesizer (Pulse 1 + Pulse 2 + Triangle-Bass + Noise-Drums)
// 100 % eigenständig, 100 % offline, null geschützte Fremd-Audio-Dateien.
// - Titelscreen: Gemeinfreies 8-Bit-Weihnachts-Medley ("O Tannenbaum" + "Kling, Glöckchen")
// - Kampf: Eigene schmissige 8-Bit-Box-Hymne mit weihnachtlichem Glocken-Arpeggio
// - Zwischenrunde: Eigener fröhlicher 8-Bit-Pausen-Jingle
// - iPadOS Safari Audio-Unlock mit Silent-Buffer-Priming + isReady()-Status.

export const NOTE_FREQ = {
  F2: 87.31, G2: 98.00, Ab2: 103.83, A2: 110.00, Bb2: 116.54, B2: 123.47,
  C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Ab4: 415.30, Gs4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.00, B5: 987.77, C6: 1046.50,
};

// Titelscreen: Gemeinfreies deutsches Weihnachts-Medley ("O Tannenbaum" + "Kling, Glöckchen")
const TITLE_TRACK = {
  stepMs: 165,
  lead: [
    // O Tannenbaum (C-Dur)
    ['G4', 2], ['C5', 3], ['C5', 1], ['C5', 2], ['D5', 2],
    ['E5', 3], ['E5', 1], ['E5', 3], ['E5', 1],
    ['D5', 2], ['E5', 2], ['F5', 2], ['B4', 2], ['D5', 2], ['C5', 4], [null, 2],
    // Kling, Glöckchen, klingelingeling (gemeinfrei, C-Dur)
    ['G5', 2], ['E5', 2], ['F5', 2], ['D5', 2],
    ['E5', 1], ['E5', 1], ['F5', 1], ['E5', 1], ['D5', 2], ['C5', 2],
    ['D5', 2], ['D5', 2], ['E5', 2], ['F5', 2],
    ['E5', 2], ['G5', 2], ['G5', 4],
    ['G5', 2], ['E5', 2], ['F5', 2], ['D5', 2],
    ['E5', 1], ['E5', 1], ['F5', 1], ['E5', 1], ['D5', 2], ['C5', 4], [null, 2],
  ],
  harmony: [
    ['E4', 2], ['G4', 4], ['G4', 4],
    ['C5', 4], ['G4', 4],
    ['F4', 4], ['G4', 4], ['G4', 2], ['E4', 4], [null, 2],
    ['C5', 4], ['B4', 4], ['C5', 4], ['G4', 4],
    ['B4', 4], ['B4', 4], ['C5', 4], ['E5', 4],
    ['C5', 4], ['B4', 4], ['C5', 4], ['E4', 4], [null, 2],
  ],
  bass: [
    ['C3', 2], ['G3', 2], ['C3', 2], ['G3', 2],
    ['C3', 2], ['E3', 2], ['G3', 2], ['C3', 2],
    ['F3', 2], ['C3', 2], ['G3', 2], ['D3', 2], ['G3', 2], ['C3', 2], ['G2', 2], ['C3', 2],
  ],
  drums: ['H', null, 'S', null, 'H', null, 'S', 'H'],
};

// Kampf-Theme: Eigene energetische 8-Bit-Box-Hymne mit weihnachtlichem Glocken-Arpeggio
const FIGHT_TRACK = {
  stepMs: 118,
  lead: [
    ['E4', 2], ['G4', 2], ['B4', 2], ['E5', 2], ['D5', 2], ['B4', 2], ['A4', 2], ['G4', 2],
    ['A4', 2], ['C5', 2], ['E5', 2], ['D5', 2], ['B4', 4], [null, 2], ['B4', 2],
    ['E5', 2], ['D5', 2], ['C5', 2], ['B4', 2], ['A4', 2], ['B4', 2], ['C5', 2], ['A4', 2],
    ['B4', 2], ['G4', 2], ['Fs4', 2], ['A4', 2], ['E4', 4], [null, 4],
  ],
  // Weihnachtlicher 8-Bit-Glocken-Twist (hohes dezentes Glitzer-Arpeggio)
  harmony: [
    ['E5', 1], [null, 1], ['B5', 1], [null, 1], ['G5', 1], [null, 1], ['B5', 1], [null, 1],
    ['A5', 1], [null, 1], ['E5', 1], [null, 1], ['G5', 1], [null, 1], ['Fs5', 1], [null, 1],
  ],
  bass: [
    ['E3', 2], ['E3', 1], ['G3', 1], ['B3', 2], ['E3', 2],
    ['A3', 2], ['A3', 1], ['C4', 1], ['B3', 2], ['G3', 2],
    ['C3', 2], ['C3', 1], ['E3', 1], ['A3', 2], ['C3', 2],
    ['B2', 2], ['D3', 2], ['E3', 2], ['B2', 2],
  ],
  drums: ['K', 'H', 'S', 'H', 'K', 'K', 'S', 'H'],
};

// Baron Monopol Kampf-Theme: Pompöser 8-Bit-Barock-Marsch (eigene Komposition)
const FIGHT_BARON_TRACK = {
  stepMs: 126,
  lead: [
    ['D5', 2], ['A4', 1], ['D5', 1], ['F5', 2], ['E5', 2],
    ['D5', 2], ['C5', 1], ['Bb4', 1], ['A4', 4],
    ['G4', 2], ['Bb4', 2], ['D5', 2], ['C5', 2],
    ['Bb4', 1], ['A4', 1], ['G4', 1], ['A4', 1], ['D4', 4],
  ],
  harmony: [
    ['F4', 2], ['F4', 2], ['A4', 2], ['G4', 2],
    ['F4', 2], ['E4', 2], ['E4', 4],
    ['D4', 2], ['G4', 2], ['Bb4', 2], ['A4', 2],
    ['G4', 2], ['E4', 2], ['F4', 4],
  ],
  bass: [
    ['D3', 2], ['A3', 2], ['D3', 2], ['A3', 2],
    ['D3', 2], ['C3', 2], ['A2', 2], ['A3', 2],
    ['G2', 2], ['D3', 2], ['G2', 2], ['A2', 2],
    ['Bb2', 2], ['A2', 2], ['D3', 4],
  ],
  drums: ['K', null, 'H', 'K', 'S', null, 'H', 'H'],
};

// Kryptobro Kampf-Theme: Hyperaktiver 8-Bit-Kurs-Achterbahn-Synth (Pump & Dump, eigene Komposition)
const FIGHT_KRYPTO_TRACK = {
  stepMs: 106,
  lead: [
    ['C5', 1], ['Eb5', 1], ['G5', 1], ['C6', 1], ['Bb4', 1], ['D5', 1], ['F5', 1], ['Bb4', 1],
    ['Ab4', 1], ['C5', 1], ['Eb5', 1], ['Ab4', 1], ['G4', 2], ['B4', 2],
    ['C5', 1], ['G5', 1], ['Eb5', 1], ['C5', 1], ['F5', 1], ['Eb5', 1], ['D5', 1], ['C5', 1],
    ['D5', 2], ['G5', 1], ['F5', 1], ['Eb5', 2], ['D5', 2],
  ],
  harmony: [
    ['G4', 2], ['C5', 2], ['F4', 2], ['Bb4', 2],
    ['Eb4', 2], ['Ab4', 2], ['D4', 2], ['G4', 2],
  ],
  bass: [
    ['C3', 1], ['C3', 1], ['G3', 2], ['Bb2', 1], ['Bb2', 1], ['F3', 2],
    ['Ab2', 1], ['Ab2', 1], ['Eb3', 2], ['G2', 1], ['B2', 1], ['D3', 2],
  ],
  drums: ['K', 'H', 'S', 'H', 'K', 'H', 'S', 'S'],
};

// Tech-Millionär Boss-Theme: Dramatische 8-Bit-Keynote- & Countdown-Hymne (eigene Komposition)
const FIGHT_TECH_TRACK = {
  stepMs: 102,
  lead: [
    ['A4', 2], ['A4', 1], ['C5', 1], ['E5', 2], ['D5', 2],
    ['C5', 2], ['B4', 1], ['A4', 1], ['Gs4', 4],
    ['A4', 2], ['C5', 2], ['E5', 2], ['G5', 2],
    ['F5', 2], ['E5', 2], ['D5', 2], ['E5', 2],
    ['A5', 2], ['G5', 1], ['F5', 1], ['E5', 2], ['C5', 2],
    ['D5', 2], ['B4', 2], ['A4', 4],
  ],
  harmony: [
    ['E4', 2], ['A4', 2], ['C5', 2], ['B4', 2],
    ['A4', 2], ['E4', 2], ['E4', 4],
  ],
  bass: [
    ['A2', 1], ['A2', 1], ['A3', 2], ['G2', 1], ['G2', 1], ['G3', 2],
    ['F2', 1], ['F3', 1], ['C3', 2], ['E3', 1], ['E3', 1], ['B2', 2],
  ],
  drums: ['K', 'H', 'S', 'K', 'K', 'H', 'S', 'H'],
};

// König Leberkäs Endboss-Theme: Fröhlich-wuchtiger 8-Bit-Festzelt-Oompah-Marsch (eigene Komposition)
const FIGHT_KOENIG_TRACK = {
  stepMs: 112,
  lead: [
    ['G4', 2], ['C5', 2], ['E5', 2], ['G5', 2], ['F5', 1], ['E5', 1], ['D5', 2], ['B4', 2], ['G4', 2],
    ['A4', 2], ['C5', 2], ['F5', 2], ['E5', 2], ['D5', 2], ['C5', 2], ['B4', 2], ['G4', 2],
    ['C5', 2], ['G4', 1], ['C5', 1], ['E5', 2], ['C5', 2], ['D5', 2], ['F5', 2], ['A5', 2], ['G5', 2],
    ['E5', 2], ['D5', 2], ['C5', 2], ['B4', 2], ['C5', 4], [null, 4],
  ],
  harmony: [
    [null, 2], ['E4', 2], [null, 2], ['G4', 2], [null, 2], ['F4', 2], [null, 2], ['D4', 2],
    [null, 2], ['F4', 2], [null, 2], ['A4', 2], [null, 2], ['G4', 2], [null, 2], ['D4', 2],
  ],
  bass: [
    ['C3', 2], ['G2', 2], ['C3', 2], ['G2', 2], ['G2', 2], ['D3', 2], ['G2', 2], ['D3', 2],
    ['F2', 2], ['C3', 2], ['F2', 2], ['C3', 2], ['G2', 2], ['D3', 2], ['G2', 2], ['G2', 2],
  ],
  drums: ['K', null, 'S', 'H', 'K', null, 'S', 'H'],
};

// Zwischenrunden-Jingle: Lockerer, aufmunternder 8-Bit-Corner-Groove (eigene Komposition)
const CORNER_TRACK = {
  stepMs: 150,
  lead: [
    ['C5', 2], ['E5', 2], ['G5', 2], ['E5', 2], ['F5', 2], ['D5', 2], ['E5', 4],
    ['G4', 2], ['C5', 2], ['D5', 2], ['E5', 2], ['D5', 4], [null, 4],
  ],
  harmony: [
    ['G4', 4], ['C5', 4], ['A4', 4], ['G4', 4],
    ['E4', 4], ['G4', 4], ['G4', 4], [null, 4],
  ],
  bass: [
    ['C3', 2], ['G3', 2], ['F3', 2], ['G3', 2],
    ['C3', 2], ['E3', 2], ['G3', 2], ['G2', 2],
  ],
  drums: ['K', null, 'H', null, 'S', null, 'H', null],
};

export const TRACKS = {
  title: TITLE_TRACK,
  fight: FIGHT_TRACK,
  fightKrypto: FIGHT_KRYPTO_TRACK,
  fightBaron: FIGHT_BARON_TRACK,
  fightTech: FIGHT_TECH_TRACK,
  fightKoenig: FIGHT_KOENIG_TRACK,
  corner: CORNER_TRACK,
};

export class RetroAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.paused = false;
    this.unlocked = false;
    this.currentMusic = 'none';
    this._musicTimer = null;
    this._channels = null;
    this._drumIdx = 0;
    this._noiseBuffer = null;
    this._onReadyCallbacks = [];
  }

  setPaused(isPaused) {
    this.paused = Boolean(isPaused);
  }

  isReady() {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  onStateChange(cb) {
    this._onReadyCallbacks.push(cb);
  }

  _emitState() {
    for (const cb of this._onReadyCallbacks) cb(this.isReady(), this.muted);
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.48;
      this.master.connect(this.ctx.destination);
      this._buildNoiseBuffer();
      this.ctx.onstatechange = () => {
        this._emitState();
        if (this.isReady() && this.currentMusic !== 'none' && !this._musicTimer) {
          this._startMusicLoop();
        }
      };
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => {
        this._emitState();
        if (this.currentMusic !== 'none' && !this._musicTimer) {
          this._startMusicLoop();
        }
      }).catch(() => {});
    }

    // iOS/iPadOS Safari Priming: 1-Sample Silent Buffer entsperrt Audio zuverlässig
    try {
      const buf = this.ctx.createBuffer(1, 1, 22050);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.ctx.destination);
      src.start(0);
    } catch {}

    this.unlocked = true;
    this._emitState();
    if (this.currentMusic !== 'none' && !this._musicTimer) {
      this._startMusicLoop();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setValueAtTime(this.muted ? 0 : 0.48, this.ctx.currentTime);
    }
    this._emitState();
    return this.muted;
  }

  _buildNoiseBuffer() {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * 0.5);
    const buf = this.ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    // 8-Bit LFSR-artiges knackiges Rauschen
    let reg = 0x7fff;
    for (let i = 0; i < len; i++) {
      const bit = ((reg >> 0) ^ (reg >> 1)) & 1;
      reg = (reg >> 1) | (bit << 14);
      data[i] = (reg & 1) ? 0.8 : -0.8;
    }
    this._noiseBuffer = buf;
  }

  _tone(type, freq, startOffset, duration, vol = 0.25, endFreq = null) {
    if (!this.ctx || !this.master || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.015);
  }

  _noise(startOffset, duration, vol = 0.2, filterFreq = 2000) {
    if (!this.ctx || !this.master || this.muted || !this._noiseBuffer || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + startOffset;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  _drum(kind) {
    if (kind === 'K') {
      this._tone('triangle', 150, 0, 0.065, 0.16, 48);
    } else if (kind === 'S') {
      this._noise(0, 0.055, 0.09, 1900);
      this._tone('triangle', 200, 0, 0.04, 0.08, 110);
    } else if (kind === 'H') {
      this._noise(0, 0.025, 0.045, 5800);
    }
  }

  // ---- 4-Kanal Chiptune-Sequencer ----

  setMusic(track) {
    if (this.currentMusic === track) return;
    this.currentMusic = track;
    this._stopMusicLoop();
    if (track !== 'none' && TRACKS[track] && this.unlocked) {
      this._startMusicLoop();
    }
  }

  _stopMusicLoop() {
    if (this._musicTimer) {
      clearInterval(this._musicTimer);
      this._musicTimer = null;
    }
  }

  _startMusicLoop() {
    this._stopMusicLoop();
    const t = TRACKS[this.currentMusic];
    if (!t) return;

    const isFight = this.currentMusic.startsWith('fight');
    const leadState = { idx: 0, wait: 0 };
    const harmState = { idx: 0, wait: 0 };
    const bassState = { idx: 0, wait: 0 };
    this._drumIdx = 0;

    const stepChannel = (seq, st, wave, vol) => {
      if (!seq || seq.length === 0) return;
      if (st.wait <= 0) {
        const [note, len] = seq[st.idx % seq.length];
        st.idx++;
        st.wait = len - 1;
        if (note && NOTE_FREQ[note]) {
          this._tone(wave, NOTE_FREQ[note], 0, (len * t.stepMs) / 1000 * 0.86, vol);
        }
      } else {
        st.wait--;
      }
    };

    this._musicTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.muted || this.paused) return;
      // Im Kampf etwas dezenter damit Telegraph-Cues immer glasklar herausstechen
      stepChannel(t.lead, leadState, 'square', isFight ? 0.075 : 0.10);
      stepChannel(t.harmony, harmState, 'square', isFight ? 0.035 : 0.055);
      stepChannel(t.bass, bassState, 'triangle', isFight ? 0.12 : 0.14);
      if (t.drums && t.drums.length > 0) {
        const d = t.drums[this._drumIdx % t.drums.length];
        this._drumIdx++;
        if (d) this._drum(d);
      }
    }, t.stepMs);
  }

  // ---- Knackige 8-Bit-SFX ----

  playMenuMove() {
    this._tone('square', 520, 0, 0.045, 0.15);
  }

  playMenuSelect() {
    this._tone('square', 523, 0, 0.06, 0.2);
    this._tone('square', 784, 0.06, 0.12, 0.2);
  }

  playBell(rings = 1) {
    for (let i = 0; i < rings; i++) {
      const t = i * 0.24;
      this._tone('square', 1180, t, 0.32, 0.24);
      this._tone('square', 1760, t, 0.26, 0.15);
      this._tone('triangle', 880, t, 0.35, 0.18);
    }
  }

  playPunchWhoosh() {
    this._noise(0, 0.065, 0.2, 2200);
    this._tone('triangle', 260, 0, 0.05, 0.12, 110);
  }

  playDodge() {
    this._tone('square', 320, 0, 0.055, 0.14, 560);
  }

  playBlock() {
    this._tone('square', 170, 0, 0.07, 0.24, 95);
    this._noise(0, 0.05, 0.18, 700);
  }

  playHitLight() {
    this._tone('square', 230, 0, 0.08, 0.28, 75);
    this._noise(0, 0.08, 0.3, 1200);
  }

  playHitHeavy() {
    this._tone('square', 290, 0, 0.12, 0.32, 60);
    this._tone('triangle', 140, 0, 0.14, 0.32, 45);
    this._noise(0, 0.12, 0.36, 950);
  }

  playSuperWindup() {
    this._tone('square', 330, 0, 0.07, 0.24, 660);
    this._tone('square', 660, 0.07, 0.09, 0.24, 990);
  }

  playHitSuper() {
    this._tone('square', 340, 0, 0.18, 0.36, 55);
    this._noise(0, 0.2, 0.44, 850);
    this._tone('square', 523, 0.04, 0.07, 0.24);
    this._tone('square', 659, 0.10, 0.07, 0.24);
    this._tone('square', 784, 0.16, 0.12, 0.26);
  }

  playPlayerHit() {
    this._tone('sawtooth', 190, 0, 0.16, 0.32, 52);
    this._noise(0, 0.15, 0.34, 600);
  }

  playArmorClang() {
    // High-Tech-VR-Brillen-Abpraller bei Tech-Millionär
    this._tone('square', 1420, 0, 0.09, 0.24, 980);
    this._tone('square', 1940, 0, 0.07, 0.16, 1320);
    this._noise(0, 0.05, 0.16, 3600);
  }

  playTelegraph(kind) {
    if (kind === 'jab') {
      this._tone('square', 980, 0, 0.06, 0.28, 1340);
    } else if (kind === 'hook') {
      this._tone('square', 660, 0, 0.07, 0.28);
      this._tone('square', 1060, 0.075, 0.09, 0.3);
    } else if (kind === 'kryptoPing') {
      // Kryptobro: schneller Coin-Ticker-Ping!
      this._tone('square', 1320, 0, 0.04, 0.28);
      this._tone('square', 1760, 0.048, 0.05, 0.28);
    } else if (kind === 'kryptoDump') {
      // Kryptobro: Pump-and-Dump-Dreiklang vor schwerem Haken!
      this._tone('square', 1046, 0, 0.04, 0.28);
      this._tone('square', 1568, 0.045, 0.04, 0.28);
      this._tone('square', 880, 0.09, 0.08, 0.32, 660);
    } else if (kind === 'baronSweep') {
      // Baron Monopol: tiefer fallender Warn-Gong für Erbschaftswelle (DUCKEN!)
      this._tone('square', 880, 0, 0.09, 0.28, 440);
      this._tone('triangle', 440, 0.06, 0.14, 0.3, 220);
    } else if (kind === 'koenigHorn') {
      // König Leberkäs: wuchtiger Festzelt-Blechbläser-Sweep (DUCKEN!)
      this._tone('square', 523, 0, 0.06, 0.28);
      this._tone('square', 659, 0.06, 0.06, 0.28);
      this._tone('square', 784, 0.12, 0.12, 0.32, 392);
      this._tone('triangle', 261, 0.04, 0.18, 0.28);
    } else if (kind === 'heavyAlarm') {
      // Tech-Millionär / Endboss: schneidender 4-Ton-Countdown-Alarm!
      this._tone('square', 660, 0, 0.045, 0.3);
      this._tone('square', 990, 0.05, 0.045, 0.3);
      this._tone('square', 1320, 0.10, 0.045, 0.3);
      this._tone('square', 1760, 0.15, 0.09, 0.34);
    } else {
      this._tone('square', 520, 0, 0.055, 0.28);
      this._tone('square', 780, 0.06, 0.055, 0.28);
      this._tone('square', 1180, 0.12, 0.10, 0.32);
    }
  }

  playTaunt() {
    this._tone('square', 580, 0, 0.06, 0.18);
    this._tone('square', 460, 0.07, 0.06, 0.18);
    this._tone('square', 580, 0.14, 0.08, 0.18);
  }

  playStarGet() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((f, i) => this._tone('square', f, i * 0.055, 0.11, 0.26));
  }

  playExhausted() {
    this._tone('triangle', 260, 0, 0.12, 0.24, 190);
    this._tone('triangle', 190, 0.12, 0.18, 0.24, 120);
  }

  playKnockdown() {
    this._tone('square', 440, 0, 0.36, 0.3, 70);
    this._noise(0.18, 0.22, 0.38, 420);
  }

  playCountTick(n) {
    this._tone('square', n >= 8 ? 880 : 660, 0, 0.08, 0.24);
  }

  playVictory() {
    this.setMusic('none');
    const fanfare = [
      [523, 0, 0.12], [659, 0.13, 0.12], [784, 0.26, 0.12],
      [1046, 0.40, 0.28], [784, 0.70, 0.12], [1046, 0.84, 0.45],
    ];
    for (const [f, t, d] of fanfare) {
      this._tone('square', f, t, d, 0.24);
      this._tone('square', f * 1.25, t, d, 0.12);
      this._tone('triangle', f / 2, t, d, 0.2);
    }
  }

  playDefeat() {
    this.setMusic('none');
    const notes = [[392, 0, 0.2], [370, 0.22, 0.2], [349, 0.44, 0.2], [311, 0.66, 0.48]];
    for (const [f, t, d] of notes) {
      this._tone('square', f, t, d, 0.22);
      this._tone('triangle', f / 2, t, d, 0.18);
    }
  }
}
