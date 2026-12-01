import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECT } from '../data/project';
import { LandmarkDiagram } from './LandmarkDiagram';

interface HeroProps {
  onTryDemo: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onTryDemo }) => {
  return (
    <section id="top" className="relative overflow-hidden pt-10 sm:pt-16">
      <div className="pointer-events-none absolute inset-0 grid-paper" aria-hidden="true" />

      <div className="relative mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="pill">
            <span className="pill-dot" />
            Live demo below
          </span>
          <span className="pill">MediaPipe · WASM</span>
          <span className="pill">Runs 100% on-device</span>
        </div>

        <div className="mt-8 grid gap-10 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_240px] lg:items-start lg:gap-16">
          <div>
            <h1 className="font-display max-w-[13ch] text-[clamp(3.1rem,8.2vw,6.5rem)] leading-[0.92] tracking-[-0.015em] text-balance text-[var(--ink)]">
              Six hand gestures,
              <br />
              <span className="italic text-[var(--ink-2)]">read live</span> in the browser.
            </h1>

            <div className="mt-8 max-w-[54ch] space-y-4 text-[15px] leading-[1.75] text-[var(--ink-2)] sm:text-base">
              <p>
                An interactive case study in real-time computer vision. A webcam stream becomes 21
                skeleton landmarks, a rule-based classifier turns geometry into six recognizable
                hand signs, and everything is rendered back onto the video without a single frame
                ever leaving your device.
              </p>
              <p className="text-[var(--ink-3)]">
                {PROJECT.role} · {PROJECT.stack}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              <button type="button" onClick={onTryDemo} className="btn btn-signal">
                Try the live demo
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <a href="#specification" className="btn btn-ghost">
                Read the specification
              </a>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="card relative overflow-hidden bg-[var(--surface)]/70 p-4 backdrop-blur-sm">
              <div className="mb-3 flex items-center justify-between">
                <span className="eyebrow">Landmark map</span>
                <span className="font-mono-ui text-[10px] text-[var(--ink-3)]">x · y · z</span>
              </div>
              <LandmarkDiagram className="h-[210px] w-full" />
              <div className="mt-3 flex items-center justify-between border-t border-[var(--line)] pt-3">
                <span className="font-mono-ui text-[10px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
                  21 points · 5 digits
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2 px-1">
              <span className="font-mono-ui text-[10px] leading-relaxed text-[var(--ink-3)]">
                Fig. 0 — topology returned by the detector, per hand.
              </span>
            </div>
          </div>
        </div>

        <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--line)] sm:grid-cols-4">
          {[
            { value: '06', label: 'Recognized gestures' },
            { value: '21', label: 'Landmarks per hand' },
            { value: '02', label: 'Hands tracked at once' },
            { value: '0 B', label: 'Video uploaded' },
          ].map((stat) => (
            <div key={stat.label} className="bg-[var(--canvas)] px-5 py-5">
              <dt className="font-mono-ui text-[10px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
                {stat.label}
              </dt>
              <dd className="mt-2 font-display text-[34px] leading-none text-[var(--ink)]">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
