export class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmPlaying = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  _playTone(freq, duration = 0.25, type = 'sine', gainVal = 0.12, delay = 0) {
    if (this.muted) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playBikeBell() {
    this._playTone(1320, 0.16, 'triangle', 0.14, 0);
    this._playTone(1760, 0.22, 'triangle', 0.12, 0.09);
  }

  playCheckin() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this._playTone(f, 0.26, 'sine', 0.11, i * 0.07);
    });
  }

  playSchoolBell() {
    // Classic Westminster-inspired campus chime
    const melody = [659.25, 523.25, 587.33, 392.0, 392.0, 587.33, 659.25, 523.25];
    melody.forEach((f, i) => {
      this._playTone(f, 0.42, 'triangle', 0.13, i * 0.34);
    });
  }

  playFireworkPop() {
    this._playTone(180 + Math.random() * 140, 0.18, 'sawtooth', 0.06, 0);
    this._playTone(620 + Math.random() * 480, 0.22, 'sine', 0.05, 0.05);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted && this.bgmPlaying) {
      this.stopBgm();
    }
    return this.muted;
  }

  toggleBgm() {
    if (this.bgmPlaying) {
      this.stopBgm();
      return false;
    }
    if (this.muted) this.muted = false;
    this.bgmPlaying = true;
    const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0];
    this.bgmTimer = setInterval(() => {
      if (this.muted || !this.bgmPlaying) return;
      const note = pentatonic[this.bgmStep % pentatonic.length];
      this._playTone(note, 0.9, 'sine', 0.05, 0);
      if (this.bgmStep % 2 === 0) {
        this._playTone(note * 0.5, 1.2, 'triangle', 0.035, 0);
      }
      this.bgmStep++;
    }, 850);
    return true;
  }

  stopBgm() {
    this.bgmPlaying = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}
