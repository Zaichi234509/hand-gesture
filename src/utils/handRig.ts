import { GestureId, Point3D } from '../types';

/**
 * Procedural 21-point hand rig that mirrors MediaPipe's landmark topology:
 *
 *   0 wrist
 *   1–4   thumb   (CMC, MCP, IP, tip)
 *   5–8   index   (MCP, PIP, DIP, tip)
 *   9–12  middle
 *   13–16 ring
 *   17–20 pinky
 *
 * Poses are authored in hand-local space: wrist at the origin, fingertips above
 * it at negative y (MediaPipe's normalized image convention), +x toward the
 * index side. Runtime code rotates, scales and centers each pose into frame
 * space. The simulator feeds these arrays to the real classifier, so posing a
 * hand here exercises exactly the pipeline a webcam would.
 */

type Vec = [number, number];
type FingerId = 'thumb' | 'index' | 'middle' | 'ring' | 'pinky';

interface FingerSpec {
  base: Vec;
  /** Bone lengths: proximal, middle, distal. */
  bones: [number, number, number];
  /** Neutral direction in degrees (0 = +x, -90 = up toward the fingertips). */
  neutral: number;
}

const FINGERS: Record<FingerId, FingerSpec> = {
  // Thumb sits on the index side of the palm and hangs down-and-out at rest;
  // curling lifts it up and across the palm.
  thumb: { base: [-0.19, -0.13], bones: [0.3, 0.24, 0.2], neutral: 195 },
  index: { base: [-0.14, -0.5], bones: [0.42, 0.24, 0.17], neutral: -90 },
  middle: { base: [-0.04, -0.54], bones: [0.46, 0.26, 0.19], neutral: -90 },
  ring: { base: [0.06, -0.51], bones: [0.42, 0.24, 0.18], neutral: -90 },
  pinky: { base: [0.18, -0.42], bones: [0.33, 0.2, 0.15], neutral: -74 },
};

const FINGER_ORDER: FingerId[] = ['thumb', 'index', 'middle', 'ring', 'pinky'];

/** Curl applied at each of the three finger joints, as a share of total curl. */
const JOINT_SHARE = [0.5, 0.32, 0.18];
const CUMULATIVE_BEND = JOINT_SHARE.map((_, i) =>
  JOINT_SHARE.slice(0, i + 1).reduce((a, b) => a + b, 0)
);

interface FingerPose {
  /** Total curl in degrees; 0 is straight, 160+ is folded into the palm. */
  curl: number;
  /** Positive values fan the finger toward the pinky side. */
  spread: number;
  /** Which way the finger folds. Defaults to 1. */
  dir?: 1 | -1;
}

interface PoseSpec {
  thumb: FingerPose;
  index: FingerPose;
  middle: FingerPose;
  ring: FingerPose;
  pinky: FingerPose;
}

const f = (curl: number, spread = 0, dir: 1 | -1 = 1): FingerPose => ({ curl, spread, dir });

const POSES: Record<GestureId | 'idle', PoseSpec> = {
  idle: {
    thumb: f(26, -8),
    index: f(36, 6),
    middle: f(42, 2),
    ring: f(46, -3),
    pinky: f(50, -9),
  },
  open_palm: {
    thumb: f(22, -20),
    index: f(4, 13),
    middle: f(6, 4),
    ring: f(8, -4),
    pinky: f(10, -14),
  },
  peace: {
    thumb: f(96, 4),
    index: f(4, 15),
    middle: f(6, -13),
    ring: f(152, -2),
    pinky: f(162, -6),
  },
  finger_heart: {
    // Thumb and index fold toward each other; their tips cross high over the palm.
    thumb: f(90, 0, 1),
    index: f(80, 0, -1),
    middle: f(158, 0),
    ring: f(164, -4),
    pinky: f(168, -8),
  },
  ily: {
    thumb: f(24, -16),
    index: f(6, 10),
    middle: f(158, 2),
    ring: f(164, -2),
    pinky: f(10, -14),
  },
  thumbs_up: {
    thumb: f(16, 8),
    index: f(152, 4),
    middle: f(158, 2),
    ring: f(162, -2),
    pinky: f(166, -6),
  },
  two_hand_heart: {
    // Thumbs fold all the way across so the two hands meet as a closed heart.
    thumb: f(185, 10),
    index: f(44, 14),
    middle: f(48, 8),
    ring: f(52, 2),
    pinky: f(58, -4),
  },
};

