/**
 * Cozy Stardew-inspired 8-bit chiptune Web Audio music box + playful pixel SFX.
 * Zero external MP3 dependencies — unlocks cleanly on tapping "▶ 开始" on iOS / WeChat / Android.
 */

const FREQ = {
  G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5,
};

// Cozy holiday chiptune medley: "We Wish You a Merry Christmas" + "Jingle Bells" lullaby
const SCORE = [
  ['G4', 1, 'C4'], ['C5', 1, 'C4'], ['C5', 0.5, null], ['D5', 0.5, null], ['C5', 0.5, 'E4'], ['B4', 0.5, null],
  ['A4', 1, 'F4'], ['A4', 1, 'F4'], ['A4', 1, 'D4'],
  ['D5', 1, 'G3'], ['D5', 0.5, null], ['E5', 0.5, null], ['D5', 0.5, 'B3'], ['C5', 0.5, null],
  ['B4', 1, 'G3'], ['G4', 1, 'G3'], ['G4', 1, 'G3'],
  ['E5', 1, 'C4'], ['E5', 0.5, null], ['F5', 0.5, null], ['E5', 0.5, 'E4'], ['D5', 0.5, null],
  ['C5', 1, 'A3'], ['A4', 1, 'F4'], ['G4', 0.5, null], ['G4', 0.5, null],
  ['A4', 1, 'D4'], ['D5', 1, 'G3'], ['B4', 1, 'G3'], ['C5', 2.5, 'C4'], [null, 0.5, null],
  // Jingle Bells chorus (music-box feel)
  ['E5', 1, 'C4'], ['E5', 1, 'E4'], ['E5', 2, 'G4'],
  ['E5', 1, 'C4'], ['E5', 1, 'E4'], ['E5', 2, 'G4'],
  ['E5', 1, 'C4'], ['G5', 1, 'E4'], ['C5', 1.5, 'G4'], ['D5', 0.5, null], ['E5', 3, 'C4'], [null, 1, null],
  ['F5', 1, 'F4'], ['F5', 1, 'A4'], ['F5', 1.5, 'F4'], ['F5', 0.5, null],
  ['F5', 1, 'C4'], ['E5', 1, 'E4'], ['E5', 1, 'G4'], ['E5', 0.5, null], ['E5', 0.5, null],
  ['G5', 1, 'G3'], ['G5', 1, 'B3'], ['F5', 1, 'D4'], ['D5', 1, 'G3'], ['C5', 3, 'C4'], [null, 1, null],
];

export class ChiptuneAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.idx = 0;
    this.timer = null;
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _tone(freq, start, dur, type = 'triangle', peak = 0.08) {
    if (!this.ctx || !freq) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.03);
  }

  start() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    this.enabled = true;
    if (this.timer) clearTimeout(this.timer);
    this._nextNote();
  }

  stop() {
    this.enabled = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  toggle() {
    if (this.enabled) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  _nextNote() {
    if (!this.enabled || !this.ctx) return;
    const [mel, beats, bass] = SCORE[this.idx % SCORE.length];
    const now = this.ctx.currentTime + 0.02;
    const beatMs = 370;

    if (mel && FREQ[mel]) {
      // Soft celesta-chiptune blend (triangle + subtle octave sparkle)
      this._tone(FREQ[mel], now, beats * 0.44 + 0.22, 'triangle', 0.075);
      this._tone(FREQ[mel] * 2, now, 0.24, 'sine', 0.018);
    }
    if (bass && FREQ[bass]) {
      this._tone(FREQ[bass], now, beats * 0.48 + 0.25, 'sine', 0.042);
    }

    this.idx = (this.idx + 1) % SCORE.length;
    this.timer = setTimeout(() => this._nextNote(), beats * beatMs);
  }

  playSfx(kind) {
    if (!this.enabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + 0.01;

    if (kind === 'start') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        this._tone(f, now + i * 0.07, 0.35, 'triangle', 0.08)
      );
    } else if (kind === 'heart') {
      // Sweet tender two-note heart sparkle
      this._tone(659.25, now, 0.22, 'sine', 0.07);
      this._tone(880.0, now + 0.08, 0.32, 'triangle', 0.075);
      this._tone(1318.5, now + 0.16, 0.42, 'sine', 0.045);
    } else if (kind === 'pat') {
      // Playful warm 3-tap head-pat lullaby chime
      this._tone(523.25, now, 0.16, 'triangle', 0.065);
      this._tone(659.25, now + 0.12, 0.18, 'triangle', 0.07);
      this._tone(783.99, now + 0.24, 0.26, 'sine', 0.075);
      this._tone(1046.5, now + 0.36, 0.34, 'sine', 0.05);
    } else if (kind === 'pet') {
      this._tone(587.33, now, 0.1, 'square', 0.032);
      this._tone(880.0, now + 0.06, 0.16, 'triangle', 0.06);
    } else if (kind === 'snowman') {
      [523.25, 659.25, 783.99].forEach((f, i) =>
        this._tone(f, now + i * 0.055, 0.2, 'triangle', 0.055)
      );
    } else if (kind === 'tree') {
      [523.25, 587.33, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
        this._tone(f, now + i * 0.055, 0.42, 'sine', 0.05)
      );
    } else if (kind === 'firework') {
      this._tone(440, now, 0.12, 'triangle', 0.04);
      this._tone(987.77, now + 0.42, 0.28, 'sine', 0.055);
      this._tone(1318.5, now + 0.48, 0.32, 'sine', 0.04);
    } else if (kind === 'lamp') {
      this._tone(783.99, now, 0.25, 'sine', 0.045);
    }
  }
}
