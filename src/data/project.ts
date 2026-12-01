import { GestureDefinition, GestureId } from '../types';

export const GESTURE_ORDER: GestureId[] = [
  'open_palm',
  'peace',
  'finger_heart',
  'ily',
  'thumbs_up',
  'two_hand_heart',
];

export const GESTURE_DEFINITIONS: Record<GestureId, GestureDefinition> = {
  open_palm: {
    id: 'open_palm',
    order: '01',
    label: 'Open palm',
    category: 'Single hand',
    hint: 'Hold your hand up like a wave, palm to the camera.',
    description:
      'The widest hand pose in the set — every finger extended and separated from its neighbours.',
    criteria: [
      'All four fingers extended from the wrist',
      'PIP joint angle above 136°',
      'Thumb tip displaced ≥ 0.55 palm widths from the middle MCP',
      'Fingertip span ≥ 0.52 palm widths',
    ],
    confidence: 0.95,
  },
  peace: {
    id: 'peace',
    order: '02',
    label: 'Peace sign',
    category: 'Single hand',
    hint: 'Two fingers up in a clean V, ring and pinky curled in.',
    description:
      'A clear two-finger split that tests whether the classifier can separate adjacent extended fingers.',
    criteria: [
      'Index and middle extended',
      'Ring and pinky curled',
      'Index-to-middle tip spread above 0.18 palm widths',
    ],
    confidence: 0.94,
  },
  finger_heart: {
    id: 'finger_heart',
    order: '03',
    label: 'Finger heart',
    category: 'Single hand',
    hint: 'Cross your thumb and index fingertips, other fingers curled.',
    description:
      'The smallest and fussiest gesture: a pinch that lives in a few centimetres of screen space.',
    criteria: [
      'Middle, ring and pinky curled',
      'Thumb-to-index pinch below 0.7 palm widths',
      'Pinched tips above the curled middle knuckle',
      'Both tips reach ≥ 0.8 palm widths from the wrist',
    ],
    confidence: 0.91,
  },
  ily: {
    id: 'ily',
    order: '04',
    label: 'I-love-you sign',
    category: 'Single hand',
    hint: 'Thumb, index and pinky out — middle and ring folded down.',
    description:
      'Three non-adjacent extended fingers, which makes it the most distinctive pose in the set.',
    criteria: [
      'Thumb, index and pinky extended',
      'Middle and ring curled',
      'Thumb tip clears both the middle and ring MCP joints',
    ],
    confidence: 0.93,
  },
  thumbs_up: {
    id: 'thumbs_up',
    order: '05',
    label: 'Thumbs up',
    category: 'Single hand',
    hint: 'Fist with the thumb pointing straight up.',
    description:
      'A rotation-sensitive pose — the whole hand has to be oriented so the thumb points upward.',
    criteria: [
      'All four fingers curled',
      'Thumb IP angle above 134°',
      'Thumb tip above the index MCP by 0.08 palm widths',
      'Thumb tip-to-pinky MCP distance ≥ 0.64 palm widths',
    ],
    confidence: 0.92,
  },
  two_hand_heart: {
    id: 'two_hand_heart',
    order: '06',
    label: 'Two-hand heart',
    category: 'Two hands',
    hint: 'Curve both hands to meet at the top, thumbs touching below.',
    description:
      'The only two-hand gesture. It validates cross-hand reasoning rather than single-hand pose matching.',
    criteria: [
      'Two distinct palms, at least 0.3 palm widths apart',
      'Matching fingertips within 1.48 palm widths',
      'Thumb midpoint below the fingertip midpoint',
      'Knuckles spread wider than 0.42 palm widths',
    ],
    confidence: 0.94,
  },
};

export const PROJECT = {
  author: 'Zaichi234509',
  authorRole: 'Front-end developer · computer vision experiments',
  title: 'Hand Gesture Recognition',
  year: '2026',
  status: 'Live, in-browser demo',
  role: 'Design & engineering — solo project',
  stack: 'React · TypeScript · MediaPipe · Vite',
  repoUrl: 'https://github.com/Zaichi234509/hand-gesture',
  profileUrl: 'https://github.com/Zaichi234509',
} as const;

