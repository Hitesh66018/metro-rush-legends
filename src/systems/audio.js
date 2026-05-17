export class AudioBus {
  constructor() {
    this.enabled = true;
    this.ctx = null;
    this.intensity = 0;
  }

  ensure() {
    if (!this.ctx) this.ctx = new AudioContext();
  }

  tone(freq, duration = 0.08, type = 'sine', volume = 0.05) {
    if (!this.enabled) return;
    this.ensure();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  coin() { this.tone(980, 0.06, 'triangle', 0.045); }
  jump() { this.tone(420, 0.1, 'square', 0.035); }
  hit() { this.tone(95, 0.25, 'sawtooth', 0.08); }
  reward() { [660, 880, 1320].forEach((f, i) => setTimeout(() => this.tone(f, 0.11, 'triangle', 0.05), i * 80)); }
  click() { this.tone(620, 0.04, 'sine', 0.025); }
}
