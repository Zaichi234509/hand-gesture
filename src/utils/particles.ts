export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  kind: 'dot' | 'ring';
  color: string;
  growth?: number;
}

const PALETTE = ['#4d7cff', '#9db6ff', '#f5f4f0', '#4d7cff'];

/**
 * Lightweight canvas particle system used for the "signal" feedback in the
 * instrument panel: tracking dots while a pose is held, and a soft ring burst
 * when a gesture is confirmed.
 */
export class ParticleSystem {
  private particles: Particle[] = [];

  burst(normX: number, normY: number, width: number, height: number, count = 22): void {
    const cx = normX * width;
    const cy = normY * height;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 0.9 + Math.random() * 2.6;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.4 + Math.random() * 2.2,
        alpha: 0.9,
        decay: 0.012 + Math.random() * 0.01,
        kind: i % 4 === 0 ? 'ring' : 'dot',
        color: PALETTE[i % PALETTE.length],
        growth: 0.55 + Math.random() * 0.5,
      });
    }

    this.particles.push({
      x: cx,
      y: cy,
      vx: 0,
      vy: 0,
      size: 8,
      alpha: 0.55,
      decay: 0.016,
      kind: 'ring',
      color: '#4d7cff',
      growth: 3.4,
    });
  }

  emitTrail(normX: number, normY: number, width: number, height: number): void {
    if (this.particles.length > 110 || Math.random() > 0.3) return;

    this.particles.push({
      x: normX * width + (Math.random() - 0.5) * 18,
      y: normY * height + (Math.random() - 0.5) * 18,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.3 - Math.random() * 0.5,
      size: 1 + Math.random() * 1.6,
      alpha: 0.6,
      decay: 0.024,
      kind: 'dot',
      color: Math.random() > 0.35 ? '#4d7cff' : '#f5f4f0',
    });
  }

  updateAndDraw(ctx: CanvasRenderingContext2D): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.97;
      p.vy = p.vy * 0.97 - 0.008;
      p.alpha -= p.decay;

      if (p.alpha <= 0.01) {
        this.particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);

      if (p.kind === 'ring') {
        p.size += p.growth ?? 0.4;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }
}
