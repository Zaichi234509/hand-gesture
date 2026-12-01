import React from 'react';
import { GESTURE_DEFINITIONS, GESTURE_ORDER, LIMITATIONS, SPEC_TABLE } from '../data/project';
import { GestureId } from '../types';
import { GestureSpecCard } from './GestureSpecCard';

interface Props {
  discovered: GestureId[];
  selected: GestureId | null;
  onSelect: (gesture: GestureId) => void;
}

/**
 * Six gesture spec cards plus a model card. Rendered as direct grid children so
 * the layout stays even at every breakpoint.
 */
export const GestureLibrary: React.FC<Props> = ({ discovered, selected, onSelect }) => {
  return (
    <>
      {GESTURE_ORDER.map((id, index) => (
        <GestureSpecCard
          key={id}
          definition={GESTURE_DEFINITIONS[id]}
          discovered={discovered.includes(id)}
          selected={selected === id}
          onSelect={() => onSelect(id)}
          index={index}
        />
      ))}

      <div
        className="reveal flex h-full flex-col rounded-xl border border-[var(--line-strong)] bg-[var(--ink)] p-5 text-[var(--canvas)]"
        style={{ ['--reveal-delay' as string]: '360ms' }}
      >
        <div className="flex items-center justify-between">
          <p className="font-mono-ui text-[10px] uppercase tracking-[0.16em] text-[rgba(245,244,240,0.55)]">
            Model card
          </p>
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
        </div>

        <dl className="mt-4">
          {SPEC_TABLE.map(([label, value]) => (
            <div
              key={label}
              className="flex items-baseline justify-between gap-4 border-b border-[rgba(245,244,240,0.12)] py-2 last:border-0"
            >
              <dt className="text-[11.5px] text-[rgba(245,244,240,0.55)]">{label}</dt>
              <dd className="text-right font-mono-ui text-[11.5px]">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto pt-4">
          <p className="font-mono-ui text-[9.5px] uppercase tracking-[0.14em] text-[rgba(245,244,240,0.45)]">
            Known limitations
          </p>
          <ul className="mt-2 space-y-1.5">
            {LIMITATIONS.map((item) => (
              <li
                key={item}
                className="text-[11px] leading-snug text-[rgba(245,244,240,0.72)]"
              >
                — {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
};
