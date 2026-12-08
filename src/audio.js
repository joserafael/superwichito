class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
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

  setMuted(muted) {
    this.muted = muted;
  }

  playTone({ freq = 440, endFreq = null, duration = 0.15, type = 'sine', gain = 0.18, delay = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(0.001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  buttonClick() {
    this.playTone({ freq: 520, endFreq: 760, duration: 0.09, type: 'triangle', gain: 0.15 });
  }

  transform() {
    // Classic heroic rising transformer-style chord sweep
    this.playTone({ freq: 140, endFreq: 560, duration: 0.45, type: 'sawtooth', gain: 0.14 });
    this.playTone({ freq: 220, endFreq: 880, duration: 0.45, type: 'square', gain: 0.09, delay: 0.06 });
    this.playTone({ freq: 523.25, endFreq: 1046.5, duration: 0.35, type: 'triangle', gain: 0.18, delay: 0.3 });
  }

  jump() {
    this.playTone({ freq: 240, endFreq: 620, duration: 0.22, type: 'sine', gain: 0.18 });
  }

  laser() {
    this.playTone({ freq: 980, endFreq: 210, duration: 0.22, type: 'sawtooth', gain: 0.13 });
    this.playTone({ freq: 1320, endFreq: 340, duration: 0.16, type: 'triangle', gain: 0.1 });
  }

  eat() {
    // Playful chewing + power-up chime
    this.playTone({ freq: 320, endFreq: 420, duration: 0.08, type: 'triangle', gain: 0.16, delay: 0 });
    this.playTone({ freq: 380, endFreq: 500, duration: 0.08, type: 'triangle', gain: 0.16, delay: 0.09 });
    this.playTone({ freq: 523.25, endFreq: 783.99, duration: 0.14, type: 'sine', gain: 0.18, delay: 0.18 });
    this.playTone({ freq: 1046.5, endFreq: 1174.66, duration: 0.18, type: 'sine', gain: 0.18, delay: 0.28 });
  }

  calmFish() {
    // Sparkly shrinking chime
    this.playTone({ freq: 660, endFreq: 990, duration: 0.12, type: 'sine', gain: 0.16, delay: 0 });
    this.playTone({ freq: 880, endFreq: 1320, duration: 0.18, type: 'triangle', gain: 0.15, delay: 0.08 });
  }

  lowEnergy() {
    this.playTone({ freq: 340, endFreq: 220, duration: 0.22, type: 'triangle', gain: 0.12, delay: 0 });
    this.playTone({ freq: 280, endFreq: 180, duration: 0.26, type: 'triangle', gain: 0.12, delay: 0.24 });
  }

  hit() {
    this.playTone({ freq: 210, endFreq: 85, duration: 0.22, type: 'sawtooth', gain: 0.2, delay: 0 });
    this.playTone({ freq: 150, endFreq: 65, duration: 0.25, type: 'square', gain: 0.14, delay: 0.05 });
  }

  gameOver() {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => {
      this.playTone({
        freq: n,
        duration: i === notes.length - 1 ? 0.5 : 0.2,
        type: 'triangle',
        gain: 0.16,
        delay: i * 0.2
      });
    });
  }

  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.12, 0.24, 0.38, 0.54, 0.68];
    const durs = [0.11, 0.11, 0.12, 0.15, 0.12, 0.45];
    notes.forEach((n, i) => {
      this.playTone({
        freq: n,
        duration: durs[i],
        type: i === notes.length - 1 ? 'triangle' : 'square',
        gain: 0.14,
        delay: times[i]
      });
    });
  }
}

export const soundFX = new SoundFX();
