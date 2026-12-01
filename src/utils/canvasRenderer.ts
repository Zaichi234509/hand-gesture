import { GESTURE_DEFINITIONS, PROJECT } from '../data/project';
import { CameraFilter, GestureId, Point3D } from '../types';

export const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
];

const FINGERTIPS = new Set([4, 8, 12, 16, 20]);

const SIGNAL = '#4d7cff';
const PANEL = '#0b0c0d';

export function getFilterCss(filter: CameraFilter): string {
  switch (filter) {
    case 'warm_film':
      return 'contrast(1.02) saturate(1.05) sepia(0.1) brightness(1.02)';
    case 'mono':
      return 'grayscale(1) contrast(1.06) brightness(1.01)';
    default:
      return 'contrast(1.01) brightness(1.01)';
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** Dark instrument backdrop used whenever the camera is not the background. */
export function drawInstrumentBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec = 0
): void {
  ctx.fillStyle = PANEL;
  ctx.fillRect(0, 0, width, height);

  // Soft signal glow that drifts almost imperceptibly.
  const gx = width * (0.5 + Math.sin(timeSec * 0.25) * 0.03);
  const gy = height * 0.46;
  const glow = ctx.createRadialGradient(gx, gy, 10, gx, gy, Math.max(width, height) * 0.62);
  glow.addColorStop(0, 'rgba(77, 124, 255, 0.16)');
  glow.addColorStop(1, 'rgba(77, 124, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Calibration dot grid.
  ctx.fillStyle = 'rgba(245, 244, 240, 0.07)';
  const step = 24;
  for (let x = step; x < width; x += step) {
    for (let y = step; y < height; y += step) {
      ctx.fillRect(x, y, 1, 1);
    }
  }

  // Center crosshair ticks.
  const cx = width / 2;
  const cy = height / 2;
  ctx.strokeStyle = 'rgba(245, 244, 240, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy);
  ctx.lineTo(cx - 4, cy);
  ctx.moveTo(cx + 4, cy);
  ctx.lineTo(cx + 10, cy);
  ctx.moveTo(cx, cy - 10);
  ctx.lineTo(cx, cy - 4);
  ctx.moveTo(cx, cy + 4);
  ctx.lineTo(cx, cy + 10);
  ctx.stroke();

  // Edge vignette.
  const vignette = ctx.createRadialGradient(cx, cy, Math.min(width, height) * 0.35, cx, cy, Math.max(width, height) * 0.8);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

function drawCornerBrackets(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  active: boolean
): void {
  const pad = 16;
  const len = 12;
  ctx.save();
  ctx.strokeStyle = active ? 'rgba(77, 124, 255, 0.9)' : 'rgba(245, 244, 240, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';

  // Each bracket is one corner: two short legs meeting at a right angle.
  ctx.beginPath();
  ctx.moveTo(pad, pad + len);
  ctx.lineTo(pad, pad);
  ctx.lineTo(pad + len, pad);

  ctx.moveTo(width - pad - len, pad);
  ctx.lineTo(width - pad, pad);
  ctx.lineTo(width - pad, pad + len);

  ctx.moveTo(pad, height - pad - len);
  ctx.lineTo(pad, height - pad);
  ctx.lineTo(pad + len, height - pad);

  ctx.moveTo(width - pad - len, height - pad);
  ctx.lineTo(width - pad, height - pad);
  ctx.lineTo(width - pad, height - pad - len);
  ctx.stroke();
  ctx.restore();
}

interface OverlayOptions {
  gesture: GestureId | null;
  holdProgress: number;
  anchor: { x: number; y: number } | null;
  isUnlocked: boolean;
  showBrackets?: boolean;
}

/** Draw the skeleton, hold ring and status chip for the current frame. */
export function drawHandsOverlay(
  ctx: CanvasRenderingContext2D,
  hands: Point3D[][],
  width: number,
  height: number,
  options: OverlayOptions
): void {
  const { gesture, holdProgress, anchor, isUnlocked } = options;

  if (options.showBrackets !== false) {
    drawCornerBrackets(ctx, width, height, Boolean(gesture));
  }

  if (!hands || hands.length === 0) return;

  for (const hand of hands) {
    if (hand.length < 21) continue;

    const palmX = hand[9].x * width;
    const palmY = hand[9].y * height;
    const glow = ctx.createRadialGradient(palmX, palmY, 2, palmX, palmY, 96);
    glow.addColorStop(0, gesture ? 'rgba(77, 124, 255, 0.22)' : 'rgba(245, 244, 240, 0.06)');
    glow.addColorStop(1, 'rgba(77, 124, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(palmX, palmY, 96, 0, Math.PI * 2);
    ctx.fill();

    // Bones
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = gesture ? 'rgba(150, 178, 255, 0.85)' : 'rgba(245, 244, 240, 0.5)';
    for (const [a, b] of HAND_CONNECTIONS) {
      ctx.beginPath();
      ctx.moveTo(hand[a].x * width, hand[a].y * height);
      ctx.lineTo(hand[b].x * width, hand[b].y * height);
      ctx.stroke();
    }

    // Joints
    hand.forEach((pt, idx) => {
      const x = pt.x * width;
      const y = pt.y * height;
      const isTip = FINGERTIPS.has(idx);
      const radius = isTip ? 3.6 : 2;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = isTip
        ? gesture
          ? SIGNAL
          : 'rgba(245, 244, 240, 0.8)'
        : 'rgba(245, 244, 240, 0.92)';
      ctx.fill();

      if (isTip) {
        ctx.strokeStyle = 'rgba(11, 12, 13, 0.6)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });
  }

  // Hold ring + label chip
  if (gesture && anchor) {
    const def = GESTURE_DEFINITIONS[gesture];
    const ax = Math.max(70, Math.min(width - 70, anchor.x * width));
    const ay = Math.max(40, Math.min(height - 40, anchor.y * height));

    const ringRadius = 25;
    ctx.save();
    ctx.beginPath();
    ctx.arc(ax, ay, ringRadius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(245, 244, 240, 0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (holdProgress > 0) {
      ctx.beginPath();
      ctx.arc(
        ax,
        ay,
        ringRadius,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * Math.min(1, holdProgress)
      );
      ctx.strokeStyle = SIGNAL;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    const statusText = `${def.label.toUpperCase()} · ${Math.round(def.confidence * 100)}%`;
    ctx.font = '500 10px "Geist Mono Variable", ui-monospace, monospace';
    const textWidth = ctx.measureText(statusText).width;
    const pillW = textWidth + 20;
    const pillH = 22;
    const pillX = Math.max(8, Math.min(width - pillW - 8, ax - pillW / 2));
    const pillY = Math.max(34, ay - 46);

    ctx.fillStyle = 'rgba(11, 12, 13, 0.82)';
    roundRect(ctx, pillX, pillY, pillW, pillH, 4);
    ctx.fill();
    ctx.strokeStyle = isUnlocked ? 'rgba(77, 124, 255, 0.9)' : 'rgba(245, 244, 240, 0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = isUnlocked ? '#a9c0ff' : '#f5f4f0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(statusText, pillX + pillW / 2, pillY + pillH / 2 + 0.5);
    ctx.restore();
  }
}

/** Exportable evidence card: webcam frame + overlay + project caption. */
export function downloadSnapshot(options: {
  videoEl: HTMLVideoElement | null;
  overlayCanvas: HTMLCanvasElement | null;
  isSimulator: boolean;
  filter: CameraFilter;
  gesture: GestureId | null;
  mode: 'camera' | 'simulator';
}): void {
  const { videoEl, overlayCanvas, isSimulator, filter, gesture, mode } = options;

  const W = 1600;
  const H = 1000;
  const pad = 56;
  const photoW = W - pad * 2;
  const photoH = 700;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#f5f4f0';
  ctx.fillRect(0, 0, W, H);

  // Photo plate
  ctx.save();
  roundRect(ctx, pad, pad, photoW, photoH, 18);
  ctx.clip();
  ctx.fillStyle = PANEL;
  ctx.fillRect(pad, pad, photoW, photoH);

  if (!isSimulator && videoEl && videoEl.readyState >= 2) {
    const vw = videoEl.videoWidth || 1280;
    const vh = videoEl.videoHeight || 720;
    const scale = Math.max(photoW / vw, photoH / vh);
    const dw = vw * scale;
    const dh = vh * scale;
    const dx = pad + (photoW - dw) / 2;

    ctx.save();
    ctx.filter = getFilterCss(filter);
    ctx.translate(pad * 2 + photoW, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(videoEl, dx, pad + (photoH - dh) / 2, dw, dh);
    ctx.restore();
  }

  if (overlayCanvas) {
    ctx.drawImage(overlayCanvas, pad, pad, photoW, photoH);
  }
  ctx.restore();

  // Caption block
  const label = gesture ? GESTURE_DEFINITIONS[gesture] : null;
  ctx.fillStyle = '#8a8b83';
  ctx.font = '500 18px "Geist Mono Variable", ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('HAND GESTURE RECOGNITION · CAPTURE', pad, pad + photoH + 62);

  ctx.fillStyle = '#121310';
  ctx.font = '400 58px "Instrument Serif", Georgia, serif';
  ctx.fillText(label ? label.label : mode === 'camera' ? 'Live session' : 'Simulated pose', pad, pad + photoH + 128);

  ctx.fillStyle = '#55564f';
  ctx.font = '400 22px "Geist Variable", sans-serif';
  ctx.fillText(
    label
      ? `${label.category} · ${Math.round(label.confidence * 100)}% nominal confidence`
      : 'Waiting for a recognized pose',
    pad,
    pad + photoH + 166
  );

  const date = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  ctx.fillStyle = '#8a8b83';
  ctx.font = '500 17px "Geist Mono Variable", ui-monospace, monospace';
  ctx.fillText(`${date.toUpperCase()}  ·  ${PROJECT.author.toUpperCase()}  ·  ON-DEVICE`, pad, H - 52);

  ctx.fillStyle = '#1b4df5';
  ctx.beginPath();
  ctx.arc(W - pad - 6, 82, 6, 0, Math.PI * 2);
  ctx.fill();

  const link = document.createElement('a');
  link.download = `gesture-capture-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