function buildRig(pose: PoseSpec): Point3D[] {
  // Index 0 is the wrist. Each finger appends exactly four landmarks.
  const points: Point3D[] = [{ x: 0, y: 0, z: 0 }];

  for (const id of FINGER_ORDER) {
    const spec = FINGERS[id];
    const fp = pose[id];
    let [x, y] = spec.base;
    points.push({ x, y, z: 0 });

    for (let i = 0; i < 3; i++) {
      const angle = spec.neutral + fp.spread + fp.curl * CUMULATIVE_BEND[i] * (fp.dir ?? 1);
      const rad = (angle * Math.PI) / 180;
      x += Math.cos(rad) * spec.bones[i];
      y += Math.sin(rad) * spec.bones[i];
      points.push({ x, y, z: 0 });
    }
  }

  return points;
}

const RIGS: Record<GestureId | 'idle', Point3D[]> = {
  idle: buildRig(POSES.idle),
  open_palm: buildRig(POSES.open_palm),
  peace: buildRig(POSES.peace),
  finger_heart: buildRig(POSES.finger_heart),
  ily: buildRig(POSES.ily),
  thumbs_up: buildRig(POSES.thumbs_up),
  two_hand_heart: buildRig(POSES.two_hand_heart),
};

function placeRig(
  rig: Point3D[],
  center: Vec,
  rotationDeg: number,
  scale: number
): Point3D[] {
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const pt of rig) {
    minX = Math.min(minX, pt.x);
    maxX = Math.max(maxX, pt.x);
    minY = Math.min(minY, pt.y);
    maxY = Math.max(maxY, pt.y);
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  return rig.map((pt) => {
    const x = (pt.x - cx) * scale;
    const y = (pt.y - cy) * scale;
    return {
      x: center[0] + x * cos - y * sin,
      y: center[1] + x * sin + y * cos,
      z: pt.z,
    };
  });
}

const FRAMING: Record<GestureId | 'idle', { scale: number; rotation: number; center: Vec }> = {
  idle: { scale: 0.66, rotation: -2, center: [0.5, 0.52] },
  open_palm: { scale: 0.64, rotation: 0, center: [0.5, 0.5] },
  peace: { scale: 0.64, rotation: 0, center: [0.5, 0.5] },
  finger_heart: { scale: 0.58, rotation: 0, center: [0.48, 0.5] },
  ily: { scale: 0.56, rotation: 0, center: [0.48, 0.5] },
  thumbs_up: { scale: 0.58, rotation: 0, center: [0.53, 0.5] },
  two_hand_heart: { scale: 0.6, rotation: 14, center: [0.5, 0.52] },
};

/** Mirror a hand-local rig across the palm so the right hand faces the left. */
function mirrorRig(rig: Point3D[]): Point3D[] {
  return rig.map((pt) => ({ x: -pt.x, y: pt.y, z: pt.z }));
}

export function getPoseHands(gesture: GestureId | null): Point3D[][] {
  const key = gesture ?? 'idle';
  const framing = FRAMING[key];

  if (gesture === 'two_hand_heart') {
    const rig = RIGS.two_hand_heart;
    return [
      placeRig(rig, [0.5 - 0.12, framing.center[1]], -framing.rotation, framing.scale),
      placeRig(mirrorRig(rig), [0.5 - 0.12, framing.center[1]], -framing.rotation, framing.scale),
    ];
  }

  return [placeRig(RIGS[key], framing.center, framing.rotation, framing.scale)];
}

/** Per-frame tween toward the target pose with a slow idle breathing motion. */
export function easeHands(
  current: Point3D[][],
  target: Point3D[][],
  alpha: number,
  timeSec: number
): Point3D[][] {
  const swayX = Math.sin(timeSec * 1.15) * 0.004;
  const swayY = Math.cos(timeSec * 0.95) * 0.004;
  const breathe = 1 + Math.sin(timeSec * 0.8) * 0.005;

  const output: Point3D[][] = [];
  for (let h = 0; h < target.length; h++) {
    const targetHand = target[h];
    const prevHand =
      current[h] && current[h].length === targetHand.length ? current[h] : null;

    const hand = targetHand.map((pt, i) => {
      const prev = prevHand?.[i];
      if (!prev) return { x: pt.x, y: pt.y, z: pt.z };
      return {
        x: prev.x + (pt.x - prev.x) * alpha,
        y: prev.y + (pt.y - prev.y) * alpha,
        z: prev.z + (pt.z - prev.z) * alpha,
      };
    });

    const center = hand[9];
    output.push(
      hand.map((pt) => ({
        x: center.x + (pt.x - center.x) * breathe + swayX,
        y: center.y + (pt.y - center.y) * breathe + swayY,
        z: pt.z,
      }))
    );
  }

  return output;
}

export { buildRig, POSES };
