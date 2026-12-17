import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { ERAS } from '../data/eras';
import { EraId } from '../data/types';

interface EraTransitionModalProps {
  eraId: EraId;
  onContinue: () => void;
}

export const EraTransitionModal: React.FC<EraTransitionModalProps> = ({ eraId, onContinue }) => {
  const era = ERAS[eraId];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="era-transition-title"
    >
      <div className="animate-modal-in w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl">
        <div
          className="relative h-52 sm:h-60 w-full"
          style={{ background: era.fallbackGradient }}
        >
          <img
            src={era.imagePath}
            alt={era.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(16,17,20,0.15) 0%, rgba(27,30,35,0.96) 100%)',
            }}
          />
          <div className="absolute bottom-4 left-6 right-6">
            <p className="text-xs font-medium text-[var(--accent-secondary)]">
              {era.periodLabel}
            </p>
            <h2
              id="era-transition-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[#f7f2eb]"
            >
              {era.name}
            </h2>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {era.narrativeIntro}
          </p>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              Nouveaux horizons débloqués
            </p>
            <ul className="space-y-1.5">
              {era.unlockHighlights.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-xs text-[var(--text-secondary)]"
                >
                  <Check size={14} className="text-[var(--accent-secondary)] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onContinue}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-sm font-semibold text-[#141311] cursor-pointer"
            >
              <span>Poursuivre l’épopée</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
