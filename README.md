# Hand Gesture Recognition

A real-time, in-browser hand gesture recognizer built as an interactive project page.

Six hand gestures are classified live from a webcam using MediaPipe's 21-point hand landmarks
and a custom geometry-based classifier — the webcam stream, the model and the canvas overlay
all stay on the device. No frames are uploaded anywhere.

**Live demo:** run the project locally (see below) and open the page. Camera not available? The
built-in simulator poses the same 21 landmarks and feeds them through the identical classifier.

## What it recognizes

| # | Gesture | Type | How |
|---|---------|------|-----|
| 01 | Open palm | Single hand | All four fingers and thumb extended |
| 02 | Peace sign | Single hand | Index + middle extended, ring + pinky curled |
| 03 | Finger heart | Single hand | Thumb and index tips pinched high over the palm |
| 04 | I-love-you sign | Single hand | Thumb, index and pinky extended |
| 05 | Thumbs up | Single hand | Fist with the thumb pointing up |
| 06 | Two-hand heart | Two hands | Mirrored hands arching together |

## The pipeline

1. **Capture** — `getUserMedia` 1280×720 stream, mirrored into a video element.
2. **Detect** — MediaPipe Hands (WebAssembly) returns 21 normalized landmarks per hand.
3. **Classify** — a rule-based classifier measures finger extension, joint angles and
   palm-relative distances (`src/utils/gestureClassifier.ts`).
4. **Stabilize** — a 7-frame majority vote removes flicker; a gesture must be held ~850 ms.
5. **Render** — a DPR-aware Canvas 2D overlay draws bones, joints and hold progress.
6. **Fallback** — a procedural 21-point hand rig (`src/utils/handRig.ts`) animates between
   poses so the demo works without a camera.

## Project structure

```
src/
  components/        page sections (hero, stage, spec cards, process, notes)
  data/project.ts    gesture definitions, pipeline copy, model card
  utils/
    gestureClassifier.ts   the classifier + stabilizer
    handRig.ts             procedural landmark simulator
    canvasRenderer.ts      overlay drawing + capture export
    mediapipeLoader.ts     lazy WASM loader
    particles.ts           signal feedback
    sound.ts               Web Audio feedback
```

## Running locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · MediaPipe Hands · Canvas 2D · Web Audio

## Privacy

The camera stream is consumed locally by the detector and drawn to a local canvas. There is no
upload path in this codebase, and no analytics or third-party scripts are loaded at runtime.

—

Built by [Zaichi234509](https://github.com/Zaichi234509).
