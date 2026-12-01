import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Camera,
  CameraOff,
  Check,
  Download,
  Hand,
  Info,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GESTURE_DEFINITIONS, GESTURE_ORDER } from '../data/project';
import { CameraFilter, GestureId, Point3D } from '../types';
import {
  downloadSnapshot,
  drawHandsOverlay,
  drawInstrumentBackdrop,
  getFilterCss,
} from '../utils/canvasRenderer';
import { classifyLandmarks, GestureStabilizer } from '../utils/gestureClassifier';
import { createHandsDetector, MediaPipeHandsInstance } from '../utils/mediapipeLoader';
import { ParticleSystem } from '../utils/particles';
import { easeHands, getPoseHands } from '../utils/handRig';
import { soundEngine } from '../utils/sound';

type StageMode = 'idle' | 'camera' | 'simulator';
type PermissionState = 'idle' | 'requesting' | 'granted' | 'denied' | 'unsupported' | 'error';

const HOLD_MS = 850;
const SIMULATOR_HOLD_MS = 650;
const SIMULATOR_LOOP_MS = 4200;

const FILTERS: { id: CameraFilter; label: string }[] = [
  { id: 'natural', label: 'Natural' },
  { id: 'warm_film', label: 'Warm' },
  { id: 'mono', label: 'Mono' },
];

interface GestureStageProps {
  discovered: GestureId[];
  onDiscover: (gesture: GestureId) => void;
  selectedGesture: GestureId | null;
  onSelectGesture: (gesture: GestureId | null) => void;
}

