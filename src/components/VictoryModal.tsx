import React from 'react';
import { Sparkles, Star } from 'lucide-react';
import { ERAS } from '../data/eras';
import { CELESTIAL_ORDER } from '../data/spaceMap';
import { GameState } from '../data/types';
import {
  SHARD_BONUS_PER_SHARD,
  calculatePrestigeReward,
  formatDuration,
  formatNumber,
} from '../engine/formulas';

interface VictoryModalProps {
  state: GameState;
  onTriggerPrestige: () => void;
  onContinuePlaying: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  state,
  onTriggerPrestige,
  onContinuePlaying,
}) => {
  const era = ERAS.galactic;
  const reward = calculatePrestigeReward(state);
  const colonizedCount = CELESTIAL_ORDER.filter(
    (id) => state.colonizedBodies[id] === 'colonized'
  ).length;
  const nextTotalShards = state.prestige.starShards + reward;
  const nextBonusPct = Math.round(nextTotalShards * SHARD_BONUS_PER_SHARD * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-modal-title"
    >
      <div className="animate-modal-in w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--accent-primary)] bg-[var(--bg-surface)] shadow-2xl">
        <div className="relative h-56 w-full" style={{ background: era.fallbackGradient }}>
          <img
            src={era.imagePath}
            alt="Sphère de Dyson achevée"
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
                'linear-gradient(180deg, rgba(10,9,13,0.15) 0%, rgba(19,17,24,0.98) 100%)',
            }}
          />
          <div className="absolute bottom-4 left-6 right-6">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-secondary)]">
              <Sparkles size={14} /> Sphère de Dyson complétée à 100 %
            </p>
            <h2
              id="victory-modal-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[#fbf6e8] mt-0.5"
            >
              Des silex aux étoiles
            </h2>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            La dernière plaque dorée s’emboîte autour de votre étoile mère. En quelques millénaires, la petite tribu grelottant autour d’un feu de camp est devenue une civilisation galactique maîtresse d’un soleil tout entier.
          </p>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
              <p className="text-[11px] text-[var(--text-muted)]">Temps total</p>
              <p className="font-mono-num text-sm font-semibold text-[var(--text-primary)] mt-0.5">
                {formatDuration(state.stats.totalPlayTimeSec)}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
              <p className="text-[11px] text-[var(--text-muted)]">Mondes colonisés</p>
              <p className="font-mono-num text-sm font-semibold text-[var(--text-primary)] mt-0.5">
                {colonizedCount}/{CELESTIAL_ORDER.length}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
              <p className="text-[11px] text-[var(--text-muted)]">Population</p>
              <p className="font-mono-num text-sm font-semibold text-[var(--text-primary)] mt-0.5">
                {formatNumber(state.population, 0, state.settings.numberFormat)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--accent-primary)]/50 bg-[var(--bg-canvas)] p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-secondary)]">
              <Star size={16} />
              <span>Prestige : +{reward} Éclats d’Étoiles disponibles</span>
            </div>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Lancer une <strong>Nouvelle Ère Cosmique</strong> recommence l’aventure à l’Âge de pierre avec un bonus permanent total de{' '}
              <span className="font-mono-num text-[var(--text-primary)]">+{nextBonusPct} %</span>{' '}
              sur toute la production et la vitesse de recherche.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onContinuePlaying}
              className="px-4 py-2.5 min-h-[42px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)] text-xs sm:text-sm font-medium text-[var(--text-primary)] cursor-pointer"
            >
              Continuer dans l’Empire
            </button>
            <button
              type="button"
              onClick={onTriggerPrestige}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-xs sm:text-sm font-semibold text-[#141311] cursor-pointer"
            >
              <Sparkles size={16} />
              <span>Nouvelle Ère Cosmique (+{reward} Éclats)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
