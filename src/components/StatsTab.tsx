import React, { useState } from 'react';
import { Award, Check, Lock, TrendingUp } from 'lucide-react';
import { ACHIEVEMENTS, ACHIEVEMENT_ORDER } from '../data/achievements';
import { RESOURCE_ORDER, getResourceDisplayName } from '../data/resources';
import { GameState } from '../data/types';
import {
  formatDuration,
  formatNumber,
  formatRate,
  getAchievementBonuses,
  getProductionRates,
} from '../engine/formulas';

interface StatsTabProps {
  state: GameState;
}

export const StatsTab: React.FC<StatsTabProps> = ({ state }) => {
  const [chartMetric, setChartMetric] = useState<'pop' | 'scienceRate'>('pop');
  const fmt = state.settings.numberFormat;
  const { net } = getProductionRates(state);
  const achBonuses = getAchievementBonuses(state);
  const unlockedSet = new Set(state.achievements);

  const history =
    state.history.length >= 2
      ? state.history
      : [
          ...state.history,
          {
            t: Math.round(state.stats.totalPlayTimeSec),
            pop: state.population,
            scienceRate: state.history[0]?.scienceRate ?? 0,
          },
        ];

  const values = history.map((pt) => (chartMetric === 'pop' ? pt.pop : pt.scienceRate));
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = Math.max(1, maxVal - minVal);

  const svgWidth = 600;
  const svgHeight = 160;
  const padX = 12;
  const padY = 14;
  const innerW = svgWidth - padX * 2;
  const innerH = svgHeight - padY * 2;

  const points = history.map((pt, idx) => {
    const x = padX + (idx / Math.max(1, history.length - 1)) * innerW;
    const val = chartMetric === 'pop' ? pt.pop : pt.scienceRate;
    const y = padY + innerH - ((val - minVal) / span) * innerH;
    return { x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padY + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padY + innerH).toFixed(1)} Z`;

  const unlockedRes = RESOURCE_ORDER.filter((id) => state.unlockedResources[id]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Statistiques & Succès
        </h2>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Suivez l’essor de votre civilisation, vos records de production et vos trophées permanents.
        </p>
      </div>

      {/* KPI généraux */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Temps total</p>
          <p className="mt-1 font-mono-num text-lg font-semibold text-[var(--text-primary)]">
            {formatDuration(state.stats.totalPlayTimeSec)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Récoltes manuelles</p>
          <p className="mt-1 font-mono-num text-lg font-semibold text-[var(--text-primary)]">
            {formatNumber(state.stats.manualGathers, 0, fmt)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Bâtiments bâtis</p>
          <p className="mt-1 font-mono-num text-lg font-semibold text-[var(--text-primary)]">
            {formatNumber(state.stats.buildingsBuilt, 0, fmt)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Événements gérés</p>
          <p className="mt-1 font-mono-num text-lg font-semibold text-[var(--text-primary)]">
            {formatNumber(state.stats.eventsResolved, 0, fmt)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Actes diplomatiques</p>
          <p className="mt-1 font-mono-num text-lg font-semibold text-[var(--text-primary)]">
            {formatNumber(
              (state.stats.tradesCompleted ?? 0) + (state.stats.raidsConducted ?? 0),
              0,
              fmt
            )}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Prestiges</p>
          <p className="mt-1 font-mono-num text-lg font-semibold text-[var(--accent-secondary)]">
            {state.prestige.resets} ({state.prestige.starShards} Éclats)
          </p>
        </div>
      </section>

      {/* Graphique SVG + Tableau de production */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-[var(--accent-primary)]" />
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                Courbe d’évolution
              </h3>
            </div>

            <div
              className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)]"
              role="group"
              aria-label="Métrique du graphique"
            >
              <button
                type="button"
                onClick={() => setChartMetric('pop')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  chartMetric === 'pop'
                    ? 'bg-[var(--accent-primary)] text-[#141311]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Population
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('scienceRate')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  chartMetric === 'scienceRate'
                    ? 'bg-[var(--accent-primary)] text-[#141311]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Science /s
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
            <div className="flex justify-between text-[11px] font-mono-num text-[var(--text-muted)] mb-1">
              <span>
                Max :{' '}
                {chartMetric === 'pop'
                  ? formatNumber(maxVal, 0, fmt)
                  : `${formatNumber(maxVal, 1, fmt)}/s`}
              </span>
              <span>
                Actuel :{' '}
                {chartMetric === 'pop'
                  ? formatNumber(values[values.length - 1], 0, fmt)
                  : `${formatNumber(values[values.length - 1], 1, fmt)}/s`}
              </span>
            </div>

            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-40 overflow-visible"
              role="img"
              aria-label={`Évolution de ${chartMetric === 'pop' ? 'la population' : 'la science par seconde'}`}
            >
              <defs>
                <linearGradient id="statsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[0.25, 0.5, 0.75].map((ratio) => {
                const y = padY + innerH * ratio;
                return (
                  <line
                    key={ratio}
                    x1={padX}
                    y1={y}
                    x2={svgWidth - padX}
                    y2={y}
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="4 4"
                  />
                );
              })}

              <path d={areaPath} fill="url(#statsAreaGrad)" />
              <path
                d={linePath}
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {points.length > 0 && (
                <circle
                  cx={points[points.length - 1].x}
                  cy={points[points.length - 1].y}
                  r="4"
                  fill="var(--accent-secondary)"
                />
              )}
            </svg>

            <div className="flex justify-between text-[10px] font-mono-num text-[var(--text-muted)] mt-1">
              <span>{formatDuration(history[0].t)}</span>
              <span>Échantillonnage toutes les 10s</span>
              <span>{formatDuration(history[history.length - 1].t)}</span>
            </div>
          </div>
        </section>

        {/* Records & totaux par ressource */}
        <section className="lg:col-span-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
          <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
            Rendements & Cumul par ressource
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                  <th className="py-2 text-left font-medium">Ressource</th>
                  <th className="py-2 text-right font-medium">Net actuel</th>
                  <th className="py-2 text-right font-medium">Record brut</th>
                  <th className="py-2 text-right font-medium">Total produit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {unlockedRes.map((resId) => (
                  <tr key={resId}>
                    <td className="py-2 text-[var(--text-primary)] font-medium">
                      {getResourceDisplayName(resId, state.era)}
                    </td>
                    <td
                      className={`py-2 text-right font-mono-num ${
                        net[resId] >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {formatRate(net[resId], fmt)}
                    </td>
                    <td className="py-2 text-right font-mono-num text-[var(--text-secondary)]">
                      {formatRate(state.stats.peakRates?.[resId] ?? 0, fmt)}
                    </td>
                    <td className="py-2 text-right font-mono-num text-[var(--accent-secondary)]">
                      {formatNumber(Math.floor(state.stats.totalProduced?.[resId] ?? 0), 0, fmt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Succès / Trophées */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award size={18} className="text-[var(--accent-secondary)]" />
            <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Succès & Trophées
            </h3>
          </div>
          <p className="text-xs font-mono-num text-[var(--text-secondary)]">
            {state.achievements.length} / {ACHIEVEMENT_ORDER.length} débloqués
            {achBonuses.globalBonus > 0
              ? ` · +${Math.round(achBonuses.globalBonus * 100)}% prod. globale permanente`
              : ''}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ACHIEVEMENT_ORDER.map((achId) => {
            const def = ACHIEVEMENTS[achId];
            const unlocked = unlockedSet.has(achId);
            return (
              <article
                key={achId}
                className={`rounded-xl border p-4 transition-colors ${
                  unlocked
                    ? 'border-emerald-500/40 bg-[var(--bg-surface)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/45 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                    {def.name}
                  </h4>
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 shrink-0">
                      <Check size={14} /> Obtenu
                    </span>
                  ) : (
                    <Lock size={13} className="text-[var(--text-muted)] shrink-0 mt-0.5" />
                  )}
                </div>
                <p className="mt-1 text-xs text-[var(--text-muted)] leading-relaxed">
                  {def.description}
                </p>
                <p
                  className={`mt-2 text-xs font-medium ${
                    unlocked ? 'text-[var(--accent-secondary)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  Bonus permanent : {def.bonusLabel}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
