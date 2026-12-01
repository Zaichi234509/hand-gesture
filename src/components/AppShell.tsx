import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { GESTURE_ORDER, PROJECT } from '../data/project';
import { GestureId } from '../types';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { GestureStage } from './GestureStage';
import { GestureLibrary } from './GestureLibrary';
import { Hero } from './Hero';
import { NotesSection } from './NotesSection';
import { ProcessSection } from './ProcessSection';
import { SiteHeader } from './SiteHeader';
import { soundEngine } from '../utils/sound';

const DISCOVERED_KEY = 'hgr:discovered:v2';

function loadDiscovered(): GestureId[] {
  try {
    const raw = localStorage.getItem(DISCOVERED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return GESTURE_ORDER.filter((id) => parsed.includes(id));
  } catch {
    return [];
  }
}

export const AppShell: React.FC = () => {
  const [discovered, setDiscovered] = useState<GestureId[]>(() => loadDiscovered());
  const [selected, setSelected] = useState<GestureId | null>(null);
  const demoRef = useRef<HTMLDivElement | null>(null);

  useScrollReveal();

  useEffect(() => {
    try {
      localStorage.setItem(DISCOVERED_KEY, JSON.stringify(discovered));
    } catch {
      // storage may be unavailable; discovery is a nicety, not a requirement
    }
  }, [discovered]);

  const handleDiscover = useCallback((gesture: GestureId) => {
    setDiscovered((prev) => {
      if (prev.includes(gesture)) return prev;
      return [...prev, gesture];
    });
    setSelected(gesture);
  }, []);

  const handleSelect = useCallback((gesture: GestureId | null) => {
    setSelected(gesture);
  }, []);

  const scrollToDemo = useCallback(() => {
    demoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSelectFromCard = useCallback(
    (gesture: GestureId) => {
      setSelected(gesture);
      scrollToDemo();
    },
    [scrollToDemo]
  );

  const handleReset = useCallback(() => {
    setDiscovered([]);
    setSelected(null);
  }, []);

  const allFound = discovered.length === GESTURE_ORDER.length;

  useEffect(() => {
    if (allFound) soundEngine.playComplete();
  }, [allFound]);

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)]">
      <a
        href="#demo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[var(--ink)] focus:px-4 focus:py-2 focus:text-sm focus:text-[var(--canvas)]"
      >
        Skip to the interactive demo
      </a>

      <SiteHeader />

      <main>
        <Hero onTryDemo={scrollToDemo} />

        {/* ---------- Interactive demo ---------- */}
        <section
          id="demo"
          ref={demoRef}
          className="scroll-mt-20 border-t border-[var(--line)] py-14 sm:py-20"
        >
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="eyebrow">01 — Live demo</p>
                <h2 className="font-display mt-3 max-w-[20ch] text-[38px] leading-[0.98] tracking-[-0.015em] text-[var(--ink)] sm:text-[52px]">
                  Put a hand in front of the camera
                </h2>
              </div>
              <div className="max-w-[46ch] lg:pb-1.5">
                <p className="text-[13.5px] leading-relaxed text-[var(--ink-2)]">
                  The webcam pipeline runs entirely in your browser. No camera? The simulator poses
                  the same 21 landmarks and feeds them through the identical classifier, so every
                  gesture can still be reproduced.
                </p>
                <p className="mt-2 inline-flex items-center gap-1.5 font-mono-ui text-[10px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
                  {allFound
                    ? 'All six gestures demonstrated'
                    : `${discovered.length} of 6 gestures demonstrated`}
                </p>
              </div>
            </div>

            <div className="mt-8">
              <GestureStage
                discovered={discovered}
                onDiscover={handleDiscover}
                selectedGesture={selected}
                onSelectGesture={handleSelect}
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono-ui text-[10px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
                Indicator: hold any pose for {`850ms`} to register it
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-[11.5px] text-[var(--ink-3)] transition-colors hover:text-[var(--ink)] disabled:opacity-40"
                disabled={discovered.length === 0}
              >
                <RotateCcw className="h-3 w-3" />
                Reset discovered gestures
              </button>
            </div>
          </div>
        </section>

        {/* ---------- Specification ---------- */}
        <section
          id="specification"
          className="scroll-mt-20 border-t border-[var(--line)] bg-[var(--canvas-deep)] py-14 sm:py-20"
        >
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="eyebrow">02 — Specification</p>
                <h2 className="font-display mt-3 max-w-[24ch] text-[38px] leading-[0.98] tracking-[-0.015em] text-[var(--ink)] sm:text-[52px]">
                  Six poses, six explicit rule sets
                </h2>
              </div>
              <p className="max-w-[46ch] text-[13.5px] leading-relaxed text-[var(--ink-2)] lg:pb-1.5">
                Each card lists the geometric conditions the classifier checks, in order. Selecting
                a card loads that pose into the simulator above so the rules can be seen firing
                live.
              </p>
            </div>

            <div className="mt-9 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <GestureLibrary
                discovered={discovered}
                selected={selected}
                onSelect={handleSelectFromCard}
              />
            </div>

            <p className="mt-6 max-w-[70ch] text-[11.5px] leading-relaxed text-[var(--ink-3)]">
              Thresholds are expressed relative to palm width, so they hold at any camera
              resolution or distance. Nominal confidence values are the classifier's reported match
              strengths, not calibrated probabilities.
            </p>
          </div>
        </section>

        {/* ---------- Process ---------- */}
        <section id="process" className="scroll-mt-20 border-t border-[var(--line)] py-14 sm:py-20">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <div className="mb-12 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="eyebrow">03 — Process</p>
                <h2 className="font-display mt-3 max-w-[26ch] text-[38px] leading-[0.98] tracking-[-0.015em] text-[var(--ink)] sm:text-[52px]">
                  How a frame becomes an interface
                </h2>
              </div>
              <p className="max-w-[44ch] text-[13.5px] leading-relaxed text-[var(--ink-2)] lg:pb-1.5">
                The demo is the surface. Underneath it is a small pipeline with clear seams, which
                is what made the whole thing debuggable without a training loop.
              </p>
            </div>

            <ProcessSection />
          </div>
        </section>

        {/* ---------- Notes ---------- */}
        <section className="border-t border-[var(--line)] py-14 sm:py-20">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <NotesSection />
          </div>
        </section>

        {/* ---------- Closing statement ---------- */}
        <section className="border-t border-[var(--line)] bg-[var(--ink)] py-16 text-[var(--canvas)] sm:py-20">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono-ui text-[10px] uppercase tracking-[0.16em] text-[rgba(245,244,240,0.5)]">
                Takeaway
              </p>
              <h2 className="mt-4 max-w-[26ch] font-display text-[36px] leading-[0.98] tracking-[-0.015em] sm:text-[56px]">
                The browser is
                <span className="italic text-[rgba(245,244,240,0.55)]"> a valid</span> computer
                vision runtime.
              </h2>
            </div>
            <div className="max-w-[42ch]">
              <p className="text-[14px] leading-relaxed text-[rgba(245,244,240,0.7)]">
                What used to require a native app and a GPU now fits in a tab, works offline, and
                never sends an image anywhere. That changes what a website is allowed to be.
              </p>
              <a
                href={PROJECT.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--canvas)] px-4 py-2.5 text-[12.5px] font-medium text-[var(--ink)] transition-colors hover:bg-white"
              >
                View the repository
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="bg-[var(--canvas)] py-8">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--ink)] font-mono-ui text-[10px] text-[var(--canvas)]">
                21
              </span>
              <p className="text-[12.5px] text-[var(--ink-2)]">
                {PROJECT.title} — {PROJECT.role}
              </p>
            </div>
            <nav className="flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-[var(--ink-3)]">
              <a href="#demo" className="transition-colors hover:text-[var(--ink)]">
                Demo
              </a>
              <a href="#specification" className="transition-colors hover:text-[var(--ink)]">
                Specification
              </a>
              <a href="#process" className="transition-colors hover:text-[var(--ink)]">
                Process
              </a>
              <a
                href={PROJECT.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-[var(--ink)]"
              >
                GitHub
              </a>
            </nav>
          </div>

          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <p className="font-mono-ui text-[10px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
              © {new Date().getFullYear()} {PROJECT.author} · Built with React, TypeScript &
              MediaPipe
            </p>
            <p className="font-mono-ui text-[10px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
              Camera frames never leave your device
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AppShell;
