// 8-Bit WebAudio Synthesizer (NES-APU-Stil: Square, Triangle, Noise)
// Komplett eigenständig generiert — keine externen Audiodateien nötig.
// Titelmelodie: gemeinfreies deutsches Weihnachtslied "O Tannenbaum" im 8-Bit-Chiptune-Stil.
// Kampfmusik: eigene energetische 8-Bit-Box-Bassline.

const NOTE_FREQ = {
  C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00,
};

// "O Tannenbaum" (gemeinfrei, traditionell) in C-Dur, 8-Bit-Arrangement
const TITLE_MELODY = [
  ['G4', 2], ['C5', 3], ['C5', 1], ['C5', 2], ['D5', 2],
  ['E5', 3], ['E5', 1], ['E5', 3], ['E5', 1],
  ['D5', 2], ['E5', 2], ['F5', 2], ['B4', 2], ['D5', 2], ['C5', 4], [null, 2],
  ['G4', 2], ['C5', 3], ['C5', 1], ['C5', 2], ['D5', 2],
  ['E5', 3], ['E5', 1], ['E5', 3], ['E5', 1],
  ['D5', 2], ['E5', 2], ['F5', 2], ['B4', 2], ['D5', 2], ['C5', 4], [null, 2],
];

const TITLE_BASS = [
  ['C3', 2], ['G3', 2], ['C3', 2], ['G3', 2], ['F3', 2], ['C3', 2], ['G3', 2], ['G3', 2],
  ['C3', 2], ['G3', 2], ['F3', 2], ['D3', 2], ['G3', 2], ['G3', 2], ['C3', 4],
];

// Eigene energetische 8-Bit-Kampfmusik (unaufdringlich, damit Telegraphs klar durchkommen)
const FIGHT_LEAD = [
  ['E4', 2], ['G4', 2], ['A4', 2], ['B4', 2], ['A4', 2], ['G4', 2], ['E4', 2], [null, 2],
  ['D4', 2], ['G4', 2], ['A4', 2], ['B4', 2], ['C5', 2], ['B4', 2], ['A4', 2], ['G4', 2],
  ['E4', 2], ['E4', 1], ['G4', 1], ['A4', 2], ['C5', 2], ['B4', 2], ['A4', 2], ['G4', 2], ['E4', 2],
  ['D4', 2], ['Fs4', 2], ['A4', 2], ['G4', 2], ['E4', 4], [null, 4],
];

const FIGHT_BASS = [
  ['E3', 2], ['E3', 2], ['G3', 2], ['A3', 2], ['E3', 2], ['E3', 2], ['B3', 2], ['A3', 2],
  ['D3', 2], ['D3', 2], ['G3', 2], ['A3', 2], ['B3', 2], ['A3', 2], ['G3', 2], ['D3', 2],
];

