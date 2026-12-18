export class HotelAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientInterval = null;
    this.chordIndex = 0;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  startAmbient() {
    if (this.ambientInterval) return;
    // Soft hotel lounge chord progression every 4.2s
    const chords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 349.23], // G7
    ];
    this.ambientInterval = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const notes = chords[this.chordIndex % chords.length];
      this.chordIndex++;
      const now = this.ctx.currentTime;
      for (const freq of notes) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.014, now + 0.6);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 4.0);
      }
    }, 4200);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, duration = 0.18, type = 'sine', volume = 0.08, delay = 0) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playBell() {
    this._tone(1318.5, 0.55, 'sine', 0.09, 0);
    this._tone(2637.0, 0.35, 'triangle', 0.04, 0.01);
  }

  playCoin() {
    this._tone(880, 0.14, 'triangle', 0.09, 0);
    this._tone(1174.66, 0.22, 'triangle', 0.09, 0.08);
    this._tone(1567.98, 0.3, 'sine', 0.08, 0.16);
  }

  playClean() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this._tone(n, 0.22, 'sine', 0.07, i * 0.06));
  }

  playPickup() {
    this._tone(440, 0.1, 'triangle', 0.07, 0);
    this._tone(660, 0.15, 'triangle', 0.07, 0.07);
  }

  playDoor() {
    this._tone(180, 0.12, 'sawtooth', 0.035, 0);
    this._tone(130, 0.16, 'sine', 0.04, 0.05);
  }

  playElevatorDing() {
    this._tone(783.99, 0.35, 'sine', 0.09, 0);
    this._tone(1046.5, 0.55, 'sine', 0.09, 0.14);
  }

  playUpgrade() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => {
      this._tone(n, 0.26, 'triangle', 0.08, i * 0.07);
    });
  }

  playFootstep(isCarpet = false) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const freq = isCarpet ? 95 + Math.random() * 25 : 175 + Math.random() * 45;
    this._tone(freq, 0.055, 'triangle', isCarpet ? 0.018 : 0.028, 0);
  }
}
