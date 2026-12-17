import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Atom,
  ChevronDown,
  ChevronRight,
  Coins,
  Droplet,
  FlaskConical,
  Hammer,
  Home,
  Lock,
  Mountain,
  Package,
  Pickaxe,
  Shield,
  Sparkles,
  Sun,
  Trees,
  Wheat,
  Zap,
} from 'lucide-react';
import { BUILDINGS, BUILDING_ORDER } from '../data/buildings';
import { ERAS, ERA_ORDER, getEraIndex } from '../data/eras';
import { JOBS } from '../data/jobs';
import { getResourceDisplayName } from '../data/resources';
import { TECHNOLOGIES, TECH_ORDER } from '../data/technologies';
import {
  BuildingId,
  BuyAmountMode,
  EraId,
  GameState,
  GameTab,
  JobId,
  ResourceId,
} from '../data/types';
import {
  DYSON_MAX_STAGES,
  canAfford,
  formatDuration,
  formatNumber,
  formatRate,
  getBuildingCost,
  getBuildingPaybackSeconds,
  getDysonStageCost,
  getIdlePopulation,
  getMaxAffordableBuildingCount,
  getMaxPopulation,
  getProductionRates,
  isBuildingUnlocked,
} from '../engine/formulas';
import { InfoTooltip, TooltipLine } from './InfoTooltip';

interface VillageTabProps {
  state: GameState;
  onGather: (res: ResourceId) => void;
  onBuyBuilding: (id: BuildingId, mode: BuyAmountMode) => void;
  onBuildDysonStage: () => void;
  onOpenVictory: () => void;
  onSetBuyAmount: (mode: BuyAmountMode) => void;
  onNavigateTab: (tab: GameTab) => void;
}

const GATHER_ACTIONS: {
  resource: ResourceId;
  label: string;
  icon: React.ReactNode;
}[] = [
  { resource: 'food', label: 'Nourriture', icon: <Wheat size={15} aria-hidden="true" /> },
  { resource: 'wood', label: 'Bois', icon: <Trees size={15} aria-hidden="true" /> },
  { resource: 'stone', label: 'Pierre', icon: <Mountain size={15} aria-hidden="true" /> },
  { resource: 'metal', label: 'Métal', icon: <Hammer size={15} aria-hidden="true" /> },
  { resource: 'gold', label: 'Or', icon: <Coins size={15} aria-hidden="true" /> },
  { resource: 'coal', label: 'Charbon', icon: <Pickaxe size={15} aria-hidden="true" /> },
  { resource: 'oil', label: 'Pétrole', icon: <Droplet size={15} aria-hidden="true" /> },
  { resource: 'uranium', label: 'Uranium', icon: <Atom size={15} aria-hidden="true" /> },
  { resource: 'antimatter', label: 'Antimatière', icon: <Sparkles size={15} aria-hidden="true" /> },
  { resource: 'energy', label: 'Énergie', icon: <Zap size={15} aria-hidden="true" /> },
  { resource: 'science', label: 'Science', icon: <FlaskConical size={15} aria-hidden="true" /> },
];