export const GestureStage: React.FC<GestureStageProps> = ({
  discovered,
  onDiscover,
  selectedGesture,
  onSelectGesture,
}) => {
  const [mode, setMode] = useState<StageMode>('simulator');
  const [permission, setPermission] = useState<PermissionState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loadingModel, setLoadingModel] = useState(false);
  const [filter, setFilter] = useState<CameraFilter>('natural');
  const [muted, setMuted] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  const [savedToast, setSavedToast] = useState(false);
  const [live, setLive] = useState<{
    gesture: GestureId | null;
    progress: number;
    hands: number;
    fps: number;
  }>({ gesture: null, progress: 0, hands: 0, fps: 0 });

  // The simulator default pose: start on the first gesture so visitors see a hand.
  const [simGesture, setSimGesture] = useState<GestureId | null>(selectedGesture ?? 'open_palm');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<MediaPipeHandsInstance | null>(null);
  const cameraHandsRef = useRef<Point3D[][]>([]);
  const sendingFrameRef = useRef(false);

  const simGestureRef = useRef<GestureId | null>(simGesture);
  const modeRef = useRef<StageMode>(mode);
  const particleRef = useRef(new ParticleSystem());
  const stabilizerRef = useRef(new GestureStabilizer());
  const discoveredRef = useRef(new Set(discovered));
  const callbacksRef = useRef({ onDiscover, onSelectGesture });

  const holdRef = useRef<{ gesture: GestureId | null; startedAt: number; fired: boolean }>({
    gesture: null,
    startedAt: 0,
    fired: false,
  });

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    simGestureRef.current = simGesture;
  }, [simGesture]);

  useEffect(() => {
    discoveredRef.current = new Set(discovered);
  }, [discovered]);

  useEffect(() => {
    callbacksRef.current = { onDiscover, onSelectGesture };
  }, [onDiscover, onSelectGesture]);

  // Reflect the spec-card selection into the simulator.
  useEffect(() => {
    if (selectedGesture && mode === 'simulator') {
      setSimGesture(selectedGesture);
    }
  }, [selectedGesture, mode]);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    cameraHandsRef.current = [];
    stabilizerRef.current.reset();
    holdRef.current = { gesture: null, startedAt: 0, fired: false };
  }, []);

  const startCamera = useCallback(async () => {
    setErrorMessage(null);
    setPermission('requesting');
    setLoadingModel(true);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('This browser does not expose a camera API. Use the simulator instead.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }

      if (!detectorRef.current) {
        detectorRef.current = await createHandsDetector((results) => {
          const hands = results.multiHandLandmarks ?? [];
          // Mirror x so landmarks line up with the mirrored selfie preview.
          cameraHandsRef.current = hands.map((hand) =>
            hand.map((point) => ({ x: 1 - point.x, y: point.y, z: point.z }))
          );
        });
      }

      setPermission('granted');
      setMode('camera');
      setLoadingModel(false);
    } catch (err) {
      setLoadingModel(false);
      stopStream();

      const denied =
        err instanceof DOMException && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
      const missing = err instanceof DOMException && err.name === 'NotFoundError';

      setPermission(denied ? 'denied' : missing ? 'unsupported' : 'error');
      setErrorMessage(
        denied
          ? 'Camera access was blocked. Allow camera permission for this site in your browser settings, or keep exploring with the simulator.'
          : missing
            ? 'No camera was detected on this device. The simulator below runs the same classifier.'
            : err instanceof Error
              ? err.message
              : 'The camera could not be started.'
      );
      setMode('simulator');
    }
  }, [stopStream]);

  const stopCamera = useCallback(() => {
    stopStream();
    setMode('simulator');
    setPermission('idle');
    setSimGesture(selectedGesture ?? 'open_palm');
  }, [stopStream, selectedGesture]);

  useEffect(() => {
    return () => {
      stopStream();
      detectorRef.current?.close().catch(() => {});
      detectorRef.current = null;
    };
  }, [stopStream]);

  // Simulator autoplay: cycle through gestures to demonstrate the classifier.
  useEffect(() => {
    if (mode !== 'simulator' || !autoPlay) return;
    const interval = window.setInterval(() => {
      setSimGesture((current) => {
        const index = current ? GESTURE_ORDER.indexOf(current) : -1;
        return GESTURE_ORDER[(index + 1) % GESTURE_ORDER.length];
      });
    }, SIMULATOR_LOOP_MS);
    return () => window.clearInterval(interval);
  }, [mode, autoPlay]);

  // Render + inference loop.
  useEffect(() => {
    let rafId = 0;
    let simHands = getPoseHands(simGestureRef.current);
    let lastPush = 0;
    let lastFrame = performance.now();
    let smoothedFps = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, rect.width, rect.height);

      const dt = now - lastFrame;
      lastFrame = now;

      let hands: Point3D[][] = [];
      const currentMode = modeRef.current;

      if (currentMode === 'camera') {
        const video = videoRef.current;
        const detector = detectorRef.current;
        if (video && detector && video.readyState >= 2 && !sendingFrameRef.current) {
          sendingFrameRef.current = true;
          detector
            .send({ image: video })
            .catch(() => {})
            .finally(() => {
              sendingFrameRef.current = false;
            });
        }
        hands = cameraHandsRef.current;
      } else {
        drawInstrumentBackdrop(ctx, rect.width, rect.height, now / 1000);
        const target = getPoseHands(simGestureRef.current);
        simHands = easeHands(simHands, target, 0.13, now / 1000);
        hands = simHands;
      }

      const detection = classifyLandmarks(hands);
      const stable = stabilizerRef.current.push(detection.gesture);

      const hold = holdRef.current;
      let progress = 0;

      if (stable) {
        if (hold.gesture !== stable) {
          hold.gesture = stable;
          hold.startedAt = now;
          hold.fired = false;
          if (!discoveredRef.current.has(stable)) soundEngine.playSoftTick();
        } else {
          const holdMs = currentMode === 'simulator' ? SIMULATOR_HOLD_MS : HOLD_MS;
          progress = Math.min(1, (now - hold.startedAt) / holdMs);

          if (detection.anchor && currentMode === 'camera') {
            particleRef.current.emitTrail(
              detection.anchor.x,
              detection.anchor.y,
              rect.width,
              rect.height
            );
          }

          if (progress >= 1 && !hold.fired) {
            hold.fired = true;
            const anchor = detection.anchor ?? { x: 0.5, y: 0.5 };
            particleRef.current.burst(anchor.x, anchor.y, rect.width, rect.height, 24);

            const already = discoveredRef.current.has(stable);
            const step = GESTURE_ORDER.indexOf(stable);
            if (already) {
              soundEngine.playConfirm(step);
              callbacksRef.current.onSelectGesture(stable);
            } else {
              soundEngine.playConfirm(step);
              callbacksRef.current.onDiscover(stable);
            }
          }
        }
      } else {
        hold.gesture = null;
        hold.startedAt = 0;
        hold.fired = false;
      }

      drawHandsOverlay(ctx, hands, rect.width, rect.height, {
        gesture: stable,
        holdProgress: progress,
        anchor: detection.anchor,
        isUnlocked: stable ? discoveredRef.current.has(stable) : false,
        showBrackets: currentMode === 'camera' || stable === null,
      });

      particleRef.current.updateAndDraw(ctx);
      ctx.restore();

      if (dt > 0) {
        const fps = 1000 / dt;
        smoothedFps = smoothedFps === 0 ? fps : smoothedFps * 0.9 + fps * 0.1;
      }

      if (now - lastPush > 90) {
        lastPush = now;
        setLive((prev) => {
          const next = {
            gesture: stable,
            progress,
            hands: hands.length,
            fps: Math.round(Math.min(smoothedFps, 120)),
          };
          if (
            prev.gesture === next.gesture &&
            Math.abs(prev.progress - next.progress) < 0.03 &&
            prev.hands === next.hands &&
            Math.abs(prev.fps - next.fps) < 3
          ) {
            return prev;
          }
          return next;
        });
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const toggleMute = () => {
    const next = !muted;
    soundEngine.muted = next;
    setMuted(next);
  };

  const handleSnapshot = () => {
    downloadSnapshot({
      videoEl: videoRef.current,
      overlayCanvas: canvasRef.current,
      isSimulator: mode !== 'camera',
      filter,
      gesture: live.gesture,
      mode: mode === 'camera' ? 'camera' : 'simulator',
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2200);
  };

  const pickSimulatorGesture = (gesture: GestureId) => {
    setAutoPlay(false);
    setSimGesture(gesture);
    onSelectGesture(gesture);
  };

  const currentDef = live.gesture ? GESTURE_DEFINITIONS[live.gesture] : null;
  const isEmbedded = typeof window !== 'undefined' && window.self !== window.top;
  const activeSimGesture = mode === 'simulator' ? simGesture : null;
  const activeFilter = FILTERS.find((f) => f.id === filter) ?? FILTERS[0];

  return (
    <div className="instrument overflow-hidden rounded-2xl border border-[var(--panel-line)] bg-[var(--panel)] text-[var(--panel-ink)] shadow-[0_30px_80px_-40px_rgba(11,12,13,0.55)]">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--panel-line)] px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex items-center gap-1.5 font-mono-ui text-[10px] uppercase tracking-[0.16em] text-[var(--panel-ink-2)]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                mode === 'camera'
                  ? 'bg-[var(--live)] shadow-[0_0_8px_rgba(61,220,151,0.7)]'
                  : 'bg-[var(--panel-ink-2)]'
              }`}
            />
            {mode === 'camera' ? 'Live camera' : 'Simulator'}
          </span>
          <span className="hidden h-3 w-px bg-[var(--panel-line)] sm:block" />
          <span className="hidden truncate font-mono-ui text-[10px] uppercase tracking-[0.16em] text-[var(--panel-ink-2)] sm:block">
            {mode === 'camera'
              ? live.hands === 0
                ? 'Show your hand'
                : `${live.hands} hand${live.hands > 1 ? 's' : ''} tracked`
              : 'No camera needed'}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleMute}
            className="instrument-icon"
            aria-label={muted ? 'Unmute feedback' : 'Mute feedback'}
            title={muted ? 'Unmute feedback' : 'Mute feedback'}
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={handleSnapshot}
            className="instrument-icon"
            aria-label="Download a capture card"
            title="Download a capture card"
          >
            {savedToast ? <Check className="h-3.5 w-3.5 text-[var(--live)]" /> : <Download className="h-3.5 w-3.5" />}
          </button>

          {mode === 'camera' && (
            <button
              type="button"
              onClick={() => setFilter(FILTERS[(FILTERS.findIndex((f) => f.id === filter) + 1) % FILTERS.length].id)}
              className="instrument-icon w-auto px-2.5 font-mono-ui text-[10px] uppercase tracking-[0.1em]"
              title="Cycle camera tone"
            >
              {activeFilter.label}
            </button>
          )}

          {mode === 'camera' ? (
            <button type="button" onClick={stopCamera} className="instrument-icon w-auto gap-1.5 px-2.5">
              <CameraOff className="h-3.5 w-3.5" />
              <span className="font-mono-ui text-[10px] uppercase tracking-[0.1em]">Stop</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startCamera}
              className="inline-flex items-center gap-1.5 rounded-md bg-[var(--signal)] px-2.5 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-[#3f6bf0]"
              disabled={permission === 'requesting'}
            >
              <Camera className="h-3.5 w-3.5" />
              {permission === 'requesting' ? 'Starting…' : 'Use camera'}
            </button>
          )}
        </div>
      </div>

      {/* Viewport */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--panel)] sm:aspect-[16/10]">
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            mode === 'camera' && !loadingModel ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ filter: getFilterCss(filter), transform: 'scaleX(-1)' }}
        />

        {mode === 'camera' && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, transparent 55%, rgba(11,12,13,0.55) 100%)',
            }}
          />
        )}

        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

        {/* Frame status chip (top-left inside viewport) */}
        <div className="pointer-events-none absolute left-4 top-4 z-10 flex items-center gap-2">
          <span className="rounded border border-[var(--panel-line)] bg-[rgba(11,12,13,0.75)] px-2 py-1 font-mono-ui text-[10px] uppercase tracking-[0.12em] text-[var(--panel-ink-2)] backdrop-blur">
            {mode === 'camera' ? `${live.fps || '—'} FPS` : 'SYNTHETIC INPUT'}
          </span>
          {currentDef && (
            <span className="rounded border border-[rgba(77,124,255,0.5)] bg-[rgba(77,124,255,0.16)] px-2 py-1 font-mono-ui text-[10px] uppercase tracking-[0.12em] text-[#b9caff] backdrop-blur">
              {currentDef.label}
            </span>
          )}
        </div>

        {/* Loading */}
        {loadingModel && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[rgba(11,12,13,0.85)] backdrop-blur-sm">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--panel-line)] border-t-[var(--signal)]" />
            <p className="text-sm text-[var(--panel-ink)]">Loading the landmark model…</p>
            <p className="font-mono-ui text-[10px] uppercase tracking-[0.14em] text-[var(--panel-ink-2)]">
              WebAssembly · runs locally
            </p>
          </div>
        )}

        {/* Camera error / denied state */}
        {errorMessage && mode !== 'camera' && (
          <div className="absolute left-4 right-4 top-14 z-20 flex items-start gap-3 rounded-lg border border-[rgba(255,176,102,0.35)] bg-[rgba(40,28,14,0.92)] px-3.5 py-3 backdrop-blur">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#ffb066]" />
            <div className="min-w-0">
              <p className="text-[13px] leading-snug text-[#ffe4c7]">{errorMessage}</p>
              {isEmbedded && (
                <button
                  type="button"
                  onClick={() => window.open(window.location.href, '_blank', 'noopener,noreferrer')}
                  className="mt-1.5 inline-flex items-center gap-1 font-mono-ui text-[10px] uppercase tracking-[0.1em] text-[#ffb066] underline underline-offset-4"
                >
                  Open in a new tab <ArrowUpRight className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Simulator hint */}
        {mode === 'simulator' && !errorMessage && (
          <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded border border-[var(--panel-line)] bg-[rgba(11,12,13,0.72)] px-2 py-1 font-mono-ui text-[10px] uppercase tracking-[0.12em] text-[var(--panel-ink-2)] backdrop-blur">
              <Info className="h-3 w-3" />
              Scripted landmarks · same classifier
            </span>
            <span className="hidden rounded border border-[var(--panel-line)] bg-[rgba(11,12,13,0.72)] px-2 py-1 font-mono-ui text-[10px] uppercase tracking-[0.12em] text-[var(--panel-ink-2)] backdrop-blur sm:inline">
              {activeSimGesture ? `${Math.round(live.progress * 100)}% hold` : 'Idle pose'}
            </span>
          </div>
        )}
      </div>

      {/* Readout */}
      <div className="grid grid-cols-2 gap-px border-t border-[var(--panel-line)] bg-[var(--panel-line)] sm:grid-cols-4">
        <div className="bg-[var(--panel-raised)] px-4 py-3">
          <p className="instrument-label">Gesture</p>
          <p className="mt-1 truncate font-mono-ui text-[13px] text-[var(--panel-ink)]">
            {currentDef ? currentDef.label : '—'}
          </p>
        </div>
        <div className="bg-[var(--panel-raised)] px-4 py-3">
          <p className="instrument-label">Confidence</p>
          <p className="mt-1 font-mono-ui text-[13px] text-[var(--panel-ink)]">
            {currentDef ? `${Math.round(currentDef.confidence * 100)}%` : '—'}
          </p>
        </div>
        <div className="bg-[var(--panel-raised)] px-4 py-3">
          <p className="instrument-label">Hands</p>
          <p className="mt-1 font-mono-ui text-[13px] text-[var(--panel-ink)]">
            {String(live.hands).padStart(2, '0')}
          </p>
        </div>
        <div className="bg-[var(--panel-raised)] px-4 py-3">
          <p className="instrument-label">Hold</p>
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--panel-line)]">
              <div
                className="h-full rounded-full bg-[var(--signal)] transition-[width] duration-100"
                style={{ width: `${Math.round(live.progress * 100)}%` }}
              />
            </div>
            <span className="font-mono-ui text-[11px] text-[var(--panel-ink-2)]">
              {Math.round(live.progress * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Control strip */}
      <div className="flex flex-col gap-3 border-t border-[var(--panel-line)] px-4 py-3.5">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono-ui text-[10px] uppercase tracking-[0.14em] text-[var(--panel-ink-2)]">
            {mode === 'simulator' ? 'Pose the rig' : 'Hold a gesture steady'}
          </p>
          {mode === 'simulator' && (
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded px-1.5 py-1 font-mono-ui text-[10px] uppercase tracking-[0.12em] text-[var(--panel-ink-2)] transition-colors hover:text-[var(--panel-ink)]"
            >
              {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {autoPlay ? 'Pause tour' : 'Auto tour'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {GESTURE_ORDER.map((id) => {
            const def = GESTURE_DEFINITIONS[id];
            const isActive = activeSimGesture === id || live.gesture === id;
            const isDone = discovered.includes(id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => pickSimulatorGesture(id)}
                className={`group flex items-center justify-between gap-1 rounded-md border px-2.5 py-2 text-left transition-colors ${
                  isActive
                    ? 'border-[var(--signal)] bg-[rgba(77,124,255,0.14)] text-[var(--panel-ink)]'
                    : 'border-[var(--panel-line)] bg-[rgba(245,244,240,0.03)] text-[var(--panel-ink-2)] hover:border-[rgba(245,244,240,0.28)] hover:text-[var(--panel-ink)]'
                }`}
              >
                <span className="flex min-w-0 flex-col">
                  <span className="font-mono-ui text-[9px] uppercase tracking-[0.12em] opacity-60">
                    {def.order}
                  </span>
                  <span className="truncate text-[11.5px] leading-tight">{def.label}</span>
                </span>
                {isDone && (
                  <Check
                    className={`h-3 w-3 shrink-0 ${isActive ? 'text-[var(--signal)]' : 'text-[var(--live)]'}`}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-[var(--panel-ink-2)]">
            <Hand className="h-3.5 w-3.5" />
            {mode === 'simulator'
              ? 'Pick a pose above, or turn on the camera to use your own hand.'
              : 'Nothing is recorded or uploaded — the stream stays in this tab.'}
          </p>
          <span className="font-mono-ui text-[10px] uppercase tracking-[0.12em] text-[var(--panel-ink-2)]">
            {discovered.length}/6 discovered
          </span>
        </div>
      </div>
    </div>
  );
};
