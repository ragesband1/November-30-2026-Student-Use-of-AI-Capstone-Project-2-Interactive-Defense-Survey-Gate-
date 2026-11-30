import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ThesisSlide } from '../types/thesis';

interface SlideModalProps {
  slide: ThesisSlide | null;
  totalSlides: number;
  isCompleted: boolean;
  onClose: () => void;
  onCompleteAndNext: (slide: ThesisSlide) => void;
}

export function SlideModal({
  slide,
  totalSlides,
  isCompleted,
  onClose,
  onCompleteAndNext,
}: SlideModalProps) {
  const [closing, setClosing] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [neonSecondsLeft, setNeonSecondsLeft] = useState(5);

  useEffect(() => {
    if (!slide) return;
    setClosing(false);
    setImgFailed(false);
    setNeonSecondsLeft(5);

    const interval = window.setInterval(() => {
      setNeonSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        triggerEaseClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [slide]);

  if (!slide) return null;

  const triggerEaseClose = () => {
    setClosing(true);
    window.setTimeout(() => {
      onClose();
    }, 260);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="slide-modal-title"
      onClick={triggerEaseClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md transition-opacity duration-300 ${
        closing ? 'opacity-0' : 'animate-ease-backdrop opacity-100'
      }`}
    >
      {/* Canon Shockwave Ring Visual */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-72 w-72 rounded-full border-2 border-cyan-400/70 animate-canon-ring"
      />

      {/* Dialog Box with 5-Second Neon Glow & Ease Fade Animation */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border bg-slate-900 p-6 sm:p-8 transition-all duration-300 ${
          closing ? 'scale-95 opacity-0' : 'animate-ease-fade-in animate-neon-5s'
        }`}
      >
        {/* Top Row: Slide Index + Close Button */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-300">
              <span className="font-mono-tabular">
                Slide 0{slide.order} of 0{totalSlides}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular text-slate-400">{slide.fileName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular text-slate-400">
                {neonSecondsLeft > 0
                  ? `Neon Transition Glow (${neonSecondsLeft}s)`
                  : 'Transition Complete'}
              </span>
            </div>
            <h2
              id="slide-modal-title"
              className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-50"
            >
              {slide.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-400">{slide.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={triggerEaseClose}
            aria-label="Close slide dialog"
            className="rounded-lg border border-slate-700 bg-slate-950/70 p-2 text-slate-300 hover:border-cyan-400 hover:text-white transition-colors min-h-[40px] min-w-[40px] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Visual Infographic Image */}
        <div className="mt-5 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
          {!imgFailed ? (
            <img
              src={slide.imageSrc}
              alt={`${slide.title} thesis infographic slide (${slide.fileName})`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full max-h-[380px] object-cover"
            />
          ) : (
            <div className="flex h-60 flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-cyan-950/40 p-6 text-center">
              <p className="font-display text-lg font-semibold text-cyan-200">{slide.title}</p>
              <p className="mt-1 font-mono-tabular text-xs text-slate-400">{slide.fileName}</p>
            </div>
          )}
        </div>

        {/* Structured Thesis Content */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-base font-medium leading-relaxed text-slate-100">
              {slide.keyTakeaway}
            </p>
            <ul className="space-y-2.5 text-sm leading-relaxed text-slate-300">
              {slide.bulletPoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <p className="border-t border-slate-800 pt-3 text-xs leading-relaxed text-slate-400">
              {slide.academicNotes}
            </p>
          </div>

          <div className="lg:col-span-4 space-y-3">
            {slide.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5"
              >
                <p className="text-xs text-slate-400">{metric.label}</p>
                <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-cyan-200">
                  {metric.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
          <p className="text-xs text-slate-400">
            Click anywhere outside this dialog box to close smoothly.
          </p>

          <button
            type="button"
            onClick={() => onCompleteAndNext(slide)}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            {slide.order < totalSlides
              ? isCompleted
                ? `Proceed to Slide ${slide.order + 1}`
                : `Mark Viewed & Unlock Slide ${slide.order + 1}`
              : isCompleted
                ? 'Proceed to Unlocked Survey Gate'
                : 'Complete Final Slide & Unlock Survey Gate'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