export const VillageTab: React.FC<VillageTabProps> = ({
  state,
  onGather,
  onBuyBuilding,
  onBuildDysonStage,
  onOpenVictory,
  onSetBuyAmount,
  onNavigateTab,
}) => {
  const [eraScope, setEraScope] = useState<'current' | 'all'>('all');
  const [collapsedEras, setCollapsedEras] = useState<Partial<Record<EraId, boolean>>>({});

  const eraDef = ERAS[state.era];
  const currentEraIdx = getEraIndex(state.era);
  const eraTier = currentEraIdx + 1;
  const idlePop = getIdlePopulation(state);
  const maxPop = getMaxPopulation(state);
  const { net, multipliers, shortages } = getProductionRates(state);
  const buyMode = state.settings.buyAmount;
  const fmt = state.settings.numberFormat;
  const shortageEntries = Object.entries(shortages) as [ResourceId, number][];

  const dysonUnlocked = state.researchedTechs.includes('dyson_architecture');
  const dysonStages = state.prestige.dysonStages;
  const dysonPct = Math.round((dysonStages / DYSON_MAX_STAGES) * 100);
  const dysonCost = getDysonStageCost(dysonStages);
  const canAffordDyson = canAfford(state.resources, dysonCost);

  const visibleEras = ERA_ORDER.slice(0, currentEraIdx + 1)
    .reverse()
    .filter((eId) => (eraScope === 'current' ? eId === state.era : true));

  const toggleEraCollapse = (eraId: EraId) => {
    setCollapsedEras((prev) => ({
      ...prev,
      [eraId]: !prev[eraId],
    }));
  };

  return (
    <div className="space-y-6">
      {/* Bannière d'ère + Actions manuelles */}
      <section className="relative overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div
          className="relative min-h-[210px] sm:min-h-[240px] flex flex-col justify-end p-5 sm:p-7"
          style={{ background: eraDef.fallbackGradient }}
        >
          <img
            src={eraDef.imagePath}
            alt={eraDef.name}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-70"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(16,17,20,0.28) 0%, rgba(16,17,20,0.72) 55%, rgba(16,17,20,0.95) 100%)',
            }}
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[var(--accent-secondary)] mb-1">
                {eraDef.periodLabel} · {formatNumber(state.population, 0, fmt)}/{formatNumber(maxPop, 0, fmt)} habitants
                {state.prestige.starShards > 0
                  ? ` · ${state.prestige.starShards} Éclats (+${state.prestige.starShards * 25}%)`
                  : ''}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f7f2eb] text-balance">
                {eraDef.name}
              </h2>
              <p className="mt-1.5 text-sm text-[#d4ccc0] leading-relaxed">
                {eraDef.subtitle}.{' '}
                {state.tempBoost
                  ? `Élan actif (+${Math.round((state.tempBoost.multiplier - 1) * 100)}% pendant ${Math.ceil(state.tempBoost.remainingSec)}s).`
                  : ''}
              </p>
            </div>

            {/* Boutons de récolte manuelle */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {GATHER_ACTIONS.filter((a) => state.unlockedResources[a.resource]).map((action) => {
                const scaleFactor = Math.pow(1.6, Math.max(0, eraTier - 4));
                const gain =
                  action.resource === 'science' ||
                  action.resource === 'energy' ||
                  action.resource === 'antimatter'
                    ? Math.round(3 * eraTier * scaleFactor)
                    : Math.round(5 * eraTier * scaleFactor);
                const displayLabel = getResourceDisplayName(action.resource, state.era);
                return (
                  <button
                    key={action.resource}
                    type="button"
                    onClick={() => onGather(action.resource)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[38px] rounded-lg border border-white/15 bg-black/55 hover:bg-black/75 hover:border-[var(--accent-primary)] active:scale-[0.98] text-xs font-medium text-[#f5efe6] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {action.icon}
                    <span>{displayLabel}</span>
                    <span className="font-mono-num text-[11px] text-[var(--accent-secondary)]">
                      +{formatNumber(gain, 0, fmt)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Alertes actionnables */}
      {(state.activeEvent ||
        idlePop > 0 ||
        (state.resources.food <= 0.1 && net.food < 0) ||
        shortageEntries.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {state.activeEvent && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--accent-primary)] bg-[var(--bg-surface)] px-4 py-3">
              <div className="flex items-center gap-2.5 text-sm">
                <AlertTriangle size={18} className="text-[var(--accent-primary)] shrink-0" />
                <span>Un événement requiert votre décision.</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('events')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-xs font-semibold text-[#141311] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Décider <ArrowRight size={14} />
              </button>
            </div>
          )}

          {idlePop > 0 && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3">
              <div className="text-sm text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)] font-mono-num">
                  {formatNumber(idlePop, 0, fmt)}
                </span>{' '}
                {idlePop > 1 ? 'habitants attendent un métier.' : 'habitant attend un métier.'}
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('population')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)] text-xs font-medium text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Assigner <ArrowRight size={14} />
              </button>
            </div>
          )}

          {state.resources.food <= 0.1 && net.food < 0 && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-rose-500/40 bg-rose-950/20 px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-rose-200">
                <AlertTriangle size={16} className="text-rose-400 shrink-0" />
                <span>Réserves de nourriture épuisées ({formatRate(net.food, fmt)}).</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('population')}
                className="px-3 py-1.5 rounded-md bg-rose-500/20 hover:bg-rose-500/30 text-xs font-medium text-rose-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Voir métiers
              </button>
            </div>
          )}

          {shortageEntries.length > 0 && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-amber-500/40 bg-amber-950/20 px-4 py-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-amber-200">
                <Zap size={16} className="text-amber-400 shrink-0" />
                <span>
                  Pénurie ({shortageEntries
                    .map(
                      ([res, ratio]) =>
                        `${getResourceDisplayName(res, state.era)} ${Math.round(ratio * 100)}%`
                    )
                    .join(', ')}) : certaines installations tournent au ralenti.
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Contenu principal : Bâtiments (8 cols) + Chronique récente (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Mégastructure finale : Sphère de Dyson */}
          {dysonUnlocked && (
            <section className="rounded-xl border border-[var(--accent-primary)] bg-[var(--bg-surface)] p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-secondary)]">
                    <Sun size={14} /> Mégastructure Galactique · Palier {dysonStages} / {DYSON_MAX_STAGES}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)] mt-0.5">
                    Sphère de Dyson
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Chaque palier (10 %) ajoute +320/s Énergie et +280/s Science de base. Atteignez 100 % pour débloquer la victoire et le Prestige.
                  </p>
                </div>
                <span className="font-mono-num text-2xl font-bold text-[var(--accent-secondary)]">
                  {dysonPct} %
                </span>
              </div>

              <div className="h-2.5 w-full rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${dysonPct}%`,
                    backgroundColor: 'var(--accent-primary)',
                  }}
                />
              </div>

              {dysonStages < DYSON_MAX_STAGES ? (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-mono-num">
                    {Object.entries(dysonCost).map(([resKey, amount]) => {
                      const res = resKey as ResourceId;
                      const ok = (state.resources[res] ?? 0) >= (amount ?? 0);
                      return (
                        <span key={res} className={ok ? 'text-[var(--text-secondary)]' : 'text-rose-400'}>
                          {formatNumber(amount ?? 0, 0, fmt)} {getResourceDisplayName(res, state.era)}
                        </span>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={!canAffordDyson}
                    onClick={onBuildDysonStage}
                    className="px-4 py-2 min-h-[40px] rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:bg-[var(--bg-elevated)] disabled:text-[var(--text-muted)] disabled:opacity-55 text-xs font-semibold text-[#141311] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                  >
                    Assembler palier (+10 %)
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-xs font-medium text-emerald-400">
                    Mégastructure achevée ! Votre étoile est entièrement maîtrisée.
                  </span>
                  <button
                    type="button"
                    onClick={onOpenVictory}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-xs font-semibold text-[#141311] cursor-pointer"
                  >
                    <Sparkles size={14} /> Victoire & Prestige
                  </button>
                </div>
              )}
            </section>
          )}

          {/* En-tête Bâtiments + Filtre par ère + Sélecteur x1/x5 */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Bâtiments & Infrastructures
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Coût exponentiel (+15 % par unité). Filtrez ou repliez les ères passées.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)]"
                role="group"
                aria-label="Filtrer par ère"
              >
                <button
                  type="button"
                  onClick={() => setEraScope('current')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    eraScope === 'current'
                      ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Ère actuelle
                </button>
                <button
                  type="button"
                  onClick={() => setEraScope('all')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    eraScope === 'all'
                      ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Toutes
                </button>
              </div>

              <div
                className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)]"
                role="group"
                aria-label="Quantité d'achat"
              >
                {(
                  [
                    { id: 1, label: '×1' },
                    { id: 10, label: '×10' },
                    { id: 'max', label: 'Max' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={String(opt.id)}
                    type="button"
                    onClick={() => onSetBuyAmount(opt.id)}
                    className={`px-2.5 py-1.5 text-xs font-mono-num font-medium rounded-md transition-colors cursor-pointer ${
                      buyMode === opt.id
                        ? 'bg-[var(--accent-primary)] text-[#141311]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Groupes accordéon par ère */}
          <div className="space-y-4">
            {visibleEras.map((eraId) => {
              const eDef = ERAS[eraId];
              const eraBuildings = BUILDING_ORDER.filter((bId) => BUILDINGS[bId].era === eraId);
              const unlockedInEra = eraBuildings.filter((id) => isBuildingUnlocked(state, id));
              const lockedInEra = eraBuildings.filter((id) => !isBuildingUnlocked(state, id));
              const isCurrent = eraId === state.era;
              const isCollapsed = collapsedEras[eraId] ?? (!isCurrent && currentEraIdx >= 3);

              return (
                <section
                  key={eraId}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/40 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleEraCollapse(eraId)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)]/60 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {isCollapsed ? (
                        <ChevronRight size={16} className="text-[var(--text-muted)] shrink-0" />
                      ) : (
                        <ChevronDown size={16} className="text-[var(--accent-secondary)] shrink-0" />
                      )}
                      <span className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)] truncate">
                        {eDef.periodLabel} · {eDef.name}
                      </span>
                    </div>
                    <span className="text-xs font-mono-num text-[var(--text-muted)] shrink-0">
                      {unlockedInEra.length}/{eraBuildings.length} débloqués
                    </span>
                  </button>

                  {!isCollapsed && (
                    <div className="p-3.5 space-y-3">
                      {unlockedInEra.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {unlockedInEra.map((bId) => {
                            const def = BUILDINGS[bId];
                            const owned = state.buildings[bId] ?? 0;
                            const maxResult =
                              buyMode === 'max' ? getMaxAffordableBuildingCount(state, bId) : null;
                            const buyCount = maxResult ? maxResult.count : (buyMode as number);
                            const cost = maxResult
                              ? maxResult.cost
                              : getBuildingCost(bId, owned, buyCount);
                            const affordable =
                              buyMode === 'max'
                                ? buyCount > 0
                                : canAfford(state.resources, cost);

                            const paybackSec = getBuildingPaybackSeconds(state, bId, multipliers);
                            const tooltipLines: TooltipLine[] = [];

                            if (def.productionPerSec) {
                              for (const [rKey, baseVal] of Object.entries(def.productionPerSec)) {
                                const res = rKey as ResourceId;
                                const boosted = (baseVal ?? 0) * (multipliers[res] ?? 1);
                                tooltipLines.push({
                                  label: `Prod. (${getResourceDisplayName(res, state.era)})`,
                                  value: `${formatRate(boosted, fmt)} / u${
                                    owned > 0 ? ` · ${formatRate(boosted * owned, fmt)} total` : ''
                                  }`,
                                  tone: 'positive',
                                });
                              }
                            }
                            if (def.consumptionPerSec) {
                              for (const [rKey, consVal] of Object.entries(def.consumptionPerSec)) {
                                const res = rKey as ResourceId;
                                tooltipLines.push({
                                  label: `Conso (${getResourceDisplayName(res, state.era)})`,
                                  value: `−${formatNumber(consVal ?? 0, 1, fmt)}/s / u`,
                                  tone: 'negative',
                                });
                              }
                            }
                            if (def.housingBonus) {
                              tooltipLines.push({
                                label: 'Habitation',
                                value: `+${formatNumber(def.housingBonus, 0, fmt)} / u`,
                                tone: 'accent',
                              });
                            }
                            if (def.globalProductionBonus) {
                              tooltipLines.push({
                                label: 'Bonus global',
                                value: `+${Math.round(def.globalProductionBonus * 100)} % / u`,
                                tone: 'accent',
                              });
                            }
                            if (paybackSec !== null) {
                              tooltipLines.push({
                                label: 'Rentabilité estimée',
                                value: formatDuration(paybackSec),
                                tone: 'default',
                              });
                            }

                            const hasInputShortage =
                              owned > 0 &&
                              def.consumptionPerSec &&
                              Object.keys(def.consumptionPerSec).some(
                                (rKey) => (shortages[rKey as ResourceId] ?? 1) < 1
                              );

                            return (
                              <article
                                key={bId}
                                className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-strong)]"
                              >
                                <div>
                                  <div className="flex items-center justify-between gap-2">
                                    <h4 className="text-base font-semibold text-[var(--text-primary)] truncate">
                                      {def.name}
                                    </h4>
                                    <div className="flex items-center gap-2 shrink-0">
                                      {tooltipLines.length > 0 && (
                                        <InfoTooltip
                                          title={def.name}
                                          lines={tooltipLines}
                                          footer={
                                            hasInputShortage
                                              ? 'Pénurie d’intrant détectée : rendement temporairement réduit.'
                                              : def.description
                                          }
                                        />
                                      )}
                                      <span className="font-mono-num text-sm font-semibold text-[var(--accent-secondary)]">
                                        {formatNumber(owned, 0, fmt)}
                                      </span>
                                    </div>
                                  </div>
                                  <p className="mt-1 text-xs text-[var(--text-muted)] leading-relaxed">
                                    {def.description}
                                  </p>

                                  <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)]">
                                    {def.productionPerSec &&
                                      Object.entries(def.productionPerSec).map(([resKey, val]) => {
                                        const res = resKey as ResourceId;
                                        return (
                                          <span key={res} className="font-mono-num text-emerald-400/90">
                                            +{formatNumber(val ?? 0, 1, fmt)}/s{' '}
                                            {getResourceDisplayName(res, state.era)}
                                          </span>
                                        );
                                      })}
                                    {def.consumptionPerSec &&
                                      Object.entries(def.consumptionPerSec).map(([resKey, val]) => {
                                        const res = resKey as ResourceId;
                                        return (
                                          <span
                                            key={`cons-${res}`}
                                            className="font-mono-num text-rose-400/90"
                                          >
                                            −{formatNumber(val ?? 0, 1, fmt)}/s{' '}
                                            {getResourceDisplayName(res, state.era)}
                                          </span>
                                        );
                                      })}
                                    {def.storageBonus &&
                                      Object.entries(def.storageBonus)
                                        .slice(0, 3)
                                        .map(([resKey, val]) => {
                                          const res = resKey as ResourceId;
                                          return (
                                            <span
                                              key={res}
                                              className="inline-flex items-center gap-1 font-mono-num"
                                            >
                                              <Package size={12} className="text-[var(--text-muted)]" />
                                              +{formatNumber(val ?? 0, 0, fmt)} cap{' '}
                                              {getResourceDisplayName(res, state.era)}
                                            </span>
                                          );
                                        })}
                                    {def.housingBonus && (
                                      <span className="inline-flex items-center gap-1 font-mono-num">
                                        <Home size={12} className="text-[var(--text-muted)]" />+
                                        {formatNumber(def.housingBonus, 0, fmt)} abris
                                      </span>
                                    )}
                                    {def.globalProductionBonus && (
                                      <span className="inline-flex items-center gap-1 font-mono-num text-[var(--accent-secondary)]">
                                        <Sparkles size={12} />+
                                        {Math.round(def.globalProductionBonus * 100)}% prod. globale
                                      </span>
                                    )}
                                    {def.jobBonus &&
                                      Object.entries(def.jobBonus).map(([jKey, pct]) => (
                                        <span
                                          key={jKey}
                                          className="inline-flex items-center gap-1 font-mono-num text-[var(--accent-secondary)]"
                                        >
                                          +{Math.round((pct ?? 0) * 100)}% {JOBS[jKey as JobId].name}
                                        </span>
                                      ))}
                                    {def.specialEffectLabel && (
                                      <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
                                        <Shield size={12} className="text-[var(--accent-secondary)]" />
                                        {def.specialEffectLabel}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
                                  <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-xs font-mono-num">
                                    {Object.entries(cost).map(([resKey, amount]) => {
                                      const res = resKey as ResourceId;
                                      const hasEnough =
                                        (state.resources[res] ?? 0) >= (amount ?? 0);
                                      return (
                                        <span
                                          key={res}
                                          className={
                                            hasEnough
                                              ? 'text-[var(--text-secondary)]'
                                              : 'text-rose-400'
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
                                    disabled={!affordable}
                                    onClick={() => onBuyBuilding(bId, buyMode)}
                                    className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                                      affordable
                                        ? 'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[#141311] active:scale-[0.98] cursor-pointer'
                                        : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] cursor-not-allowed opacity-60'
                                    }`}
                                  >
                                    {buyMode === 'max'
                                      ? `Max (×${buyCount})`
                                      : `Construire${buyCount > 1 ? ` ×${buyCount}` : ''}`}
                                  </button>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      )}

                      {lockedInEra.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {lockedInEra.map((bId) => {
                            const def = BUILDINGS[bId];
                            const reqTech = def.requiredTech ? TECHNOLOGIES[def.requiredTech] : null;
                            return (
                              <div
                                key={bId}
                                className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]/50 px-3.5 py-2 opacity-75"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs sm:text-sm font-medium text-[var(--text-secondary)] truncate">
                                    {def.name}
                                  </p>
                                  {reqTech && (
                                    <p className="text-[11px] text-[var(--text-muted)] truncate">
                                      Requiert : {reqTech.name}
                                    </p>
                                  )}
                                </div>
                                <Lock size={14} className="text-[var(--text-muted)] shrink-0" />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>

        {/* Colonne droite : Chronique récente & Résumé */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                Chronique récente
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('events')}
                className="text-xs text-[var(--accent-secondary)] hover:underline cursor-pointer"
              >
                Tout voir
              </button>
            </div>
            <ul className="space-y-2.5">
              {state.logs.slice(0, 6).map((entry) => (
                <li
                  key={entry.id}
                  className="text-xs leading-relaxed pb-2.5 border-b border-[var(--border-hairline)] last:border-b-0 last:pb-0"
                >
                  <span className="font-mono-num text-[10px] text-[var(--text-muted)] mr-2">
                    {new Date(entry.timestamp).toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <span
                    className={
                      entry.category === 'warning'
                        ? 'text-rose-300'
                        : entry.category === 'era' || entry.category === 'prestige'
                          ? 'text-[var(--accent-secondary)] font-medium'
                          : entry.category === 'achievement'
                            ? 'text-emerald-300 font-medium'
                            : entry.category === 'diplomacy'
                              ? 'text-amber-200'
                              : entry.category === 'tech'
                                ? 'text-sky-300'
                                : 'text-[var(--text-secondary)]'
                    }
                  >
                    {entry.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Avancement scientifique
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('technologies')}
                className="text-xs text-[var(--accent-secondary)] hover:underline cursor-pointer"
              >
                Arbre tech
              </button>
            </div>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              <span className="font-mono-num text-[var(--text-secondary)]">
                {state.researchedTechs.length} / {TECH_ORDER.length}
              </span>{' '}
              découvertes accomplies. Poursuivez jusqu’à l’Empire galactique et la Sphère de Dyson.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
