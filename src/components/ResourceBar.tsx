import React from 'react';
import {
  Atom,
  Coins,
  Droplet,
  Flame,
  FlaskConical,
  Hammer,
  Mountain,
  Pickaxe,
  Sparkles,
  Trees,
  Users,
  Volume2,
  VolumeX,
  Wheat,
  Zap,
} from 'lucide-react';
import { ERAS } from '../data/eras';
import { RESOURCE_ORDER, getResourceDisplayName } from '../data/resources';
import { GameState, ResourceId } from '../data/types';
import {
  formatNumber,
  formatRate,
  getMaxPopulation,
  getProductionRates,
  getStorageCaps,
} from '../engine/formulas';

interface ResourceBarProps {
  state: GameState;
  onToggleMute: () => void;
}

function ResourceIcon({ id }: { id: ResourceId }) {
  const props = { size: 14, strokeWidth: 2, 'aria-hidden': true as const };
  switch (id) {
    case 'food':
      return <Wheat {...props} className="text-[#e08b4f]" />;
    case 'wood':
      return <Trees {...props} className="text-[#b8926a]" />;
    case 'stone':
      return <Mountain {...props} className="text-[#a4b0be]" />;
    case 'metal':
      return <Hammer {...props} className="text-[#cfa042]" />;
    case 'gold':
      return <Coins {...props} className="text-[#eab308]" />;
    case 'coal':
      return <Pickaxe {...props} className="text-[#9ca3af]" />;
    case 'oil':
      return <Droplet {...props} className="text-[#38bdf8]" />;
    case 'uranium':
      return <Atom {...props} className="text-[#4ade80]" />;
    case 'antimatter':
      return <Sparkles {...props} className="text-[#e879f9]" />;
    case 'energy':
      return <Zap {...props} className="text-[#f97316]" />;
    case 'science':
      return <FlaskConical {...props} className="text-[#72b4d6]" />;
  }
}

export const ResourceBar: React.FC<ResourceBarProps> = ({ state, onToggleMute }) => {
  const caps = getStorageCaps(state);
  const { net, shortages } = getProductionRates(state);
  const maxPop = getMaxPopulation(state);
  const eraDef = ERAS[state.era];
  const unlockedRes = RESOURCE_ORDER.filter((id) => state.unlockedResources[id]);
  const fmt = state.settings.numberFormat;

  return (
    <header
      className="sticky top-0 z-30 border-b border-[var(--border-hairline)] backdrop-blur-md"
      style={{ backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 90%, transparent)' }}
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 py-2 flex items-center justify-between gap-2 sm:gap-3">
        {/* Titre & Ère compacte */}
        <div className="flex items-center gap-2 shrink-0">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent-primary)]"
            aria-hidden="true"
          >
            <Flame size={15} />
          </span>
          <div className="leading-tight">
            <h1 className="font-display text-sm sm:text-base font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
              De la Pierre aux Étoiles
            </h1>
            <p className="text-[11px] text-[var(--text-muted)] whitespace-nowrap hidden md:block">
              {eraDef.periodLabel} · {eraDef.name}
              {state.prestige.starShards > 0 ? ` · ${state.prestige.starShards} Éclats` : ''}
            </p>
          </div>
        </div>

        {/* Ressources débloquées + Population (scroll horizontal fluide) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 flex-1 justify-start lg:justify-end">
          {unlockedRes.map((resId) => {
            const label = getResourceDisplayName(resId, state.era);
            const val = state.resources[resId] ?? 0;
            const cap = caps[resId];
            const rate = net[resId];
            const pct = Math.min(100, (val / Math.max(1, cap)) * 100);
            const isFull = val >= cap - 0.01;
            const shortageRatio = shortages[resId];
            const hasShortage = typeof shortageRatio === 'number' && shortageRatio < 1;

            return (
              <div
                key={resId}
                title={`${label} : ${formatNumber(val, 0, fmt)} / ${formatNumber(cap, 0, fmt)} (${formatRate(rate, fmt)})${
                  hasShortage
                    ? ` — Pénurie : rendement réduit à ${Math.round(shortageRatio * 100)}%`
                    : ''
                }`}
                className={`flex flex-col min-w-[74px] sm:min-w-[86px] px-2 py-1 rounded-md bg-[var(--bg-surface)] border shrink-0 ${
                  hasShortage ? 'border-amber-500/60' : 'border-[var(--border-hairline)]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-xs">
                  <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                    <ResourceIcon id={resId} />
                    <span className="hidden 2xl:inline text-[10px] truncate max-w-[48px]">
                      {label}
                    </span>
                  </span>
                  <span
                    className={`font-mono-num text-[10px] ${
                      hasShortage
                        ? 'text-amber-300'
                        : rate > 0
                          ? 'text-emerald-400'
                          : rate < 0
                            ? 'text-rose-400'
                            : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {formatRate(rate, fmt)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-1 mt-0.5">
                  <span
                    className={`font-mono-num text-[11px] sm:text-xs font-semibold ${
                      isFull ? 'text-[var(--accent-secondary)]' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {formatNumber(Math.floor(val), 0, fmt)}
                  </span>
                  <span className="font-mono-num text-[10px] text-[var(--text-muted)]">
                    /{formatNumber(cap, 0, fmt)}
                  </span>
                </div>
                <div className="mt-1 h-[2px] w-full rounded-full bg-white/5 overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: hasShortage ? '#f59e0b' : 'var(--accent-primary)',
                    }}
                  />
                </div>
              </div>
            );
          })}

          {/* Population compacte */}
          <div
            title={`Population : ${formatNumber(state.population, 0, fmt)} / ${formatNumber(maxPop, 0, fmt)} habitants`}
            className="flex flex-col min-w-[64px] sm:min-w-[74px] px-2 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] shrink-0"
          >
            <div className="flex items-center justify-between gap-1 text-xs">
              <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                <Users size={13} className="text-[var(--accent-primary)]" aria-hidden="true" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-1 mt-0.5">
              <span className="font-mono-num text-[11px] sm:text-xs font-semibold text-[var(--text-primary)]">
                {formatNumber(state.population, 0, fmt)}
              </span>
              <span className="font-mono-num text-[10px] text-[var(--text-muted)]">
                /{formatNumber(maxPop, 0, fmt)}
              </span>
            </div>
            <div className="mt-1 h-[2px] w-full rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, (state.population / Math.max(1, maxPop)) * 100)}%`,
                  backgroundColor: 'var(--accent-secondary)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Bouton son */}
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={state.settings.muted ? 'Activer le son' : 'Couper le son'}
          title={state.settings.muted ? 'Son coupé (cliquer pour activer)' : 'Son actif (cliquer pour couper)'}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)] cursor-pointer"
        >
          {state.settings.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
      </div>
    </header>
  );
};
