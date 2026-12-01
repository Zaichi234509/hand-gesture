import React, { useState, useEffect } from 'react';
import { ArrowUpRight, Copy, Check } from 'lucide-react';
import { PROJECT } from '../data/project';

export const SiteHeader: React.FC = () => {
  const [active, setActive] = useState('');
  const [copied, setCopied] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const ids = ['demo', 'specification', 'process', 'notes'];
    let frame = 0;

    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 12);
      const probe = window.innerHeight * 0.3;
      let current = '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= probe) current = id;
      }
      setActive(current);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.split('#')[0]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt('Copy this link:', window.location.href.split('#')[0]);
    }
  };

  const nav = [
    { id: 'demo', label: 'Demo' },
    { id: 'specification', label: 'Specification' },
    { id: 'process', label: 'Process' },
    { id: 'notes', label: 'Notes' },
  ];

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled
          ? 'bg-[var(--canvas)]/90 border-[var(--line)] backdrop-blur-md'
          : 'bg-transparent border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-5 sm:px-8">
        <a href="#top" className="group flex items-center gap-3" aria-label="Back to top">
          <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--ink)] text-[var(--canvas)]">
            <span className="font-mono-ui text-[11px] font-medium tracking-tight">21</span>
            <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-[var(--signal)] ring-2 ring-[var(--canvas)] transition-transform group-hover:scale-125" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-[17px] tracking-[-0.01em] text-[var(--ink)]">
              Hand Gesture Recognition
            </span>
            <span className="mt-1 font-mono-ui text-[10px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
              Project · {PROJECT.year}
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Sections">
          {nav.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`rounded-full px-3 py-1.5 text-[13px] transition-colors ${
                active === item.id
                  ? 'bg-[var(--ink)] text-[var(--canvas)]'
                  : 'text-[var(--ink-2)] hover:bg-[rgba(18,19,16,0.05)] hover:text-[var(--ink)]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyLink}
            className="btn btn-ghost btn-sm hidden sm:inline-flex"
            aria-label="Copy this project link"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[var(--signal)]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy link'}</span>
          </button>

          <a
            href={PROJECT.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary btn-sm"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
            <span>Source</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="btn btn-ghost btn-sm px-2.5 md:hidden"
            aria-label="Toggle sections menu"
            aria-expanded={menuOpen}
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
              {menuOpen ? (
                <path d="M3 3l10 10M13 3L3 13" strokeLinecap="round" />
              ) : (
                <path d="M2 4h12M2 8h12M2 12h12" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[var(--line)] bg-[var(--canvas)] px-5 pb-3 pt-2 md:hidden">
          {nav.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between border-b border-[var(--line)] py-2.5 text-sm text-[var(--ink-2)] last:border-0"
            >
              {item.label}
              <span className="font-mono-ui text-[10px] text-[var(--ink-3)]">0{nav.indexOf(item) + 1}</span>
            </a>
          ))}
        </div>
      )}
    </header>
  );
};
