/**
 * A tiny Web Audio synth for UI feedback. Oscillators only — no sample assets.
 * The audio context is created lazily on the first user-driven sound so browsers
 * never block it.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) this.ctx = new Ctor();
    }
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, startOffset: number, duration: number, gainPeak: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const start = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(gainPeak, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  /** Soft tick when a pose first registers. */
  playSoftTick(): void {
    this.tone(880, 0, 0.07, 0.018);
  }

  /** Two-note confirmation when a gesture is held long enough. */
  playConfirm(stepIndex = 0): void {
    const roots = [523.25, 587.33, 659.25, 698.46, 783.99, 880];
    const root = roots[stepIndex % roots.length];
    this.tone(root, 0, 0.22, 0.03);
    this.tone(root * 1.5, 0.07, 0.32, 0.026);
  }

  /** Wider arpeggio used when all six gestures have been demonstrated. */
  playComplete(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      this.tone(freq, i * 0.08, 0.5, 0.028 / (1 + i * 0.2));
    });
  }
}

export const soundEngine = new SoundEngine();
