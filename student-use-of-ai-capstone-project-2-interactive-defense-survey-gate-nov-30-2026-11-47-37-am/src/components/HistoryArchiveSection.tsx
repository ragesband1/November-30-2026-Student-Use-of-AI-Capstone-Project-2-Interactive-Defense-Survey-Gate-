import {
  Archive,
  Eye,
  FileSpreadsheet,
  FileText,
  Globe,
  Lock,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { AI_TOOLS_LIST, LIKERT_QUESTIONS, MAX_RESPONDENTS } from '../data/thesisSlides';
import { HistoryRecord } from '../types/thesis';
import {
  ADMIN_PASSWORD,
  exportToDocx,
  exportToExcel,
  exportToHtml,
} from '../utils/storageAndExport';

interface HistoryArchiveSectionProps {
  records: HistoryRecord[];
  respondentCount: number;
  onDeleteRecord: (recordId: string, respondentId: string) => void;
}

export function HistoryArchiveSection({
  records,
  respondentCount,
  onDeleteRecord,
}: HistoryArchiveSectionProps) {
  const [inspectRecord, setInspectRecord] = useState<HistoryRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HistoryRecord | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const getToolName = (id: string) => AI_TOOLS_LIST.find((t) => t.id === id)?.name || id;

  const handleConfirmDelete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteTarget) return;

    if (passwordInput.trim() !== ADMIN_PASSWORD) {
      setPasswordError(
        'Incorrect admin password. Only the Administrator can delete downloaded files and survey answer sheets.'
      );
      return;
    }

    onDeleteRecord(deleteTarget.id, deleteTarget.responseSnapshot.id);
    setDeleteTarget(null);
    setPasswordInput('');
    setPasswordError(null);
  };

  return (
    <section id="history-archive" className="mx-auto max-w-7xl px-6 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-cyan-300">
            Offline Persistent Storage · LocalStorage & IndexedDB Synced
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-50">
            Permanent History & Respondent Answer Sheets
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Every submitted survey and downloaded file (Excel, Word, HTML, or Print) stays saved
            locally for offline viewing. Deleting any entry requires the administrator password.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/75 px-4 py-2.5 text-xs text-slate-300">
          <span>Active Respondents: </span>
          <strong className="font-mono-tabular text-cyan-300">
            {respondentCount} / {MAX_RESPONDENTS}
          </strong>
          <span className="mx-2 text-slate-600">·</span>
          <span>Logged Events: </span>
          <strong className="font-mono-tabular text-slate-100">{records.length}</strong>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center space-y-2">
          <Archive className="mx-auto h-8 w-8 text-slate-500" />
          <p className="text-sm font-medium text-slate-300">No archived downloads or answer sheets yet</p>
          <p className="text-xs text-slate-500">
            Completed survey confirmations and exported files will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-950/70 text-xs text-slate-400">
              <tr>
                <th className="px-4 py-3.5 font-medium">Respondent</th>
                <th className="px-4 py-3.5 font-medium">Name & Gender</th>
                <th className="px-4 py-3.5 font-medium">Action / Format</th>
                <th className="px-4 py-3.5 font-medium">File Reference</th>
                <th className="px-4 py-3.5 font-medium">Saved Timestamp</th>
                <th className="px-4 py-3.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {records.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-900/80 transition-colors">
                  <td className="px-4 py-3.5 font-mono-tabular text-xs font-semibold text-cyan-300">
                    #{String(rec.respondentNumber).padStart(3, '0')}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-100">{rec.respondentName}</p>
                    <p className="text-xs text-slate-400 capitalize">
                      {rec.gender} · {rec.responseSnapshot.programAndYear || 'Student'}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs uppercase font-mono-tabular text-slate-300">
                    {rec.format === 'survey_submit' ? 'Confirmed Sheet' : rec.format}
                  </td>
                  <td className="px-4 py-3.5 font-mono-tabular text-xs text-slate-400 max-w-[210px] truncate">
                    {rec.fileName}
                  </td>
                  <td className="px-4 py-3.5 font-mono-tabular text-xs text-slate-400">
                    {new Date(rec.timestamp).toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setInspectRecord(rec)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400 hover:text-cyan-200 transition-colors cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Inspect
                      </button>

                      <button
                        type="button"
                        title="Re-export Excel"
                        onClick={() => exportToExcel(rec.responseSnapshot)}
                        className="rounded-lg border border-slate-700 bg-slate-950 p-1.5 text-slate-300 hover:border-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                      >
                        <FileSpreadsheet className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        title="Re-export Word DOCX"
                        onClick={() => void exportToDocx(rec.responseSnapshot)}
                        className="rounded-lg border border-slate-700 bg-slate-950 p-1.5 text-slate-300 hover:border-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        title="Re-export HTML"
                        onClick={() => exportToHtml(rec.responseSnapshot)}
                        className="rounded-lg border border-slate-700 bg-slate-950 p-1.5 text-slate-300 hover:border-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
                      >
                        <Globe className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setDeleteTarget(rec);
                          setPasswordInput('');
                          setPasswordError(null);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-500/10 px-2.5 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/20 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Inspect Offline Answer Sheet Modal */}
      {inspectRecord && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setInspectRecord(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm animate-ease-backdrop"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 sm:p-7 space-y-5 animate-ease-fade-in"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <p className="font-mono-tabular text-xs text-cyan-300">
                  Respondent #{String(inspectRecord.respondentNumber).padStart(3, '0')} · Offline Answer Sheet
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-slate-50">
                  {inspectRecord.respondentName}
                </h3>
                <p className="text-xs text-slate-400 capitalize">
                  {inspectRecord.gender} · Age {inspectRecord.responseSnapshot.age} ·{' '}
                  {inspectRecord.responseSnapshot.programAndYear}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectRecord(null)}
                className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <h4 className="text-xs font-semibold text-cyan-300 mb-2">
                  Sections 2.5 & 2.6: AI Preferences Ranking (1 = Most Used, 5 = Least Used)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-200">
                  {[...inspectRecord.responseSnapshot.selectedAiTools25]
                    .sort(
                      (a, b) =>
                        (inspectRecord.responseSnapshot.rankedAiTools26[a] || 99) -
                        (inspectRecord.responseSnapshot.rankedAiTools26[b] || 99)
                    )
                    .map((id) => (
                      <div key={id} className="font-mono-tabular">
                        Rank #{inspectRecord.responseSnapshot.rankedAiTools26[id]}: {getToolName(id)}
                      </div>
                    ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
                <h4 className="text-xs font-semibold text-cyan-300">
                  Sections 2.1 – 2.4 Likert Ratings
                </h4>
                <div className="space-y-1.5 text-xs text-slate-300">
                  {LIKERT_QUESTIONS.map((q) => (
                    <div
                      key={q.id}
                      className="flex items-start justify-between gap-4 border-b border-slate-800/60 pb-1"
                    >
                      <span>
                        [{q.section}] {q.prompt}
                      </span>
                      <span className="font-mono-tabular font-semibold text-cyan-300 shrink-0">
                        {inspectRecord.responseSnapshot.likertAnswers[q.id] ?? '-'}/5
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs text-slate-300 space-y-1">
                <p>
                  <strong className="text-slate-100">Verification Habit:</strong>{' '}
                  {inspectRecord.responseSnapshot.ethicsVerificationHabit}
                </p>
                <p>
                  <strong className="text-slate-100">Policy View:</strong>{' '}
                  {inspectRecord.responseSnapshot.institutionalPolicySupport}
                </p>
                <p>
                  <strong className="text-slate-100">Open Recommendation:</strong>{' '}
                  {inspectRecord.responseSnapshot.openRecommendation || 'None'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Sheet
              </button>
              <button
                type="button"
                onClick={() => setInspectRecord(null)}
                className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Password Deletion Gate Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm animate-ease-backdrop"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleConfirmDelete}
            className="w-full max-w-md rounded-2xl border border-red-500/50 bg-slate-900 p-6 space-y-4 animate-ease-fade-in"
          >
            <div className="flex items-center gap-3 text-red-400">
              <Lock className="h-5 w-5 shrink-0" />
              <h3 className="font-display text-lg font-bold text-slate-50">
                Admin Password Required to Delete
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              Deleting <strong className="text-slate-100">{deleteTarget.fileName}</strong> will
              permanently remove both the download entry and respondent{' '}
              <strong className="text-slate-100">{deleteTarget.respondentName}</strong>’s Survey
              Gate answer sheet. Enter the administrator password to proceed.
            </p>

            <div className="space-y-2">
              <label htmlFor="admin-delete-pw" className="block text-xs font-medium text-slate-300">
                Administrator Password
              </label>
              <input
                id="admin-delete-pw"
                type="password"
                autoFocus
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  setPasswordError(null);
                }}
                placeholder="Enter admin password..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-red-400 focus:outline-none"
              />
              {passwordError && (
                <p role="alert" className="text-xs text-red-400">
                  {passwordError}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 text-xs font-medium text-slate-300 hover:border-slate-500 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-400 transition-colors cursor-pointer"
              >
                Verify & Permanently Delete
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
