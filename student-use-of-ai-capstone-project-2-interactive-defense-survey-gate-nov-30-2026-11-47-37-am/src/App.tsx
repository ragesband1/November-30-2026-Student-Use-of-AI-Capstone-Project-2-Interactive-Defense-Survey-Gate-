import { X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { HeroSection } from './components/HeroSection';
import { HistoryArchiveSection } from './components/HistoryArchiveSection';
import { Navbar } from './components/Navbar';
import { SecurityGuardModal } from './components/SecurityGuardModal';
import { SlideModal } from './components/SlideModal';
import { SlidesGateSection } from './components/SlidesGateSection';
import { SurveyGateSection } from './components/SurveyGateSection';
import { VrStageCanvas } from './components/VrStageCanvas';
import { THESIS_SLIDES } from './data/thesisSlides';
import { ExportFormat, HistoryRecord, SurveyResponse, ThesisSlide } from './types/thesis';
import { audioEngine } from './utils/audioEngine';
import {
  clearDraftResponse,
  createEmptyDraft,
  createHistoryEntry,
  getUniqueRespondentCount,
  isRespondentCapReached,
  loadCompletedSlides,
  loadDraftResponse,
  loadHistoryArchive,
  saveCompletedSlides,
  saveDraftResponse,
  saveHistoryArchive,
} from './utils/storageAndExport';

export default function App() {
  const [completedSlideIds, setCompletedSlideIds] = useState<string[]>(() =>
    loadCompletedSlides()
  );
  const [activeSlide, setActiveSlide] = useState<ThesisSlide | null>(null);
  const [lockAlert, setLockAlert] = useState<string | null>(null);
  const [vrModalOpen, setVrModalOpen] = useState(false);

  const [historyRecords, setHistoryRecords] = useState<HistoryRecord[]>([]);
  const [draft, setDraft] = useState<SurveyResponse>(() => {
    const existing = loadDraftResponse();
    return existing || createEmptyDraft(1);
  });

  const [musicPlaying, setMusicPlaying] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const [securityModal, setSecurityModal] = useState<{ open: boolean; reason: string }>({
    open: false,
    reason: '',
  });

  // Load offline IndexedDB/localStorage history archive on mount
  useEffect(() => {
    let mounted = true;
    void loadHistoryArchive().then((loaded) => {
      if (!mounted) return;
      setHistoryRecords(loaded);
      const count = getUniqueRespondentCount(loaded);
      setDraft((prev) => {
        if (!prev.fullName && !prev.confirmedLocked && prev.respondentNumber === 1) {
          return { ...prev, respondentNumber: count + 1 };
        }
        return prev;
      });
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Anti-Cheating: Right-click, View Source, Inspect Element Protection
  const triggerSecurityWarning = useCallback((reason: string) => {
    audioEngine.playWarningTone();
    setSecurityModal({ open: true, reason });
  }, []);

  useEffect(() => {
    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      triggerSecurityWarning('Right-click context menu blocked');
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const isInspect =
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) ||
        (e.metaKey && e.altKey && (key === 'i' || key === 'j' || key === 'c'));
      const isViewSource = (e.ctrlKey || e.metaKey) && (key === 'u' || key === 's');

      if (isInspect || isViewSource) {
        e.preventDefault();
        triggerSecurityWarning(
          isViewSource ? 'View Source / Save Page shortcut blocked' : 'Developer Inspect shortcut blocked'
        );
      }
    };

    window.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [triggerSecurityWarning]);

  const respondentCount = getUniqueRespondentCount(historyRecords);
  const capReached = isRespondentCapReached(historyRecords);
  const allSlidesCompleted = completedSlideIds.length >= THESIS_SLIDES.length;

  const isSlideUnlocked = (order: number): boolean => {
    if (order === 1) return true;
    const prevSlide = THESIS_SLIDES.find((s) => s.order === order - 1);
    return prevSlide ? completedSlideIds.includes(prevSlide.id) : false;
  };

  const handleOpenSlide = (slide: ThesisSlide) => {
    if (!isSlideUnlocked(slide.order)) {
      audioEngine.playWarningTone();
      setLockAlert(
        `Strict Sequential Order: Please view Slide ${slide.order - 1} before opening "${slide.title}". Skipping slides is not allowed.`
      );
      return;
    }

    setLockAlert(null);
    audioEngine.playCanonBallSound();
    setActiveSlide(slide);
  };

  const handleCompleteAndNextSlide = (slide: ThesisSlide) => {
    let nextIds = completedSlideIds;
    if (!completedSlideIds.includes(slide.id)) {
      nextIds = [...completedSlideIds, slide.id];
      setCompletedSlideIds(nextIds);
      saveCompletedSlides(nextIds);
    }

    const nextSlide = THESIS_SLIDES.find((s) => s.order === slide.order + 1);
    if (nextSlide) {
      audioEngine.playCanonBallSound();
      setActiveSlide(nextSlide);
    } else {
      setActiveSlide(null);
      audioEngine.playUnlockChime();
      window.setTimeout(() => {
        document.getElementById('survey-gate')?.scrollIntoView({ behavior: 'smooth' });
      }, 220);
    }
  };

  const handleStartSlides = () => {
    const nextIncomplete =
      THESIS_SLIDES.find((s) => !completedSlideIds.includes(s.id)) || THESIS_SLIDES[0];
    document.getElementById('slides-gate')?.scrollIntoView({ behavior: 'smooth' });
    handleOpenSlide(nextIncomplete);
  };

  const handleScrollToSurveyGate = () => {
    document.getElementById('survey-gate')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleUpdateDraft = (updated: SurveyResponse) => {
    setDraft(updated);
    saveDraftResponse(updated);
  };

  const handleFinalizeSubmit = (finalized: SurveyResponse) => {
    setDraft(finalized);
    saveDraftResponse(finalized);

    const entry = createHistoryEntry(
      finalized,
      'survey_submit',
      `SurveyGate_R${String(finalized.respondentNumber).padStart(3, '0')}.locked`
    );
    const updatedHistory = [entry, ...historyRecords];
    setHistoryRecords(updatedHistory);
    saveHistoryArchive(updatedHistory);
  };

  const handleRecordDownload = (
    response: SurveyResponse,
    format: ExportFormat,
    fileName: string
  ) => {
    const entry = createHistoryEntry(response, format, fileName);
    const updatedHistory = [entry, ...historyRecords];
    setHistoryRecords(updatedHistory);
    saveHistoryArchive(updatedHistory);
  };

  const handleStartNextRespondent = () => {
    const nextNumber = getUniqueRespondentCount(historyRecords) + 1;
    const fresh = createEmptyDraft(nextNumber);
    clearDraftResponse();
    setDraft(fresh);
    saveDraftResponse(fresh);
    setCompletedSlideIds([]);
    saveCompletedSlides([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteRecord = (_recordId: string, respondentId: string) => {
    // Remove both download logs and the survey gate answer sheet for this respondent
    const filtered = historyRecords.filter(
      (rec) => rec.responseSnapshot.id !== respondentId
    );
    setHistoryRecords(filtered);
    saveHistoryArchive(filtered);

    if (draft.id === respondentId) {
      const nextNum = getUniqueRespondentCount(filtered) + 1;
      const fresh = createEmptyDraft(nextNum);
      setDraft(fresh);
      saveDraftResponse(fresh);
    }
  };

  const handleSecurityLeaveQueue = () => {
    setSecurityModal({ open: false, reason: '' });
    handleStartNextRespondent();
  };

  const handleToggleMusic = () => {
    const playing = audioEngine.toggleAmbientMusic();
    setMusicPlaying(playing);
  };

  const handleToggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    audioEngine.setSfxEnabled(next);
  };

  const handleToggleVoice = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    audioEngine.setVoiceEnabled(next);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar
        allSlidesCompleted={allSlidesCompleted}
        onStartSlides={handleStartSlides}
        onOpenSurveyGate={handleScrollToSurveyGate}
      />

      <main className="flex-1">
        <HeroSection
          completedCount={completedSlideIds.length}
          totalSlides={THESIS_SLIDES.length}
          respondentCount={respondentCount}
          musicPlaying={musicPlaying}
          sfxEnabled={sfxEnabled}
          voiceEnabled={voiceEnabled}
          onToggleMusic={handleToggleMusic}
          onToggleSfx={handleToggleSfx}
          onToggleVoice={handleToggleVoice}
          onStartSlides={handleStartSlides}
          onOpenVrModal={() => setVrModalOpen(true)}
          onOpenHistory={() =>
            document.getElementById('history-archive')?.scrollIntoView({ behavior: 'smooth' })
          }
        />

        {/* Sequential Thesis Slides (1 to 5) */}
        <SlidesGateSection
          slides={THESIS_SLIDES}
          completedSlideIds={completedSlideIds}
          onOpenSlide={handleOpenSlide}
          lockAlert={lockAlert}
        />

        {/* Interactive 3D / VR Spatial Thesis Gallery */}
        <section id="vr-stage" className="mx-auto max-w-7xl px-6 py-14 border-b border-slate-800/80">
          <div className="mb-6 max-w-2xl space-y-2">
            <p className="text-xs font-medium text-cyan-300">
              WebGL Interactive Spatial Presentation · Drag to Orbit
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-50">
              VR 3D Thesis Exhibition Stage
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              Navigate the 3D semicircular slide stage or switch to Dual-Eye VR mode. Clicking any
              unlocked panel triggers the Canon sound effect and opens the 5-second neon dialog.
            </p>
          </div>

          <VrStageCanvas
            slides={THESIS_SLIDES}
            completedSlideIds={completedSlideIds}
            onSelectSlide={handleOpenSlide}
          />
        </section>

        {/* Survey Gate directly below Slides Gate */}
        <SurveyGateSection
          allSlidesCompleted={allSlidesCompleted}
          completedSlidesCount={completedSlideIds.length}
          totalSlides={THESIS_SLIDES.length}
          draft={draft}
          respondentCount={respondentCount}
          capReached={capReached}
          onUpdateDraft={handleUpdateDraft}
          onFinalizeSubmit={handleFinalizeSubmit}
          onRecordDownload={handleRecordDownload}
          onStartNextRespondent={handleStartNextRespondent}
          onTriggerSecurityWarning={triggerSecurityWarning}
          onScrollToSlides={() =>
            document.getElementById('slides-gate')?.scrollIntoView({ behavior: 'smooth' })
          }
        />

        {/* Permanent Offline History & Answer Sheet Archive */}
        <HistoryArchiveSection
          records={historyRecords}
          respondentCount={respondentCount}
          onDeleteRecord={handleDeleteRecord}
        />
      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950 px-6 py-8 text-xs text-slate-400 no-print">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <p>
            Thesis Capstone Project 2 · Student Use of Artificial Intelligence Research Portal
          </p>
          <div className="flex items-center gap-5">
            <a href="#slides-gate" className="hover:text-cyan-300 transition-colors">
              Thesis Slides
            </a>
            <a href="#survey-gate" className="hover:text-cyan-300 transition-colors">
              Survey Gate
            </a>
            <a href="#history-archive" className="hover:text-cyan-300 transition-colors">
              Offline History
            </a>
          </div>
        </div>
      </footer>

      {/* Slide Lightbox Modal (Canon Ball SFX + 5s Neon Glow + Click Outside Ease Fade Close) */}
      <SlideModal
        slide={activeSlide}
        totalSlides={THESIS_SLIDES.length}
        isCompleted={activeSlide ? completedSlideIds.includes(activeSlide.id) : false}
        onClose={() => setActiveSlide(null)}
        onCompleteAndNext={handleCompleteAndNextSlide}
      />

      {/* Fullscreen VR Gallery Modal */}
      {vrModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setVrModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md animate-ease-backdrop"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl rounded-2xl border border-cyan-500/40 bg-slate-900 p-4 sm:p-6 space-y-4 animate-ease-fade-in"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-50">
                Immersive VR Thesis Gallery
              </h3>
              <button
                type="button"
                onClick={() => setVrModalOpen(false)}
                className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <VrStageCanvas
              slides={THESIS_SLIDES}
              completedSlideIds={completedSlideIds}
              onSelectSlide={(slide) => {
                setVrModalOpen(false);
                handleOpenSlide(slide);
              }}
              fullscreenMode
            />
          </div>
        </div>
      )}

      {/* Anti-Cheat Right Click / View Source / Inspect Element Dialog */}
      <SecurityGuardModal
        open={securityModal.open}
        triggerReason={securityModal.reason}
        onChooseLeaveQueue={handleSecurityLeaveQueue}
        onChooseHonestContinue={() => setSecurityModal({ open: false, reason: '' })}
      />
    </div>
  );
}
