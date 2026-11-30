import { CheckCircle2, Lock, PlayCircle } from 'lucide-react';
import { useState } from 'react';
import { ThesisSlide } from '../types/thesis';

interface SlidesGateSectionProps {
  slides: ThesisSlide[];
  completedSlideIds: string[];
  onOpenSlide: (slide: ThesisSlide) => void;
  lockAlert: string | null;
}

export function SlidesGateSection({
  slides,
  completedSlideIds,
  onOpenSlide,
  lockAlert,
}: SlidesGateSectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const isSlideUnlocked = (order: number): boolean => {
    if (order === 1) return true;
    const prevSlide = slides.find((s) => s.order === order - 1);
    return prevSlide ? completedSlideIds.includes(prevSlide.id) : false;
  };

  const completedCount = completedSlideIds.length;
  const progressPercent = Math.round((completedCount / slides.length) * 100);

  return (
    <section id="slides-gate" className="mx-auto max-w-7xl px-6 py-14 border-b border-slate-800/80">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-cyan-300">
            Sequential Thesis Presentation Gate · Strictly No Skipping
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-50 [text-wrap:balance]">
            Capstone Infographic Slides (1 to 5)
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Click each slide in strict numerical order to inspect the infographic and academic
            context. Once all five modules are viewed, the Student Use of AI Survey Gate will
            automatically unlock directly below.
          </p>
        </div>

        <div className="w-full sm:w-64 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Gate Completion</span>
            <span className="font-mono-tabular font-semibold text-cyan-300">
              {completedCount}/{slides.length} ({progressPercent}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-cyan-400 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {lockAlert && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
        >
          {lockAlert}
        </div>
      )}

      {/* 5 Thesis Slide Cards */}
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {slides.map((slide) => {
          const unlocked = isSlideUnlocked(slide.order);
          const completed = completedSlideIds.includes(slide.id);

          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => onOpenSlide(slide)}
              className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-200 cursor-pointer ${
                completed
                  ? 'border-emerald-500/50 bg-slate-900/80 hover:border-emerald-400'
                  : unlocked
                    ? 'border-cyan-500/50 bg-slate-900/90 hover:border-cyan-300 hover:-translate-y-0.5'
                    : 'border-slate-800 bg-slate-900/40 opacity-75 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                  {!failedImages[slide.id] ? (
                    <img
                      src={slide.imageSrc}
                      alt={`${slide.title} infographic (${slide.fileName})`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [slide.id]: true }))
                      }
                      className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                        unlocked ? '' : 'grayscale opacity-35'
                      }`}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-slate-900 text-xs text-slate-400">
                      {slide.fileName}
                    </div>
                  )}

                  {!unlocked && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/65 p-2 text-center">
                      <Lock className="h-5 w-5 text-slate-300" />
                      <span className="mt-1 text-xs font-medium text-slate-300">
                        View Slide {slide.order - 1} First
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="font-mono-tabular">0{slide.order} · {slide.fileName}</span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-100">
                    {slide.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-400 line-clamp-2">
                    {slide.subtitle}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs font-medium">
                {completed ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Viewed
                  </span>
                ) : unlocked ? (
                  <span className="inline-flex items-center gap-1.5 text-cyan-300">
                    <PlayCircle className="h-3.5 w-3.5" />
                    Open Slide
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <Lock className="h-3.5 w-3.5" />
                    Locked
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
