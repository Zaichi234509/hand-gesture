import React from 'react';
import { ENGINEERING_PRINCIPLES, PIPELINE_STEPS, STACK } from '../data/project';

export const ProcessSection: React.FC = () => {
  return (
    <div className="space-y-16">
      {/* Pipeline */}
      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Pipeline</p>
          <h2 className="font-display mt-3 text-[34px] leading-[1.02] tracking-[-0.01em] text-[var(--ink)] sm:text-[40px]">
            From photons
            <br />
            to a decision
          </h2>
          <p className="mt-3 max-w-[28ch] text-[13px] leading-relaxed text-[var(--ink-2)]">
            One frame travels through six stages before the UI reacts. Each stage is deliberately
            boring, inspectable and local.
          </p>
        </div>

        <ol className="relative">
          <span
            className="absolute bottom-4 left-[11px] top-4 w-px bg-[var(--line-strong)]"
            aria-hidden="true"
          />
          {PIPELINE_STEPS.map((step, index) => (
            <li
              key={step.index}
              className="reveal relative flex gap-5 pb-7 last:pb-0"
              style={{ ['--reveal-delay' as string]: `${index * 70}ms` }}
            >
              <span className="relative z-10 mt-1 flex h-[23px] w-[23px] shrink-0 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--canvas)] font-mono-ui text-[9px] text-[var(--ink-2)]">
                {step.index}
              </span>
              <div className="min-w-0 flex-1 border-b border-[var(--line)] pb-6 last:border-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-display text-[24px] leading-none text-[var(--ink)]">
                    {step.title}
                  </h3>
                  <span className="font-mono-ui text-[10px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
                    {step.detail}
                  </span>
                </div>
                <p className="mt-2.5 max-w-[62ch] text-[13.5px] leading-relaxed text-[var(--ink-2)]">
                  {step.summary}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Engineering notes */}
      <div>
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-[var(--line)] pt-5">
          <div>
            <p className="eyebrow">Engineering notes</p>
            <h2 className="font-display mt-3 text-[34px] leading-[1.02] tracking-[-0.01em] text-[var(--ink)] sm:text-[40px]">
              Four decisions that shaped it
            </h2>
          </div>
          <p className="max-w-[38ch] text-[13px] leading-relaxed text-[var(--ink-2)]">
            The interesting part of a computer-vision interface is rarely the model. It is what you
            do around it.
          </p>
        </div>

        <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2">
          {ENGINEERING_PRINCIPLES.map((principle, index) => (
            <article
              key={principle.index}
              className="reveal bg-[var(--surface)] p-6"
              style={{ ['--reveal-delay' as string]: `${index * 60}ms` }}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-ui text-[10px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
                  Note {principle.index}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
              </div>
              <h3 className="mt-6 font-display text-[26px] leading-[1.06] text-[var(--ink)]">
                {principle.title}
              </h3>
              <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--ink-2)]">
                {principle.body}
              </p>
            </article>
          ))}
        </div>
      </div>

      {/* Stack */}
      <div className="flex flex-col gap-4 border-t border-[var(--line)] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="eyebrow">Built with</p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {STACK.map((item) => (
            <li key={item} className="font-mono-ui text-[11.5px] text-[var(--ink-2)]">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
