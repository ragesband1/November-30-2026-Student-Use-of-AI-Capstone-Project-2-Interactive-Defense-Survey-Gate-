import { ShieldAlert } from 'lucide-react';

interface SecurityGuardModalProps {
  open: boolean;
  triggerReason: string;
  onChooseLeaveQueue: () => void;
  onChooseHonestContinue: () => void;
}

export function SecurityGuardModal({
  open,
  triggerReason,
  onChooseLeaveQueue,
  onChooseHonestContinue,
}: SecurityGuardModalProps) {
  if (!open) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="security-dialog-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md animate-ease-backdrop"
    >
      <div className="w-full max-w-lg rounded-2xl border border-red-500/60 bg-slate-900 p-6 sm:p-7 shadow-2xl animate-ease-fade-in">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-red-500/15 p-2.5 text-red-400 shrink-0">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-red-400">
              Anti-Cheating & Survey Queue Protection
            </p>
            <h2
              id="security-dialog-title"
              className="mt-1 font-display text-xl font-bold text-slate-50"
            >
              Huwag ka na mag-survey — Mamili ka: Pwede o Hindi?
            </h2>
          </div>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
          <p className="rounded-lg border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-xs text-amber-300">
            Detected Action: {triggerReason}
          </p>
          <p>
            Bawal ang right-click, View Page Source, Inspect Element, at pagkopya ng survey link.
            Piliin kung lalabas ka na sa pila para sa susunod na respondent, o kung honest kang
            magsasagot nang tapat:
          </p>
          <ul className="space-y-1.5 text-xs text-slate-400">
            <li>
              <strong className="text-slate-200">Pwede (Huwag na sumagot):</strong> Ire-reset ang
              iyong session para makapagsagot na ang susunod na nakapila.
            </li>
            <li>
              <strong className="text-slate-200">Hindi (Honest ako):</strong> Itutuloy mo ang
              tapat na pagsagot nang hindi nawawala ang iyong slot sa pila.
            </li>
          </ul>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onChooseLeaveQueue}
            className="flex-1 rounded-lg border border-red-500/50 bg-red-500/15 px-4 py-2.5 text-sm font-semibold text-red-200 hover:bg-red-500/25 transition-colors cursor-pointer"
          >
            Pwede — Huwag na mag-survey (Next Respondent)
          </button>

          <button
            type="button"
            onClick={onChooseHonestContinue}
            className="flex-1 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
          >
            Hindi — Honest ako, sasagot nang tapat
          </button>
        </div>
      </div>
    </div>
  );
}
