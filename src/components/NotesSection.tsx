import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECT } from '../data/project';

const NOTES = [
  {
    index: '01',
    title: 'Ratios beat pixels',
    body: 'Every threshold is expressed in palm widths instead of pixels. The same rules survive a 640×480 laptop camera and a 4K external webcam.',
  },
  {
    index: '02',
    title: 'Hold before you believe it',
    body: 'A 7-frame majority vote inside an 850 ms hold costs a little responsiveness and removes almost every false positive.',
  },
  {
    index: '03',
    title: 'The domain sets the celebration',
    body: 'This gesture set is emotionally legible — a wave, a peace sign, a heart — which made the demo useful as a personal gift before it became a portfolio piece.',
  },
  {
    index: '04',
    title: 'Design the empty states',
    body: 'Denied permission, no camera, slow model load and a hidden tab were each designed as first-class screens, not fallbacks.',
  },
] as const;

export const NotesSection: React.FC = () => {
  return (
    <div id="notes" className="scroll-mt-24">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16">
        <div>
          <p className="eyebrow">Field notes</p>
          <h2 className="font-display mt-3 max-w-[24ch] text-[38px] leading-[0.98] tracking-[-0.015em] text-[var(--ink)] sm:text-[52px]">
            What building this taught me
          </h2>

          <div className="mt-9 grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {NOTES.map((note, index) => (
              <article
                key={note.index}
                className="reveal"
                style={{ ['--reveal-delay' as string]: `${index * 60}ms` }}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono-ui text-[10px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
                    {note.index}
                  </span>
                  <span className="h-px flex-1 bg-[var(--line)]" />
                </div>
                <h3 className="mt-2.5 text-[15px] font-medium text-[var(--ink)]">{note.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">{note.body}</p>
              </article>
            ))}
          </div>
        </div>

        <aside className="self-start">
          <div className="card bg-[var(--ink)] p-6 text-[var(--canvas)]">
            <p className="font-mono-ui text-[10px] uppercase tracking-[0.16em] text-[rgba(245,244,240,0.55)]">
              Source & contact
            </p>
            <h3 className="mt-4 font-display text-[30px] leading-[1.02]">
              Read the code,
              <br />
              or say hello.
            </h3>
            <p className="mt-3 text-[13px] leading-relaxed text-[rgba(245,244,240,0.68)]">
              The full project is open on GitHub — classifier, renderer, simulator and the notes
              above are all in the repository.
            </p>

            <div className="mt-5 space-y-2">
              <a
                href={PROJECT.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-lg border border-[rgba(245,244,240,0.16)] px-3.5 py-2.5 text-[12.5px] transition-colors hover:border-[rgba(245,244,240,0.4)]"
              >
                <span>github.com/{PROJECT.author}/hand-gesture</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-70" />
              </a>
              <a
                href={PROJECT.profileUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-lg border border-[rgba(245,244,240,0.16)] px-3.5 py-2.5 text-[12.5px] transition-colors hover:border-[rgba(245,244,240,0.4)]"
              >
                <span>All projects</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-70" />
              </a>
            </div>

            <p className="mt-5 border-t border-[rgba(245,244,240,0.14)] pt-4 font-mono-ui text-[10px] uppercase leading-relaxed tracking-[0.12em] text-[rgba(245,244,240,0.5)]">
              {PROJECT.author} · {PROJECT.authorRole}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
