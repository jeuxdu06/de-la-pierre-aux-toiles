import React from 'react';
import { Clock } from 'lucide-react';
import { RESOURCE_ORDER, getResourceDisplayName } from '../data/resources';
import { EraId, NumberFormatMode, OfflineSummary } from '../data/types';
import { formatDuration, formatNumber } from '../engine/formulas';

interface OfflineModalProps {
  summary: OfflineSummary;
  era: EraId;
  numberFormat?: NumberFormatMode;
  onClose: () => void;
}

export const OfflineModal: React.FC<OfflineModalProps> = ({
  summary,
  era,
  numberFormat = 'compact',
  onClose,
}) => {
  const gainedEntries = RESOURCE_ORDER.filter((id) => (summary.gained[id] ?? 0) !== 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="offline-modal-title"
    >
      <div className="animate-modal-in w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 space-y-4 shadow-2xl">
        <div className="flex items-center gap-2.5 text-[var(--accent-secondary)]">
          <Clock size={18} />
          <span className="text-xs font-medium">
            Absence : {formatDuration(summary.elapsedSeconds)}
          </span>
        </div>

        <h2
          id="offline-modal-title"
          className="font-display text-xl font-bold text-[var(--text-primary)]"
        >
          Votre peuple a travaillé pendant votre absence
        </h2>

        {gainedEntries.length > 0 || summary.populationGained > 0 ? (
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-2">
            {gainedEntries.map((resId) => {
              const val = summary.gained[resId] ?? 0;
              return (
                <div
                  key={resId}
                  className="flex items-center justify-between text-sm font-mono-num"
                >
                  <span className="text-[var(--text-secondary)]">
                    {getResourceDisplayName(resId, era)}
                  </span>
                  <span className={val >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {val >= 0 ? '+' : ''}
                    {formatNumber(val, 0, numberFormat)}
                  </span>
                </div>
              );
            })}
            {summary.populationGained > 0 && (
              <div className="flex items-center justify-between text-sm font-mono-num pt-1 border-t border-[var(--border-hairline)]">
                <span className="text-[var(--text-secondary)]">Nouveaux habitants</span>
                <span className="text-[var(--accent-secondary)]">+{summary.populationGained}</span>
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-[var(--text-muted)]">
            Vos entrepôts étaient déjà pleins ou aucune production passive n’était encore active.
          </p>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 min-h-[42px] rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-sm font-semibold text-[#141311] cursor-pointer"
          >
            Reprendre la partie
          </button>
        </div>
      </div>
    </div>
  );
};
