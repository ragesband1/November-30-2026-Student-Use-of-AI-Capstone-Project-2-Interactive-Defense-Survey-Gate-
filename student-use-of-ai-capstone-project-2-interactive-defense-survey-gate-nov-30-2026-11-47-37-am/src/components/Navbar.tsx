import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  allSlidesCompleted: boolean;
  onStartSlides: () => void;
  onOpenSurveyGate: () => void;
}

export function Navbar({
  allSlidesCompleted,
  onStartSlides,
  onOpenSurveyGate,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handlePrimaryAction = () => {
    setMobileOpen(false);
    if (allSlidesCompleted) {
      onOpenSurveyGate();
    } else {
      onStartSlides();
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-3.5">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#overview"
          className="font-display text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
        >
          Thesis Capstone 2
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          <a
            href="#overview"
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            Overview
          </a>
          <a
            href="#slides-gate"
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            Thesis Slides
          </a>
          <a
            href="#vr-stage"
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            VR Stage
          </a>
          <a
            href="#survey-gate"
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            Survey Gate
          </a>
          <a
            href="#history-archive"
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            History
          </a>
        </nav>

        {/* Zone 3: 1 primary action + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 cursor-pointer"
          >
            {allSlidesCompleted ? 'Open Survey Gate' : 'Begin Slides'}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-slate-800 p-2 text-slate-200 hover:bg-slate-900 min-h-[44px] min-w-[44px] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950 px-6 py-4 space-y-3">
          <nav className="flex flex-col gap-3 text-sm font-medium text-slate-200">
            <a href="#overview" onClick={() => setMobileOpen(false)} className="py-1.5 hover:text-cyan-300">
              Overview
            </a>
            <a href="#slides-gate" onClick={() => setMobileOpen(false)} className="py-1.5 hover:text-cyan-300">
              Thesis Slides
            </a>
            <a href="#vr-stage" onClick={() => setMobileOpen(false)} className="py-1.5 hover:text-cyan-300">
              VR Stage
            </a>
            <a href="#survey-gate" onClick={() => setMobileOpen(false)} className="py-1.5 hover:text-cyan-300">
              Survey Gate
            </a>
            <a href="#history-archive" onClick={() => setMobileOpen(false)} className="py-1.5 hover:text-cyan-300">
              History
            </a>
          </nav>
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="w-full rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
          >
            {allSlidesCompleted ? 'Open Survey Gate' : 'Begin Slides'}
          </button>
        </div>
      )}
    </header>
  );
}
