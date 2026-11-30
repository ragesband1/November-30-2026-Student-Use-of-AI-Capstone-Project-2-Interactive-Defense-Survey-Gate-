import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Globe,
  Lock,
  Printer,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  AI_TOOLS_LIST,
  LIKERT_LABELS,
  LIKERT_QUESTIONS,
  MAX_RESPONDENTS,
  SURVEY_GATE_OFFICIAL_URL,
} from '../data/thesisSlides';
import { ExportFormat, GenderType, SurveyResponse } from '../types/thesis';
import { audioEngine, detectGenderFromName } from '../utils/audioEngine';
import {
  exportToDocx,
  exportToExcel,
  exportToHtml,
} from '../utils/storageAndExport';

interface SurveyGateSectionProps {
  allSlidesCompleted: boolean;
  completedSlidesCount: number;
  totalSlides: number;
  draft: SurveyResponse;
  respondentCount: number;
  capReached: boolean;
  onUpdateDraft: (updated: SurveyResponse) => void;
  onFinalizeSubmit: (finalized: SurveyResponse) => void;
  onRecordDownload: (response: SurveyResponse, format: ExportFormat, fileName: string) => void;
  onStartNextRespondent: () => void;
  onTriggerSecurityWarning: (reason: string) => void;
  onScrollToSlides: () => void;
}