export const HERO_STATS = [
  { value: '06', label: 'Recognized gestures' },
  { value: '21', label: 'Landmarks per hand' },
  { value: '02', label: 'Hands at once' },
  { value: '0 B', label: 'Video uploaded' },
] as const;

export const PIPELINE_STEPS = [
  {
    index: '01',
    title: 'Capture',
    summary: 'A getUserMedia stream is mirrored into a video element — no frames leave the tab.',
    detail: 'getUserMedia · 1280×720 ideal',
  },
  {
    index: '02',
    title: 'Detect',
    summary:
      'MediaPipe Hands, compiled to WebAssembly, returns 21 normalized landmarks per hand at three levels of depth.',
    detail: 'MediaPipe Hands · WASM · up to 2 hands',
  },
  {
    index: '03',
    title: 'Classify',
    summary:
      'Finger extension, joint angles and inter-fingertip distances are converted into palm-relative ratios, then matched against six rule sets.',
    detail: 'Rule-based geometry · palm-normalized',
  },
  {
    index: '04',
    title: 'Stabilize',
    summary:
      'A seven-frame majority vote removes flicker, so a gesture has to be genuinely held before it counts.',
    detail: '7-frame window · 4 votes to confirm',
  },
  {
    index: '05',
    title: 'Render',
    summary:
      'Bones, joints and hold progress are drawn to a device-pixel-ratio-aware Canvas 2D overlay above the video.',
    detail: 'Canvas 2D · DPR capped at 2×',
  },
  {
    index: '06',
    title: 'Fallback',
    summary:
      'No camera, no problem: a scripted 21-point hand model animates between poses so every feature stays inspectable.',
    detail: 'Interpolated landmark simulator',
  },
] as const;

export const ENGINEERING_PRINCIPLES = [
  {
    index: '01',
    title: 'Privacy is architecture, not a setting',
    body: 'The camera stream is consumed by a local detector and a local canvas. There is no upload path in the codebase, so there is nothing to opt out of. That constraint also makes the demo dramatically faster to try.',
  },
  {
    index: '02',
    title: 'Geometry before machine learning',
    body: 'A custom classifier reads ratios between joints instead of training a second model. It is inspectable, tiny, and every threshold in the specification cards below maps to one line of code you can read.',
  },
  {
    index: '03',
    title: 'Stabilize, then celebrate',
    body: 'Raw per-frame predictions are noisy by nature. A seven-frame majority vote plus an 850 ms hold removes false positives, so feedback fires only when the user has deliberately held a pose.',
  },
  {
    index: '04',
    title: 'Every state is designed',
    body: 'Permission denied, no camera, model loading and unsupported browsers each get an explicit, useful state — including the simulator that keeps the whole experience playable without hardware.',
  },
] as const;

export const SPEC_TABLE = [
  ['Landmark model', 'MediaPipe Hands (WASM)'],
  ['Points per hand', '21 · normalized x / y / z'],
  ['Classifier', 'Rule-based geometry'],
  ['Stabilization', '7-frame majority vote'],
  ['Hold to confirm', '850 ms'],
  ['Overlay', 'Canvas 2D · DPR ≤ 2'],
  ['Fallback', 'Scripted landmark simulator'],
  ['Data leaving device', 'None'],
] as const;

export const STACK = [
  'React 19',
  'TypeScript',
  'Vite',
  'Tailwind CSS v4',
  'MediaPipe Hands',
  'Canvas 2D',
  'Web Audio',
] as const;

export const LIMITATIONS = [
  'Sideways or back-facing hands can satisfy the same ratios as their front-facing twins.',
  'Very small hands in frame fall below the palm-width thresholds and read as no gesture.',
  'The two-hand heart is deliberately strict; loose arches are rejected instead of guessed.',
] as const;
