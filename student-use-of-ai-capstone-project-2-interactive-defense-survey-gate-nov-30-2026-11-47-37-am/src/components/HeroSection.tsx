import { ArrowRight, Glasses, Music, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { MAX_RESPONDENTS } from '../data/thesisSlides';
import { audioEngine } from '../utils/audioEngine';

interface HeroSectionProps {
  completedCount: number;
  totalSlides: number;
  respondentCount: number;
  musicPlaying: boolean;
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onToggleVoice: () => void;
  onStartSlides: () => void;
  onOpenVrModal: () => void;
  onOpenHistory: () => void;
}

export function HeroSection({
  completedCount,
  totalSlides,
  respondentCount,
  musicPlaying,
  sfxEnabled,
  voiceEnabled,
  onToggleMusic,
  onToggleSfx,
  onToggleVoice,
  onStartSlides,
  onOpenVrModal,
  onOpenHistory,
}: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const allSlidesDone = completedCount >= totalSlides;

  return (
    <section
      id="overview"
      className="relative overflow-hidden border-b border-slate-800/80 bg-slate-950"
    >
      {/* Background Architectural Backdrop with Measured Scrim */}
      <div className="absolute inset-0 z-0">
        {!heroImgFailed ? (
          <img
            src="/src/assets/images/hero_capstone_vr_1796010175197.jpg"
            alt="Architectural virtual reality thesis research gallery"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="h-full w-full object-cover opacity-35"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950/40" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/80 to-slate-950" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-14 lg:py-20">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left Column: Primary Thesis Brief & Audio/Voice Deck */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-medium tracking-wide text-cyan-300">
                Capstone Project 2 · Sequential Infographic Defense & Survey Gate
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-50 leading-tight [text-wrap:balance]">
                Student Use of Artificial Intelligence in Academic Workflows
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-slate-300">
                Explore the five-part thesis presentation—Introduction, Rationale, Objectives,
                Theoretical Framework, and Conceptual Framework—in sequence. Completing every slide
                unlocks the verified respondent survey gate, AI Detective voice guide, and offline
                export archive.
              </p>
            </div>

            {/* Interactive Audio, Music & AI Voice Controls */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 backdrop-blur-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>Interactive Audio & AI Voice Environment</span>
                <span className="font-mono-tabular text-slate-300">
                  {completedCount}/{totalSlides} Slides Verified
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onToggleMusic}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    musicPlaying
                      ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <Music className="h-3.5 w-3.5" />
                  {musicPlaying ? 'Ambient Music: On' : 'Play Ambient Music'}
                </button>

                <button
                  type="button"
                  onClick={onToggleSfx}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    sfxEnabled
                      ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {sfxEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  {sfxEnabled ? 'Canon & UI SFX: On' : 'SFX Muted'}
                </button>

                <button
                  type="button"
                  onClick={onToggleVoice}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    voiceEnabled
                      ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {voiceEnabled ? 'AI Male/Female Voice: On' : 'AI Voice: Off'}
                </button>

                <button
                  type="button"
                  onClick={() => audioEngine.speakAiPrompt('Male AI voice calibration active. Next.', 'male')}
                  className="rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-xs font-medium text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Test Male AI
                </button>

                <button
                  type="button"
                  onClick={() => audioEngine.speakAiPrompt('Female AI voice calibration active. Next.', 'female')}
                  className="rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-xs font-medium text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Test Female AI
                </button>
              </div>
            </div>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartSlides}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {allSlidesDone ? 'Review Completed Slides' : `Open Slide ${completedCount + 1}: Start Sequential View`}
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onOpenVrModal}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm font-medium text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Glasses className="h-4 w-4" />
                Launch VR 3D Gallery
              </button>

              <button
                type="button"
                onClick={onOpenHistory}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/80 px-4 py-3 text-sm font-medium text-slate-300 hover:border-slate-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                View Offline History
              </button>
            </div>
          </div>

          {/* Right Column: Visual Stage Preview Card */}
          <div className="lg:col-span-5 flex">
            <div className="relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_capstone_vr_1796010175197.jpg"
                    alt="Interactive 3D Virtual Reality Thesis Stage"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-slate-900 text-sm text-slate-400">
                    3D Thesis Atrium Preview
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-cyan-300">Interactive VR Thesis Environment</p>
                    <p className="text-sm font-semibold text-white">5 Infographic Modules · Anti-Skip Gate</p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenVrModal}
                    className="rounded-lg bg-slate-950/85 border border-cyan-400/50 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Enter VR View
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 text-sm text-slate-300">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                  <span className="text-slate-400">Gate Progression Rule</span>
                  <span className="font-medium text-slate-100">Strict Order (1 → 5)</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                  <span className="text-slate-400">Anti-Cheat Protection</span>
                  <span className="font-medium text-slate-100">Source & Context Guard</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Offline Local Persistence</span>
                  <span className="font-medium text-cyan-300">Auto-Save Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column KPI / Thesis Guardrail Strip */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-400">Sequential Defense Slides</p>
            <p className="mt-1 font-mono-tabular text-xl font-semibold text-slate-100">
              {completedCount} / {totalSlides} Viewed
            </p>
          </div>
          <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-400">Respondent Quota Cap</p>
            <p className="mt-1 font-mono-tabular text-xl font-semibold text-slate-100">
              {respondentCount} / {MAX_RESPONDENTS} Recorded
            </p>
          </div>
          <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-400">Preference Alignment</p>
            <p className="mt-1 font-mono-tabular text-xl font-semibold text-slate-100">
              2.5 → 2.6 Locked Rank
            </p>
          </div>
          <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-400">Archive Export Formats</p>
            <p className="mt-1 font-mono-tabular text-xl font-semibold text-slate-100">
              XLSX · DOCX · HTML
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
