class ClockworkAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastRedlineBeep = 0;
  }

  ensureContext() {
    if (this.muted || typeof window === 'undefined') return null;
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

  playTone({ freq = 440, endFreq = null, duration = 0.12, type = 'triangle', gain = 0.08 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSealClick() {
    this.playTone({ freq: 520, endFreq: 310, duration: 0.055, type: 'triangle', gain: 0.06 });
  }

  playLaneSwitch() {
    this.playTone({ freq: 310, endFreq: 480, duration: 0.09, type: 'sine', gain: 0.07 });
  }

  playPickupSeal() {
    this.playTone({ freq: 587, endFreq: 880, duration: 0.14, type: 'triangle', gain: 0.085 });
  }

  playRingLock() {
    this.playTone({ freq: 523.25, endFreq: 783.99, duration: 0.24, type: 'sine', gain: 0.11 });
    setTimeout(() => {
      this.playTone({ freq: 1046.5, endFreq: 1046.5, duration: 0.22, type: 'triangle', gain: 0.08 });
    }, 80);
  }

  playVentBurst() {
    this.playTone({ freq: 260, endFreq: 95, duration: 0.18, type: 'sawtooth', gain: 0.07 });
  }

  playInkHit() {
    this.playTone({ freq: 155, endFreq: 68, duration: 0.22, type: 'sawtooth', gain: 0.1 });
  }

  playRedlineWarning(nowSeconds) {
    if (nowSeconds - this.lastRedlineBeep < 0.42) return;
    this.lastRedlineBeep = nowSeconds;
    this.playTone({ freq: 760, endFreq: 640, duration: 0.09, type: 'square', gain: 0.05 });
  }

  playVictory() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      setTimeout(() => {
        this.playTone({ freq: n, endFreq: n, duration: 0.24, type: 'triangle', gain: 0.09 });
      }, idx * 95);
    });
  }

  playDefeat() {
    const notes = [330, 277.18, 220, 146.83];
    notes.forEach((n, idx) => {
      setTimeout(() => {
        this.playTone({ freq: n, endFreq: n * 0.9, duration: 0.26, type: 'sawtooth', gain: 0.07 });
      }, idx * 110);
    });
  }
}

export const audio = new ClockworkAudio();
