import React from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { GestureDefinition } from '../types';
import { GesturePoseIcon } from './GesturePoseIcon';

interface Props {
  definition: GestureDefinition;
  discovered: boolean;
  selected: boolean;
  onSelect: () => void;
  index: number;
}

export const GestureSpecCard: React.FC<Props> = ({
  definition,
  discovered,
  selected,
  onSelect,
  index,
}) => {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`reveal group relative flex h-full flex-col rounded-xl border bg-[var(--surface)] p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-28px_rgba(18,19,16,0.4)] ${
        selected
          ? 'border-[var(--signal)] ring-1 ring-[var(--signal)]/20'
          : 'border-[var(--line)] hover:border-[var(--line-strong)]'
      }`}
      style={{ ['--reveal-delay' as string]: `${index * 55}ms` }}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
              selected
                ? 'border-[var(--signal)]/40 bg-[var(--signal-soft)] text-[var(--signal)]'
                : 'border-[var(--line)] bg-[var(--canvas)] text-[var(--ink)]'
            }`}
          >
            <GesturePoseIcon gesture={definition.id} className="h-6 w-6" />
          </span>
          <div>
            <p className="font-mono-ui text-[10px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
              {definition.order} · {definition.category}
            </p>
            <h3 className="mt-0.5 text-[15px] font-medium leading-tight text-[var(--ink)]">
              {definition.label}
            </h3>
          </div>
        </div>

        <span
          className={`font-mono-ui text-[10px] tracking-[0.06em] ${
            discovered ? 'text-[var(--signal)]' : 'text-[var(--ink-3)]'
          }`}
        >
          {discovered ? (
            <span className="inline-flex items-center gap-1">
              <Check className="h-3 w-3" /> SEEN
            </span>
          ) : (
            'UNTESTED'
          )}
        </span>
      </div>

      <p className="rounded-md bg-[var(--canvas)] px-2.5 py-2 text-[12px] leading-snug text-[var(--ink)]">
        <span className="mr-1.5 font-mono-ui text-[9px] uppercase tracking-[0.1em] text-[var(--ink-3)]">
          How
        </span>
        {definition.hint}
      </p>

      <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--ink-2)]">{definition.description}</p>

      <ul className="mt-4 space-y-1.5 border-t border-[var(--line)] pt-3.5">
        {definition.criteria.map((criterion) => (
          <li key={criterion} className="flex gap-2 text-[11.5px] leading-snug text-[var(--ink-3)]">
            <span className="mt-[5px] h-1 w-1 shrink-0 rounded-full bg-[var(--ink-3)]/60" />
            <span>{criterion}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <span className="font-mono-ui text-[10px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
          {Math.round(definition.confidence * 100)}% nominal
        </span>
        <span
          className={`inline-flex items-center gap-1 text-[11px] transition-colors ${
            selected ? 'text-[var(--signal)]' : 'text-[var(--ink-2)] group-hover:text-[var(--ink)]'
          }`}
        >
          {selected ? 'In demo' : 'Try in demo'}
          <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </button>
  );
};