export class RetroAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.unlocked = false;
    this.currentMusic = 'none';
    this._musicTimer = null;
    this._leadIdx = 0;
    this._bassIdx = 0;
    this._noiseBuffer = null;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.45;
      this.master.connect(this.ctx.destination);
      this._buildNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    if (this.currentMusic !== 'none' && !this._musicTimer) {
      this._startMusicLoop();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setValueAtTime(this.muted ? 0 : 0.45, this.ctx.currentTime);
    }
    return this.muted;
  }

  _buildNoiseBuffer() {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * 0.5);
    const buf = this.ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this._noiseBuffer = buf;
  }

  _tone(type, freq, startOffset, duration, vol = 0.25, endFreq = null) {
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.015);
  }

  _noise(startOffset, duration, vol = 0.25, filterFreq = 1800) {
    if (!this.ctx || !this.master || this.muted || !this._noiseBuffer) return;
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

  // ---- Musik-Sequencer ----

  setMusic(track) {
    if (this.currentMusic === track) return;
    this.currentMusic = track;
    this._stopMusicLoop();
    if (track !== 'none' && this.unlocked) {
      this._leadIdx = 0;
      this._bassIdx = 0;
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
    const isTitle = this.currentMusic === 'title';
    const stepMs = isTitle ? 175 : 130;
    const leadSeq = isTitle ? TITLE_MELODY : FIGHT_LEAD;
    const bassSeq = isTitle ? TITLE_BASS : FIGHT_BASS;
    let leadWait = 0;
    let bassWait = 0;

    this._musicTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.muted) return;

      if (leadWait <= 0) {
        const [note, len] = leadSeq[this._leadIdx % leadSeq.length];
        this._leadIdx++;
        leadWait = len - 1;
        if (note && NOTE_FREQ[note]) {
          this._tone('square', NOTE_FREQ[note], 0, (len * stepMs) / 1000 * 0.85, isTitle ? 0.09 : 0.065);
        }
      } else {
        leadWait--;
      }

      if (bassWait <= 0) {
        const [note, len] = bassSeq[this._bassIdx % bassSeq.length];
        this._bassIdx++;
        bassWait = len - 1;
        if (note && NOTE_FREQ[note]) {
          this._tone('triangle', NOTE_FREQ[note], 0, (len * stepMs) / 1000 * 0.9, isTitle ? 0.13 : 0.11);
        }
      } else {
        bassWait--;
      }
    }, stepMs);
  }

  // ---- Sound-Effekte ----

  playMenuMove() {
    this._tone('square', 520, 0, 0.045, 0.14);
  }

  playMenuSelect() {
    this._tone('square', 523, 0, 0.06, 0.18);
    this._tone('square', 784, 0.06, 0.12, 0.18);
  }

  playBell(rings = 1) {
    for (let i = 0; i < rings; i++) {
      const t = i * 0.24;
      this._tone('square', 1180, t, 0.32, 0.22);
      this._tone('square', 1760, t, 0.26, 0.14);
      this._tone('triangle', 880, t, 0.35, 0.16);
    }
  }

  playPunchWhoosh() {
    this._noise(0, 0.065, 0.18, 2200);
    this._tone('triangle', 260, 0, 0.05, 0.1, 110);
  }

  playDodge() {
    this._tone('square', 320, 0, 0.055, 0.12, 540);
  }

  playBlock() {
    this._tone('square', 170, 0, 0.07, 0.22, 95);
    this._noise(0, 0.05, 0.16, 700);
  }

  playHitLight() {
    this._tone('square', 220, 0, 0.08, 0.26, 75);
    this._noise(0, 0.08, 0.28, 1200);
  }

  playHitHeavy() {
    this._tone('square', 280, 0, 0.12, 0.3, 60);
    this._tone('triangle', 140, 0, 0.14, 0.3, 45);
    this._noise(0, 0.12, 0.35, 950);
  }

  playSuperWindup() {
    this._tone('square', 330, 0, 0.07, 0.22, 660);
    this._tone('square', 660, 0.07, 0.09, 0.22, 990);
  }

  playHitSuper() {
    this._tone('square', 340, 0, 0.18, 0.34, 55);
    this._noise(0, 0.2, 0.42, 850);
    this._tone('square', 523, 0.04, 0.07, 0.22);
    this._tone('square', 659, 0.10, 0.07, 0.22);
    this._tone('square', 784, 0.16, 0.12, 0.24);
  }

  playPlayerHit() {
    this._tone('sawtooth', 190, 0, 0.16, 0.3, 52);
    this._noise(0, 0.15, 0.32, 600);
  }

  playTelegraph(kind) {
    if (kind === 'jab') {
      // Schneller hoher Blitz-Ton
      this._tone('square', 980, 0, 0.06, 0.24, 1320);
    } else if (kind === 'hook') {
      // Zweiton-Warnung
      this._tone('square', 640, 0, 0.07, 0.24);
      this._tone('square', 1040, 0.075, 0.09, 0.26);
    } else {
      // Dreifach-Alarm für Nebenkosten-Hammer
      this._tone('square', 520, 0, 0.055, 0.24);
      this._tone('square', 780, 0.06, 0.055, 0.24);
      this._tone('square', 1180, 0.12, 0.10, 0.28);
    }
  }

  playTaunt() {
    this._tone('square', 580, 0, 0.06, 0.16);
    this._tone('square', 460, 0.07, 0.06, 0.16);
    this._tone('square', 580, 0.14, 0.08, 0.16);
  }

  playStarGet() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((f, i) => this._tone('square', f, i * 0.055, 0.11, 0.24));
  }

  playExhausted() {
    this._tone('triangle', 260, 0, 0.12, 0.22, 190);
    this._tone('triangle', 190, 0.12, 0.18, 0.22, 120);
  }

  playKnockdown() {
    this._tone('square', 440, 0, 0.36, 0.28, 70);
    this._noise(0.18, 0.22, 0.36, 420);
  }

  playCountTick(n) {
    this._tone('square', n >= 8 ? 880 : 660, 0, 0.08, 0.22);
  }

  playVictory() {
    this.setMusic('none');
    const fanfare = [
      [523, 0, 0.12], [659, 0.13, 0.12], [784, 0.26, 0.12],
      [1046, 0.40, 0.28], [784, 0.70, 0.12], [1046, 0.84, 0.45],
    ];
    for (const [f, t, d] of fanfare) {
      this._tone('square', f, t, d, 0.22);
      this._tone('triangle', f / 2, t, d, 0.18);
    }
  }

  playDefeat() {
    this.setMusic('none');
    const notes = [[392, 0, 0.2], [370, 0.22, 0.2], [349, 0.44, 0.2], [311, 0.66, 0.48]];
    for (const [f, t, d] of notes) {
      this._tone('square', f, t, d, 0.2);
      this._tone('triangle', f / 2, t, d, 0.16);
    }
  }
}
