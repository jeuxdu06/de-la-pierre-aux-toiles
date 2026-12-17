/**
 * Synthétiseur Web Audio minimaliste pour les retours sonores du jeu.
 * Aucun fichier audio externe requis ; respecte le bouton muet.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private volume: number = 0.7;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  private getContext(): AudioContext | null {
    if (this.muted || this.volume <= 0.001 || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    baseVolume: number = 0.06,
    delay: number = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const scaledVolume = Math.max(0.002, Math.min(0.25, baseVolume * (this.volume / 0.7)));
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(scaledVolume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playGather() {
    this.playTone(360 + Math.random() * 60, 0.08, 'triangle', 0.045);
  }

  public playBuild() {
    this.playTone(190, 0.09, 'triangle', 0.07, 0);
    this.playTone(280, 0.12, 'sine', 0.05, 0.05);
  }

  public playTech() {
    this.playTone(440, 0.14, 'sine', 0.05, 0);
    this.playTone(554.37, 0.16, 'sine', 0.05, 0.07);
    this.playTone(659.25, 0.24, 'sine', 0.05, 0.14);
  }

  public playEraTransition() {
    const notes = [293.66, 369.99, 440, 587.33];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.35, 'triangle', 0.06, idx * 0.1);
    });
  }

  public playEvent() {
    this.playTone(523.25, 0.12, 'sine', 0.05, 0);
    this.playTone(440, 0.18, 'sine', 0.05, 0.1);
  }

  public playAssign() {
    this.playTone(320, 0.06, 'sine', 0.035);
  }
}

export const sound = new SoundEngine();
