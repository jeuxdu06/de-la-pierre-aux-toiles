import React from 'react';
import { Lock, Minus, Plus, RotateCcw, Sparkles } from 'lucide-react';
import { ERAS, getEraIndex } from '../data/eras';
import { JOBS, JOB_ORDER } from '../data/jobs';
import { getResourceDisplayName } from '../data/resources';
import { TECHNOLOGIES } from '../data/technologies';
import { GameState, JobId, ResourceId } from '../data/types';
import {
  FOOD_CONSUMPTION_PER_CITIZEN,
  formatNumber,
  formatRate,
  getAssignedPopulation,
  getIdlePopulation,
  getMaxPopulation,
  getProductionRates,
  isJobUnlocked,
} from '../engine/formulas';

interface PopulationTabProps {
  state: GameState;
  onAdjustJob: (jobId: JobId, delta: number) => void;
  onAutoAssign: () => void;
  onClearJobs: () => void;
}

export const PopulationTab: React.FC<PopulationTabProps> = ({
  state,
  onAdjustJob,
  onAutoAssign,
  onClearJobs,
}) => {
  const maxPop = getMaxPopulation(state);
  const assignedPop = getAssignedPopulation(state);
  const idlePop = getIdlePopulation(state);
  const { net, multipliers, jobMultipliers } = getProductionRates(state);
  const currentEraIdx = getEraIndex(state.era);
  const fmt = state.settings.numberFormat;

  const visibleJobs = JOB_ORDER.filter((jId) => getEraIndex(JOBS[jId].era) <= currentEraIdx).sort(
    (a, b) => getEraIndex(JOBS[b].era) - getEraIndex(JOBS[a].era)
  );
  const growthPct = Math.min(100, Math.round(state.populationProgress * 100));

  return (
    <div className="space-y-6">
      {/* En-tête & Synthèse démographique */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Population totale</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-bold text-[var(--text-primary)]">
              {formatNumber(state.population, 0, fmt)}
            </span>
            <span className="font-mono-num text-sm text-[var(--text-muted)]">
              / {formatNumber(maxPop, 0, fmt)} abris
            </span>
          </div>
          <div className="mt-2.5">
            <div className="flex justify-between text-[11px] text-[var(--text-muted)] mb-1">
              <span>
                {state.population >= maxPop
                  ? 'Capacité maximale atteinte'
                  : state.resources.food < 4
                  ? 'Croissance en pause (manque de vivres)'
                  : 'Croissance vers +1 habitant'}
              </span>
              {state.population < maxPop && <span className="font-mono-num">{growthPct}%</span>}
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${state.population >= maxPop ? 100 : growthPct}%`,
                  backgroundColor: 'var(--accent-primary)',
                }}
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Disponibilité des bras</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-bold text-[var(--accent-secondary)]">
              {formatNumber(idlePop, 0, fmt)}
            </span>
            <span className="text-sm text-[var(--text-secondary)]">
              {idlePop > 1 ? 'inactifs' : 'inactif'}
            </span>
          </div>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            {formatNumber(assignedPop, 0, fmt)}{' '}
            {assignedPop > 1 ? 'habitants assignés' : 'habitant assigné'} aux métiers.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Bilan alimentaire</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span
              className={`font-mono-num text-2xl font-bold ${
                net.food >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {formatRate(net.food, fmt)}
            </span>
          </div>
          <p className="mt-2 text-xs text-[var(--text-muted)] font-mono-num">
            Consommation : {formatNumber(state.population * FOOD_CONSUMPTION_PER_CITIZEN, 1, fmt)}/s (
            {FOOD_CONSUMPTION_PER_CITIZEN}/hab.)
          </p>
        </div>
      </div>

      {/* Liste des métiers */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Répartition des métiers
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Ajustez manuellement (±1 / ±5) ou répartissez automatiquement les citoyens disponibles.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={assignedPop <= 0}
              onClick={onClearJobs}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)] disabled:opacity-45 disabled:cursor-not-allowed text-xs font-medium text-[var(--text-secondary)] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw size={13} />
              <span>Tout libérer</span>
            </button>
            <button
              type="button"
              disabled={idlePop <= 0}
              onClick={onAutoAssign}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:bg-[var(--bg-elevated)] disabled:text-[var(--text-muted)] disabled:opacity-50 disabled:cursor-not-allowed text-xs font-semibold text-[#141311] cursor-pointer whitespace-nowrap"
            >
              <Sparkles size={14} />
              <span>Tout assigner ({formatNumber(idlePop, 0, fmt)})</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {visibleJobs.map((jobId) => {
            const def = JOBS[jobId];
            const unlocked = isJobUnlocked(state, jobId);
            const workers = state.jobs[jobId] ?? 0;
            const reqTech = def.requiredTech ? TECHNOLOGIES[def.requiredTech] : null;
            const jMult = jobMultipliers[jobId] ?? 1;

            return (
              <article
                key={jobId}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-4 ${
                  unlocked
                    ? 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/50 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {ERAS[def.era].name}
                      {jMult > 1 ? ` · Bonus bâtiments +${Math.round((jMult - 1) * 100)}%` : ''}
                    </p>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {def.name}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-muted)] leading-relaxed">
                      {def.description}
                    </p>
                  </div>

                  {unlocked ? (
                    <span className="font-mono-num text-xl font-bold text-[var(--accent-secondary)] shrink-0">
                      {formatNumber(workers, 0, fmt)}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] shrink-0">
                      <Lock size={13} /> Verrouillé
                    </span>
                  )}
                </div>

                {unlocked ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-hairline)]">
                    <div className="space-y-0.5 text-xs font-mono-num">
                      {Object.entries(def.productionPerSec).map(([resKey, baseVal]) => {
                        const res = resKey as ResourceId;
                        const perWorker = (baseVal ?? 0) * jMult * multipliers[res];
                        const total = perWorker * workers;
                        return (
                          <div key={res} className="text-[var(--text-secondary)]">
                            {formatRate(perWorker, fmt)} {getResourceDisplayName(res, state.era)} / hab.
                            {workers > 0 && (
                              <span className="text-emerald-400 ml-1.5">
                                (Total : {formatRate(total, fmt)})
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={workers < 5}
                        onClick={() => onAdjustJob(jobId, -5)}
                        aria-label={`Retirer 5 ${def.name}`}
                        className="h-10 px-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] disabled:opacity-35 disabled:cursor-not-allowed text-xs font-mono-num text-[var(--text-secondary)] cursor-pointer"
                      >
                        −5
                      </button>
                      <button
                        type="button"
                        disabled={workers <= 0}
                        onClick={() => onAdjustJob(jobId, -1)}
                        aria-label={`Retirer 1 ${def.name}`}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] disabled:opacity-35 disabled:cursor-not-allowed text-[var(--text-primary)] cursor-pointer"
                      >
                        <Minus size={16} />
                      </button>
                      <button
                        type="button"
                        disabled={idlePop <= 0}
                        onClick={() => onAdjustJob(jobId, 1)}
                        aria-label={`Ajouter 1 ${def.name}`}
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:bg-[var(--bg-elevated)] disabled:text-[var(--text-muted)] disabled:opacity-45 disabled:cursor-not-allowed text-[#141311] cursor-pointer"
                      >
                        <Plus size={16} />
                      </button>
                      <button
                        type="button"
                        disabled={idlePop < 5}
                        onClick={() => onAdjustJob(jobId, 5)}
                        aria-label={`Ajouter 5 ${def.name}`}
                        className="h-10 px-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] disabled:opacity-35 disabled:cursor-not-allowed text-xs font-mono-num text-[var(--text-secondary)] cursor-pointer"
                      >
                        +5
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-hairline)]">
                    Débloqué par : {reqTech ? reqTech.name : 'Technologie ultérieure'}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