export function SurveyGateSection({
  allSlidesCompleted,
  completedSlidesCount,
  totalSlides,
  draft,
  respondentCount,
  capReached,
  onUpdateDraft,
  onFinalizeSubmit,
  onRecordDownload,
  onStartNextRespondent,
  onTriggerSecurityWarning,
  onScrollToSlides,
}: SurveyGateSectionProps) {
  const [page, setPage] = useState<number>(draft.confirmedLocked ? 5 : 1);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showFinalConfirmPrompt, setShowFinalConfirmPrompt] = useState(false);
  const [downloadDialog, setDownloadDialog] = useState<{
    formatLabel: string;
    fileName: string;
  } | null>(null);
  const [showEmbeddedGate, setShowEmbeddedGate] = useState(false);

  useEffect(() => {
    if (draft.confirmedLocked) {
      setPage(5);
    }
  }, [draft.confirmedLocked]);

  const activeGender: GenderType = draft.confirmedGender || draft.detectedGender || 'male';

  const handleNameChange = (value: string) => {
    if (draft.confirmedLocked) return;
    const detection = detectGenderFromName(value);
    onUpdateDraft({
      ...draft,
      fullName: value,
      detectedGender: detection.gender,
      confirmedGender: detection.gender,
      detectionReason: detection.reason,
      updatedAt: new Date().toISOString(),
    });
  };

  const updateField = <K extends keyof SurveyResponse>(key: K, value: SurveyResponse[K]) => {
    if (draft.confirmedLocked) return;
    onUpdateDraft({
      ...draft,
      [key]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  const setLikertValue = (questionId: string, value: number) => {
    if (draft.confirmedLocked) return;
    onUpdateDraft({
      ...draft,
      likertAnswers: {
        ...draft.likertAnswers,
        [questionId]: value,
      },
      updatedAt: new Date().toISOString(),
    });
  };

  const toggleAiTool25 = (toolId: string) => {
    if (draft.confirmedLocked) return;
    const exists = draft.selectedAiTools25.includes(toolId);
    let nextSelected: string[];
    if (exists) {
      nextSelected = draft.selectedAiTools25.filter((id) => id !== toolId);
    } else {
      if (draft.selectedAiTools25.length >= 5) {
        setValidationError('You can select exactly 5 AI tools in Section 2.5. Uncheck one to replace.');
        return;
      }
      nextSelected = [...draft.selectedAiTools25, toolId];
    }

    // Automatically sync Section 2.6 to contain ONLY the tools chosen in Section 2.5
    const nextRanked: Record<string, number> = {};
    nextSelected.forEach((id, idx) => {
      nextRanked[id] = draft.rankedAiTools26[id] ?? idx + 1;
    });

    // Ensure unique 1..N ranks when tools change
    const usedRanks = new Set<number>();
    nextSelected.forEach((id) => {
      const currentRank = nextRanked[id];
      if (!currentRank || currentRank > nextSelected.length || usedRanks.has(currentRank)) {
        for (let r = 1; r <= nextSelected.length; r++) {
          if (!usedRanks.has(r)) {
            nextRanked[id] = r;
            usedRanks.add(r);
            break;
          }
        }
      } else {
        usedRanks.add(currentRank);
      }
    });

    setValidationError(null);
    onUpdateDraft({
      ...draft,
      selectedAiTools25: nextSelected,
      rankedAiTools26: nextRanked,
      updatedAt: new Date().toISOString(),
    });
  };

  const setRank26 = (toolId: string, newRank: number) => {
    if (draft.confirmedLocked) return;
    // Swap rank cleanly so 1..5 remains strictly unique across the 5 selected tools
    const currentRank = draft.rankedAiTools26[toolId];
    const updatedRanks = { ...draft.rankedAiTools26 };
    const toolHoldingNewRank = draft.selectedAiTools25.find(
      (id) => id !== toolId && updatedRanks[id] === newRank
    );

    updatedRanks[toolId] = newRank;
    if (toolHoldingNewRank && currentRank) {
      updatedRanks[toolHoldingNewRank] = currentRank;
    }

    onUpdateDraft({
      ...draft,
      rankedAiTools26: updatedRanks,
      updatedAt: new Date().toISOString(),
    });
  };

  const validatePage = (targetPage: number): string | null => {
    if (targetPage === 1) {
      if (!draft.fullName.trim()) return 'Please enter your Full Name for AI Detective verification.';
      if (!draft.age.trim()) return 'Please enter your Age.';
      if (!draft.programAndYear.trim()) return 'Please enter your Program & Year Level.';
      if (!draft.dailyAiHours) return 'Please select your Daily AI Usage duration.';
      if (!draft.primaryDevice) return 'Please select your Primary Device.';
    }
    if (targetPage === 2) {
      const missing = LIKERT_QUESTIONS.filter((q) => !draft.likertAnswers[q.id]);
      if (missing.length > 0) {
        return `Not yet done answering: ${missing.length} Likert statement(s) in Sections 2.1–2.4 still need a rating.`;
      }
    }
    if (targetPage === 3) {
      if (draft.selectedAiTools25.length !== 5) {
        return `Please select exactly 5 AI tools in Section 2.5 (currently ${draft.selectedAiTools25.length} selected).`;
      }
      const ranks = draft.selectedAiTools25.map((id) => draft.rankedAiTools26[id]);
      const uniqueRanks = new Set(ranks.filter((r) => r >= 1 && r <= 5));
      if (uniqueRanks.size !== 5) {
        return 'Please assign unique rankings 1 through 5 for all five AI tools in Section 2.6.';
      }
    }
    if (targetPage === 4) {
      if (!draft.ethicsVerificationHabit) {
        return 'Please answer the source verification habit item in Section 3.';
      }
      if (!draft.institutionalPolicySupport) {
        return 'Please select your institutional AI policy preference in Section 3.';
      }
    }
    return null;
  };

  const handleNextPage = () => {
    const err = validatePage(page);
    if (err) {
      setValidationError(err);
      audioEngine.playWarningTone();
      audioEngine.speakAiPrompt('Not yet done answering. Please complete all required fields.', activeGender);
      return;
    }

    setValidationError(null);
    audioEngine.speakAiPrompt('Next.', activeGender);
    setPage((prev) => Math.min(5, prev + 1));
  };

  const handlePrevPage = () => {
    if (draft.confirmedLocked) return;
    setValidationError(null);
    setPage((prev) => Math.max(1, prev - 1));
  };

  const handleRequestFinalConfirm = () => {
    for (let p = 1; p <= 4; p++) {
      const err = validatePage(p);
      if (err) {
        setValidationError(`Page ${p} incomplete: ${err}`);
        audioEngine.playWarningTone();
        audioEngine.speakAiPrompt('Not yet done answering.', activeGender);
        setPage(p);
        return;
      }
    }
    setValidationError(null);
    setShowFinalConfirmPrompt(true);
    audioEngine.speakAiPrompt(
      'Sure ka ba na eto na ang sagot mo? Once confirmed, no more changes allowed.',
      activeGender
    );
  };

  const handleConfirmFinalLock = () => {
    const now = new Date().toISOString();
    const finalized: SurveyResponse = {
      ...draft,
      confirmedLocked: true,
      submittedAt: now,
      updatedAt: now,
    };
    setShowFinalConfirmPrompt(false);
    audioEngine.playUnlockChime();
    audioEngine.speakAiPrompt(
      'Thank you. Your final survey answers are now locked and saved to offline history.',
      activeGender
    );
    onFinalizeSubmit(finalized);
  };

  const handleDownload = async (format: 'xlsx' | 'docx' | 'html' | 'print') => {
    if (!draft.confirmedLocked) {
      setValidationError('Please confirm your final answer first before downloading.');
      return;
    }

    let fileName = '';
    let formatLabel = '';

    if (format === 'xlsx') {
      fileName = exportToExcel(draft);
      formatLabel = 'Excel Workbook (.xlsx)';
    } else if (format === 'docx') {
      fileName = await exportToDocx(draft);
      formatLabel = 'Word Document (.docx)';
    } else if (format === 'html') {
      fileName = exportToHtml(draft);
      formatLabel = 'HTML Answer Sheet (.html)';
    } else {
      fileName = `Print_R${String(draft.respondentNumber).padStart(3, '0')}`;
      formatLabel = 'Print Answer Sheet';
      window.print();
    }

    onRecordDownload(draft, format, fileName);
    setDownloadDialog({ formatLabel, fileName });
  };

  const groupedLikert = useMemo(() => {
    const groups: Record<string, typeof LIKERT_QUESTIONS> = {};
    LIKERT_QUESTIONS.forEach((q) => {
      if (!groups[q.sectionTitle]) groups[q.sectionTitle] = [];
      groups[q.sectionTitle].push(q);
    });
    return Object.entries(groups);
  }, []);

  const getToolName = (id: string) => AI_TOOLS_LIST.find((t) => t.id === id)?.name || id;

  // Locked Gate before all 5 slides are viewed
  if (!allSlidesCompleted) {
    return (
      <section id="survey-gate" className="mx-auto max-w-7xl px-6 py-16 border-b border-slate-800/80">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 sm:p-10 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-700 bg-slate-950 text-amber-400">
            <Lock className="h-7 w-7" />
          </div>
          <p className="text-xs font-medium text-amber-300">
            Survey Gate Locked · Anti-Skip Enforcement Active
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-50">
            Complete All 5 Thesis Slides to Unlock the Survey Gate
          </h2>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-300">
            Respondents are strictly prohibited from accessing the survey before viewing
            Introduction, Rationale, Objectives, Theoretical Framework, and Conceptual Framework in
            sequence. Progress:{' '}
            <span className="font-mono-tabular font-semibold text-cyan-300">
              {completedSlidesCount} of {totalSlides}
            </span>{' '}
            slides viewed.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onScrollToSlides}
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
            >
              Return to Slide {completedSlidesCount + 1}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="survey-gate" className="mx-auto max-w-7xl px-6 py-14 border-b border-slate-800/80">
      {/* Unlocked Survey Gate Header + Official Link Reference */}
      <div className="flex flex-wrap items-start justify-between gap-6 border-b border-slate-800 pb-6">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-emerald-400">
            All 5 Slides Verified · Survey Gate Unlocked
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-50">
            Student Use of AI Survey Instrument
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Auto-save is active offline. You may edit answers across Pages 1–4 before final
            confirmation. Once confirmed on Page 5, answers are permanently locked.
          </p>
        </div>

        {/* Protected Official Gate Reference */}
        <div
          onCopy={(e) => {
            e.preventDefault();
            onTriggerSecurityWarning('Attempted to copy protected Survey Gate URL');
          }}
          className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 max-w-md space-y-2 select-none"
        >
          <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
            <span>Official Thesis Survey Gate Reference</span>
            <span className="font-mono-tabular text-cyan-300">
              {respondentCount} / {MAX_RESPONDENTS} Quota
            </span>
          </div>
          <p className="truncate font-mono-tabular text-xs text-slate-300">
            {SURVEY_GATE_OFFICIAL_URL}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowEmbeddedGate((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 transition-colors cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5" />
              {showEmbeddedGate ? 'Hide Hosted Link Frame' : 'Open Hosted Link Inline'}
            </button>
            <a
              href={SURVEY_GATE_OFFICIAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-500 transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Launch External Gate
            </a>
          </div>
        </div>
      </div>

      {/* Inline Hosted Survey Gate Frame (when toggled by user) */}
      {showEmbeddedGate && (
        <div className="mt-6 rounded-2xl border border-cyan-500/40 bg-slate-900/80 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 text-xs text-slate-300">
            <span>Embedded Official Survey Gate ({SURVEY_GATE_OFFICIAL_URL})</span>
            <button
              type="button"
              onClick={() => setShowEmbeddedGate(false)}
              className="text-cyan-300 hover:underline cursor-pointer"
            >
              Close Frame
            </button>
          </div>
          <iframe
            src={SURVEY_GATE_OFFICIAL_URL}
            title="Official Student Use of AI Survey Gate"
            className="h-[540px] w-full bg-white"
          />
        </div>
      )}

      {/* 100 Respondent Cap Guard */}
      {capReached && !draft.confirmedLocked ? (
        <div className="mt-8 rounded-2xl border border-red-500/50 bg-red-500/10 p-8 text-center space-y-3">
          <Users className="mx-auto h-9 w-9 text-red-400" />
          <h3 className="font-display text-xl font-bold text-red-200">
            Maximum 100 Respondents Reached ({respondentCount} / {MAX_RESPONDENTS})
          </h3>
          <p className="mx-auto max-w-xl text-sm text-red-200/85">
            The AI Detective system has recorded all 100 permitted respondents. New submissions are
            now closed unless the administrator removes records using the admin password in View
            History.
          </p>
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8 space-y-6">
          {/* Page Stepper & AI Detective Status */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
              {[
                { num: 1, label: '1. Profile' },
                { num: 2, label: '2. Sections 2.1–2.4' },
                { num: 3, label: '3. 2.5 & 2.6 Rank' },
                { num: 4, label: '4. Ethics' },
                { num: 5, label: '5. Final Review' },
              ].map((tab) => {
                const isActive = page === tab.num;
                return (
                  <button
                    key={tab.num}
                    type="button"
                    disabled={draft.confirmedLocked && tab.num !== 5}
                    onClick={() => {
                      if (!draft.confirmedLocked) {
                        setValidationError(null);
                        setPage(tab.num);
                      }
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      isActive
                        ? 'bg-cyan-500 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-300">
              <UserCheck className="h-4 w-4 text-cyan-400" />
              <span>
                Respondent{' '}
                <strong className="font-mono-tabular text-slate-100">
                  #{draft.respondentNumber}
                </strong>{' '}
                · AI Voice:{' '}
                <strong className="text-cyan-300 capitalize">{activeGender}</strong>
              </span>
            </div>
          </div>

          {validationError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
            >
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* PAGE 1: PROFILE & AI DETECTIVE */}
          {page === 1 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="resp-name" className="block text-sm font-medium text-slate-200">
                    Full Name (AI Detective Gender Analysis)
                  </label>
                  <input
                    id="resp-name"
                    type="text"
                    disabled={draft.confirmedLocked}
                    value={draft.fullName}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g., Juan Dela Cruz or Maria Clara Santos"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                  <p className="text-xs text-cyan-300">
                    AI Detective: <span className="capitalize font-semibold">{draft.detectedGender}</span> —{' '}
                    <span className="text-slate-400">{draft.detectionReason}</span>
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="block text-sm font-medium text-slate-200">
                    Voice & Gender Profile Confirmation
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    {(['male', 'female'] as GenderType[]).map((g) => (
                      <button
                        key={g}
                        type="button"
                        disabled={draft.confirmedLocked}
                        onClick={() => {
                          updateField('confirmedGender', g);
                          audioEngine.speakAiPrompt(
                            g === 'male'
                              ? 'Male AI voice activated for your session.'
                              : 'Female AI voice activated for your session.',
                            g
                          );
                        }}
                        className={`rounded-lg border px-4 py-2.5 text-sm font-medium capitalize transition-colors cursor-pointer ${
                          draft.confirmedGender === g
                            ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                            : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {g} AI Voice
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="resp-age" className="block text-sm font-medium text-slate-200">
                    Age
                  </label>
                  <input
                    id="resp-age"
                    type="number"
                    min={15}
                    max={65}
                    disabled={draft.confirmedLocked}
                    value={draft.age}
                    onChange={(e) => updateField('age', e.target.value)}
                    placeholder="e.g., 21"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="resp-program" className="block text-sm font-medium text-slate-200">
                    Academic Program & Year Level
                  </label>
                  <input
                    id="resp-program"
                    type="text"
                    disabled={draft.confirmedLocked}
                    value={draft.programAndYear}
                    onChange={(e) => updateField('programAndYear', e.target.value)}
                    placeholder="e.g., BS Computer Science - 4th Year"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="resp-hours" className="block text-sm font-medium text-slate-200">
                    Daily AI Usage Duration
                  </label>
                  <select
                    id="resp-hours"
                    disabled={draft.confirmedLocked}
                    value={draft.dailyAiHours}
                    onChange={(e) => updateField('dailyAiHours', e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="">Select duration...</option>
                    <option value="Less than 1 hour/day">Less than 1 hour/day</option>
                    <option value="1 – 2 hours/day">1 – 2 hours/day</option>
                    <option value="3 – 4 hours/day">3 – 4 hours/day</option>
                    <option value="5+ hours/day">5+ hours/day</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="resp-device" className="block text-sm font-medium text-slate-200">
                    Primary Device for AI Tools
                  </label>
                  <select
                    id="resp-device"
                    disabled={draft.confirmedLocked}
                    value={draft.primaryDevice}
                    onChange={(e) => updateField('primaryDevice', e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="">Select primary device...</option>
                    <option value="Laptop / Desktop PC">Laptop / Desktop PC</option>
                    <option value="Smartphone">Smartphone</option>
                    <option value="Tablet / iPad">Tablet / iPad</option>
                    <option value="University Laboratory PC">University Laboratory PC</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* PAGE 2: SECTIONS 2.1 - 2.4 LIKERT */}
          {page === 2 && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 border-b border-slate-800 pb-3">
                <span>Rating Scale: 1 = Strongly Disagree · 2 = Disagree · 3 = Neutral · 4 = Agree · 5 = Strongly Agree</span>
                <span className="font-mono-tabular text-cyan-300">
                  {Object.keys(draft.likertAnswers).length} / {LIKERT_QUESTIONS.length} Answered
                </span>
              </div>

              {groupedLikert.map(([sectionTitle, questions]) => (
                <div key={sectionTitle} className="space-y-4">
                  <h3 className="font-display text-lg font-semibold text-cyan-200">
                    {sectionTitle}
                  </h3>
                  <div className="space-y-3">
                    {questions.map((q) => (
                      <div
                        key={q.id}
                        className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <p className="text-sm text-slate-200 max-w-2xl">{q.prompt}</p>
                        <div className="flex items-center gap-2 shrink-0">
                          {LIKERT_LABELS.map((opt) => {
                            const selected = draft.likertAnswers[q.id] === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                title={opt.label}
                                disabled={draft.confirmedLocked}
                                onClick={() => setLikertValue(q.id, opt.value)}
                                className={`h-10 w-10 rounded-lg border font-mono-tabular text-sm font-semibold transition-colors cursor-pointer ${
                                  selected
                                    ? 'border-cyan-400 bg-cyan-500 text-slate-950'
                                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                                }`}
                              >
                                {opt.short}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* PAGE 3: SECTION 2.5 -> 2.6 AUTO-LINKED RANKING */}
          {page === 3 && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              {/* Section 2.5 */}
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-cyan-200">
                    Section 2.5: Select Your 5 AI Tool Preferences
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Choose exactly five (5) AI tools you utilize. Whatever you select here is
                    automatically locked as your exact choice set in Section 2.6.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {AI_TOOLS_LIST.map((tool) => {
                    const checked = draft.selectedAiTools25.includes(tool.id);
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        disabled={draft.confirmedLocked}
                        onClick={() => toggleAiTool25(tool.id)}
                        className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                          checked
                            ? 'border-cyan-400 bg-cyan-500/15 text-slate-50'
                            : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-medium">{tool.name}</p>
                          <p className="text-xs text-slate-400">{tool.category}</p>
                        </div>
                        <span
                          className={`font-mono-tabular text-xs font-semibold ${
                            checked ? 'text-cyan-300' : 'text-slate-500'
                          }`}
                        >
                          {checked ? 'Selected' : 'Select'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 2.6 */}
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-cyan-200">
                    Section 2.6: Rank Your Selected Preferences (1 to 5)
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Auto-inherited from Section 2.5 (no changing tools here). Assign{' '}
                    <strong className="text-slate-200">Rank 1 (Most Frequently Used)</strong> down to{' '}
                    <strong className="text-slate-200">Rank 5 (Rarely / Least Used)</strong>.
                  </p>
                </div>

                {draft.selectedAiTools25.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 p-8 text-center text-sm text-slate-400">
                    Select 5 AI tools in Section 2.5 on the left to populate Section 2.6 ranking.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {draft.selectedAiTools25.map((toolId) => {
                      const currentRank = draft.rankedAiTools26[toolId] || 1;
                      return (
                        <div
                          key={toolId}
                          className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-slate-100">
                                {getToolName(toolId)}
                              </p>
                              <p className="text-xs text-slate-400">
                                Locked from Section 2.5
                              </p>
                            </div>
                            <span className="font-mono-tabular text-xs font-semibold text-cyan-300">
                              Rank #{currentRank}
                            </span>
                          </div>

                          <div className="grid grid-cols-5 gap-2">
                            {[1, 2, 3, 4, 5].map((rankNum) => (
                              <button
                                key={rankNum}
                                type="button"
                                disabled={
                                  draft.confirmedLocked ||
                                  rankNum > draft.selectedAiTools25.length
                                }
                                onClick={() => setRank26(toolId, rankNum)}
                                className={`rounded-lg border py-2 font-mono-tabular text-xs font-semibold transition-colors cursor-pointer disabled:opacity-35 ${
                                  currentRank === rankNum
                                    ? 'border-cyan-400 bg-cyan-500 text-slate-950'
                                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                                }`}
                              >
                                {rankNum === 1
                                  ? '1 (Most)'
                                  : rankNum === 5
                                    ? '5 (Least)'
                                    : `#${rankNum}`}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PAGE 4: ETHICS & RECOMMENDATIONS */}
          {page === 4 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label
                  htmlFor="ethics-verify"
                  className="block text-sm font-medium text-slate-200"
                >
                  3.1 How consistently do you verify AI-generated academic outputs against scholarly
                  references?
                </label>
                <select
                  id="ethics-verify"
                  disabled={draft.confirmedLocked}
                  value={draft.ethicsVerificationHabit}
                  onChange={(e) => updateField('ethicsVerificationHabit', e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                >
                  <option value="">Select verification habit...</option>
                  <option value="Always verify every claim and citation">
                    Always verify every claim and citation
                  </option>
                  <option value="Frequently check key facts and formulas">
                    Frequently check key facts and formulas
                  </option>
                  <option value="Occasionally double-check when uncertain">
                    Occasionally double-check when uncertain
                  </option>
                  <option value="Rarely verify AI outputs">Rarely verify AI outputs</option>
                </select>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="ethics-policy"
                  className="block text-sm font-medium text-slate-200"
                >
                  3.2 Which institutional AI policy approach best supports honest student learning?
                </label>
                <select
                  id="ethics-policy"
                  disabled={draft.confirmedLocked}
                  value={draft.institutionalPolicySupport}
                  onChange={(e) => updateField('institutionalPolicySupport', e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                >
                  <option value="">Select policy recommendation...</option>
                  <option value="Guided AI usage with mandatory disclosure & citation">
                    Guided AI usage with mandatory disclosure & citation
                  </option>
                  <option value="Course-specific AI permissions set by instructors">
                    Course-specific AI permissions set by instructors
                  </option>
                  <option value="Permitted only for brainstorming and proofreading">
                    Permitted only for brainstorming and proofreading
                  </option>
                  <option value="Strict prohibition on generative AI in coursework">
                    Strict prohibition on generative AI in coursework
                  </option>
                </select>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="ethics-open"
                  className="block text-sm font-medium text-slate-200"
                >
                  3.3 Open Recommendation on Student AI Integration (Optional)
                </label>
                <textarea
                  id="ethics-open"
                  rows={4}
                  disabled={draft.confirmedLocked}
                  value={draft.openRecommendation}
                  onChange={(e) => updateField('openRecommendation', e.target.value)}
                  placeholder="Share suggestions for faculty guidelines, AI literacy workshops, or fair assessment design..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* PAGE 5: FINAL REVIEW, LOCK CONFIRMATION, & EXPORTS */}
          {page === 5 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/75 p-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-50">
                    {draft.confirmedLocked
                      ? 'Final Answers Confirmed & Permanently Locked'
                      : 'Final Review Before Locking Answers'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {draft.confirmedLocked
                      ? 'No further edits are permitted. Download your Excel, Word, or HTML answer sheet below.'
                      : 'You may return to Pages 1–4 to edit any answer. Clicking Confirm Final Answer permanently locks your submission.'}
                  </p>
                </div>

                {draft.confirmedLocked && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <ShieldCheck className="h-4 w-4" />
                    Locked Final Submission
                  </span>
                )}
              </div>

              {/* Summary Grid */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-cyan-300">Page 1 · Respondent Profile</p>
                    {!draft.confirmedLocked && (
                      <button
                        type="button"
                        onClick={() => setPage(1)}
                        className="text-xs text-slate-300 hover:text-cyan-300 underline cursor-pointer"
                      >
                        Edit Page 1
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-slate-100 font-medium">{draft.fullName || '—'}</p>
                  <p className="text-xs text-slate-400">
                    AI Detective: <span className="capitalize">{draft.confirmedGender}</span> · Age{' '}
                    {draft.age || '—'} · {draft.programAndYear || '—'}
                  </p>
                  <p className="text-xs text-slate-400">
                    {draft.dailyAiHours || '—'} · {draft.primaryDevice || '—'}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-cyan-300">
                      Page 3 · Sections 2.5 & 2.6 Ranking
                    </p>
                    {!draft.confirmedLocked && (
                      <button
                        type="button"
                        onClick={() => setPage(3)}
                        className="text-xs text-slate-300 hover:text-cyan-300 underline cursor-pointer"
                      >
                        Edit Page 3
                      </button>
                    )}
                  </div>
                  <ol className="space-y-1 text-xs text-slate-300">
                    {[...draft.selectedAiTools25]
                      .sort(
                        (a, b) =>
                          (draft.rankedAiTools26[a] || 99) - (draft.rankedAiTools26[b] || 99)
                      )
                      .map((id) => (
                        <li key={id} className="font-mono-tabular">
                          Rank #{draft.rankedAiTools26[id]}: {getToolName(id)}
                        </li>
                      ))}
                  </ol>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-cyan-300">
                      Page 2 · Likert Matrix (2.1–2.4)
                    </p>
                    {!draft.confirmedLocked && (
                      <button
                        type="button"
                        onClick={() => setPage(2)}
                        className="text-xs text-slate-300 hover:text-cyan-300 underline cursor-pointer"
                      >
                        Edit Page 2
                      </button>
                    )}
                  </div>
                  <p className="font-mono-tabular text-sm text-slate-200">
                    {Object.keys(draft.likertAnswers).length} / {LIKERT_QUESTIONS.length} items rated
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-cyan-300">
                      Page 4 · Ethics & Policy
                    </p>
                    {!draft.confirmedLocked && (
                      <button
                        type="button"
                        onClick={() => setPage(4)}
                        className="text-xs text-slate-300 hover:text-cyan-300 underline cursor-pointer"
                      >
                        Edit Page 4
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-300">
                    Verification: {draft.ethicsVerificationHabit || '—'}
                  </p>
                  <p className="text-xs text-slate-400">
                    Policy: {draft.institutionalPolicySupport || '—'}
                  </p>
                </div>
              </div>

              {/* Confirm Final Answer Action or Download Export Suite */}
              {!draft.confirmedLocked ? (
                <div className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 p-5 space-y-4">
                  {!showFinalConfirmPrompt ? (
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <p className="text-sm text-slate-200">
                        Ready to finalize? Clicking confirm locks all answers with no further
                        changes allowed.
                      </p>
                      <button
                        type="button"
                        onClick={handleRequestFinalConfirm}
                        className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Confirm Final Answer (No More Changes)
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-cyan-200">
                        Sure ka ba na eto na ang sagot mo? Once locked, you cannot change any
                        answers from Page 1 to Page 4.
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={handleConfirmFinalLock}
                          className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
                        >
                          Yes, Lock Final Answers
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowFinalConfirmPrompt(false)}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 transition-colors cursor-pointer"
                        >
                          Go Back & Edit
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="font-display text-base font-semibold text-emerald-200">
                        Download & Print Official Answer Sheet
                      </h4>
                      <p className="text-xs text-slate-300">
                        Every download automatically saves a permanent record to the Offline History
                        Viewer. Only the Admin password can remove records.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onStartNextRespondent}
                      className="rounded-lg border border-cyan-400/50 bg-slate-950 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/15 transition-colors cursor-pointer"
                    >
                      Next Respondent in Queue
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void handleDownload('xlsx')}
                      className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
                    >
                      <FileSpreadsheet className="h-4 w-4" />
                      Download Excel (.xlsx)
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDownload('docx')}
                      className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
                    >
                      <FileText className="h-4 w-4" />
                      Download Word (.docx)
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDownload('html')}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-400 transition-colors cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                      Download HTML (.html)
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDownload('print')}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-400 transition-colors cursor-pointer"
                    >
                      <Printer className="h-4 w-4" />
                      Print Sheet
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Bottom Stepper Navigation */}
          {!draft.confirmedLocked && page < 5 && (
            <div className="flex items-center justify-between border-t border-slate-800 pt-5">
              <button
                type="button"
                disabled={page === 1}
                onClick={handlePrevPage}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </button>

              <button
                type="button"
                onClick={handleNextPage}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
              >
                Next Page
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Post-Download Recorded Dialog Box */}
      {downloadDialog && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setDownloadDialog(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm animate-ease-backdrop"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-emerald-500/50 bg-slate-900 p-6 space-y-4 animate-ease-fade-in"
          >
            <div className="flex items-center gap-3 text-emerald-400">
              <CheckCircle2 className="h-6 w-6 shrink-0" />
              <h3 className="font-display text-lg font-bold text-slate-50">
                Download Saved to History
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              Your <strong className="text-slate-100">{downloadDialog.formatLabel}</strong> (
              <span className="font-mono-tabular text-xs text-cyan-300">
                {downloadDialog.fileName}
              </span>
              ) has been automatically archived in the Permanent Offline History Viewer.
            </p>
            <p className="text-xs text-slate-400">
              Respondents cannot delete archived records without the Admin password.
            </p>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setDownloadDialog(null)}
                className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
