import React, { useState } from 'react';
import { Check, ChevronDown, ChevronRight, Lock, Sparkles } from 'lucide-react';
import { ERAS, ERA_ORDER, getEraIndex } from '../data/eras';
import { getResourceDisplayName } from '../data/resources';
import { TECHNOLOGIES, TECH_ORDER } from '../data/technologies';
import { EraId, GameState, ResourceId, TechId } from '../data/types';
import { areTechPrerequisitesMet, canAfford, formatNumber } from '../engine/formulas';
import { InfoTooltip, TooltipLine } from './InfoTooltip';

interface TechnologiesTabProps {
  state: GameState;
  onResearch: (techId: TechId) => void;
}

export const TechnologiesTab: React.FC<TechnologiesTabProps> = ({ state, onResearch }) => {
  const [filter, setFilter] = useState<'active' | 'all' | 'done'>('active');
  const [collapsedEras, setCollapsedEras] = useState<Partial<Record<EraId, boolean>>>({});

  const completedCount = state.researchedTechs.length;
  const totalCount = TECH_ORDER.length;
  const currentEraIdx = getEraIndex(state.era);
  const fmt = state.settings.numberFormat;

  const toggleEra = (eraId: EraId) => {
    setCollapsedEras((prev) => ({
      ...prev,
      [eraId]: !prev[eraId],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Arbre des Technologies
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {completedCount} / {totalCount} découvertes accomplies à travers les 10 ères de l’humanité.
          </p>
        </div>

        <div
          className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] self-start sm:self-auto"
          role="group"
          aria-label="Filtrer les technologies"
        >
          {(
            [
              { id: 'active', label: 'À rechercher' },
              { id: 'all', label: 'Toutes' },
              { id: 'done', label: 'Acquises' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                filter === item.id
                  ? 'bg-[var(--accent-primary)] text-[#141311]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {ERA_ORDER.map((eraId, idx) => {
          const eraDef = ERAS[eraId];
          const eraTechs = TECH_ORDER.filter((tId) => TECHNOLOGIES[tId].era === eraId);
          const doneInEra = eraTechs.filter((id) => state.researchedTechs.includes(id)).length;

          const filteredTechs = eraTechs.filter((techId) => {
            const isDone = state.researchedTechs.includes(techId);
            if (filter === 'done') return isDone;
            if (filter === 'active') return !isDone;
            return true;
          });

          if (filteredTechs.length === 0) return null;

          // Par défaut : replie les ères futures lointaines (> ère actuelle + 1) ou les ères déjà terminées
          const defaultCollapsed =
            filter === 'all' ? idx < currentEraIdx || idx > currentEraIdx + 1 : idx > currentEraIdx + 1;
          const isCollapsed = collapsedEras[eraId] ?? defaultCollapsed;

          return (
            <section
              key={eraId}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/40 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleEra(eraId)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)]/60 transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {isCollapsed ? (
                    <ChevronRight size={16} className="text-[var(--text-muted)] shrink-0" />
                  ) : (
                    <ChevronDown size={16} className="text-[var(--accent-secondary)] shrink-0" />
                  )}
                  <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)] truncate">
                    {eraDef.periodLabel} · {eraDef.name}
                  </h3>
                </div>
                <span className="text-xs font-mono-num text-[var(--text-muted)] shrink-0">
                  {doneInEra}/{eraTechs.length}
                </span>
              </button>

              {!isCollapsed && (
                <div className="p-3.5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {filteredTechs.map((techId) => {
                    const def = TECHNOLOGIES[techId];
                    const isDone = state.researchedTechs.includes(techId);
                    const prereqsMet = areTechPrerequisitesMet(state, techId);
                    const affordable = canAfford(state.resources, def.cost);

                    const tooltipLines: TooltipLine[] = [];
                    if (def.effects.globalProductionBonus) {
                      tooltipLines.push({
                        label: 'Bonus global',
                        value: `+${Math.round(def.effects.globalProductionBonus * 100)} %`,
                        tone: 'positive',
                      });
                    }
                    if (def.effects.resourceMultiplier) {
                      for (const [rKey, pct] of Object.entries(def.effects.resourceMultiplier)) {
                        tooltipLines.push({
                          label: getResourceDisplayName(rKey as ResourceId, state.era),
                          value: `+${Math.round((pct ?? 0) * 100)} %`,
                          tone: 'positive',
                        });
                      }
                    }
                    if (def.effects.globalStorageBonus) {
                      tooltipLines.push({
                        label: 'Stockage global',
                        value: `+${Math.round(def.effects.globalStorageBonus * 100)} %`,
                        tone: 'accent',
                      });
                    }
                    if (def.effects.flatHousingBonus) {
                      tooltipLines.push({
                        label: 'Abris supplémentaires',
                        value: `+${formatNumber(def.effects.flatHousingBonus, 0, fmt)}`,
                        tone: 'accent',
                      });
                    }
                    if (def.effects.advanceToEra) {
                      tooltipLines.push({
                        label: 'Transition',
                        value: ERAS[def.effects.advanceToEra].name,
                        tone: 'accent',
                      });
                    }

                    return (
                      <article
                        key={techId}
                        className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                          isDone
                            ? 'border-emerald-500/30 bg-[var(--bg-surface)]/70'
                            : def.isEraTransition
                            ? 'border-[var(--accent-primary)]/60 bg-[var(--bg-surface)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-base font-semibold text-[var(--text-primary)]">
                              {def.name}
                            </h4>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <InfoTooltip
                                title={def.name}
                                lines={
                                  tooltipLines.length > 0
                                    ? tooltipLines
                                    : [{ label: 'Effet', value: def.effectSummary, tone: 'accent' }]
                                }
                                footer={def.effectSummary}
                              />
                              {isDone ? (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                                  <Check size={14} /> Acquise
                                </span>
                              ) : !prereqsMet ? (
                                <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                                  <Lock size={13} /> Verrouillée
                                </span>
                              ) : def.isEraTransition ? (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-secondary)]">
                                  <Sparkles size={13} /> Ère
                                </span>
                              ) : null}
                            </div>
                          </div>

                          <p className="mt-1.5 text-xs text-[var(--text-muted)] leading-relaxed">
                            {def.description}
                          </p>

                          <p className="mt-3 text-xs font-medium text-[var(--accent-secondary)]">
                            {def.effectSummary}
                          </p>

                          {def.prerequisites.length > 0 && !isDone && (
                            <p className="mt-2 text-[11px] text-[var(--text-muted)]">
                              Prérequis :{' '}
                              {def.prerequisites.map((reqId, i) => {
                                const reqDone = state.researchedTechs.includes(reqId);
                                return (
                                  <span
                                    key={reqId}
                                    className={
                                      reqDone
                                        ? 'text-emerald-400/90'
                                        : 'text-[var(--text-secondary)]'
                                    }
                                  >
                                    {i > 0 ? ', ' : ''}
                                    {TECHNOLOGIES[reqId].name}
                                  </span>
                                );
                              })}
                            </p>
                          )}
                        </div>

                        {!isDone && (
                          <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
                            <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-xs font-mono-num">
                              {Object.entries(def.cost).map(([resKey, amount]) => {
                                const res = resKey as ResourceId;
                                const ok = (state.resources[res] ?? 0) >= (amount ?? 0);
                                return (
                                  <span
                                    key={res}
                                    className={
                                      ok ? 'text-[var(--text-secondary)]' : 'text-rose-400'
                                    }
                                  >
                                    {formatNumber(amount ?? 0, 0, fmt)}{' '}
                                    {getResourceDisplayName(res, state.era)}
                                  </span>
                                );
                              })}
                            </div>

                            <button
                              type="button"
                              disabled={!prereqsMet || !affordable}
                              onClick={() => onResearch(techId)}
                              className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                                prereqsMet && affordable
                                  ? 'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[#141311] active:scale-[0.98] cursor-pointer'
                                  : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] cursor-not-allowed opacity-60'
                              }`}
                            >
                              Rechercher
                            </button>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
