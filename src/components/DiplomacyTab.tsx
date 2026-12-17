import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, Gift, Handshake, Shield, Swords } from 'lucide-react';
import { FACTIONS, FACTION_ORDER } from '../data/diplomacy';
import { getEraIndex } from '../data/eras';
import { getResourceDisplayName } from '../data/resources';
import { FactionId, GameState } from '../data/types';
import {
  formatNumber,
  getDefensePower,
  getDiplomacyBonuses,
  getDiplomacyOffers,
} from '../engine/formulas';

interface DiplomacyTabProps {
  state: GameState;
  onTrade: (factionId: FactionId) => void;
  onGift: (factionId: FactionId) => void;
  onRaid: (factionId: FactionId) => void;
}

function getRelationStatus(relation: number): { label: string; colorClass: string } {
  if (relation >= 60) return { label: 'Alliée', colorClass: 'text-emerald-400' };
  if (relation >= 25) return { label: 'Cordiale', colorClass: 'text-sky-300' };
  if (relation >= -15) return { label: 'Neutre', colorClass: 'text-[var(--text-secondary)]' };
  if (relation >= -55) return { label: 'Méfiante', colorClass: 'text-amber-300' };
  return { label: 'Hostile', colorClass: 'text-rose-400' };
}

export const DiplomacyTab: React.FC<DiplomacyTabProps> = ({
  state,
  onTrade,
  onGift,
  onRaid,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 500);
    return () => window.clearInterval(id);
  }, []);

  const currentEraIdx = getEraIndex(state.era);
  const fmt = state.settings.numberFormat;
  const defensePower = getDefensePower(state);
  const dipBonus = getDiplomacyBonuses(state);

  const unlockedFactions = FACTION_ORDER.filter(
    (id) => currentEraIdx >= getEraIndex(FACTIONS[id].minEra)
  ).reverse();
  const lockedCount = FACTION_ORDER.length - unlockedFactions.length;
  const alliedCount = unlockedFactions.filter(
    (id) => (state.factions[id]?.relation ?? 0) >= 60
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Diplomatie & Relations
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Négociez avec les puissances voisines, forgez des alliances passives (relation ≥ 60) ou menez des raids.
          </p>
        </div>
        {lockedCount > 0 && (
          <p className="text-xs text-[var(--text-muted)]">
            {lockedCount} {lockedCount > 1 ? 'factions apparaîtront' : 'faction apparaîtra'} aux ères suivantes.
          </p>
        )}
      </div>

      {/* Synthèse diplomatique */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Alliances actives</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-bold text-emerald-400">
              {alliedCount}
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              / {unlockedFactions.length} factions rencontrées
            </span>
          </div>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            Une relation ≥ 60 active le bonus passif d’alliance.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Puissance militaire & défense</p>
          <div className="mt-1 flex items-center gap-2">
            <Shield size={18} className="text-[var(--accent-secondary)] shrink-0" />
            <span className="font-mono-num text-2xl font-bold text-[var(--text-primary)]">
              {formatNumber(defensePower, 0, fmt)}
            </span>
          </div>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            Augmentée par la population, les châteaux, palais et chantiers spatiaux.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Bonus diplomatiques cumulés</p>
          <div className="mt-1 flex items-center gap-2">
            <Handshake size={18} className="text-[var(--accent-primary)] shrink-0" />
            <span className="font-mono-num text-xl font-bold text-[var(--accent-secondary)]">
              {dipBonus.globalBonus > 0
                ? `+${Math.round(dipBonus.globalBonus * 100)} % global`
                : alliedCount > 0
                  ? 'Bonus ciblés actifs'
                  : 'Aucune alliance'}
            </span>
          </div>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            {formatNumber(state.stats.tradesCompleted, 0, fmt)} échanges ·{' '}
            {formatNumber(state.stats.raidsConducted, 0, fmt)} raids effectués.
          </p>
        </div>
      </div>

      {/* Cartes des factions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {unlockedFactions.map((factionId) => {
          const def = FACTIONS[factionId];
          const fState = state.factions[factionId] ?? { relation: 0, cooldownUntil: 0 };
          const status = getRelationStatus(fState.relation);
          const offers = getDiplomacyOffers(state, factionId);
          const cooldownLeftSec = Math.max(0, Math.ceil((fState.cooldownUntil - nowMs) / 1000));
          const isCoolingDown = cooldownLeftSec > 0;
          const isAllied = fState.relation >= 60;

          const tradeReady =
            !isCoolingDown &&
            state.unlockedResources[def.tradeGive] &&
            state.unlockedResources[def.tradeReceive] &&
            (state.resources[def.tradeGive] ?? 0) >= offers.giveAmount;

          const giftReady =
            !isCoolingDown &&
            state.unlockedResources[def.giftResource] &&
            (state.resources[def.giftResource] ?? 0) >= offers.giftAmount;

          const raidReady = !isCoolingDown && state.unlockedResources[def.tradeReceive];

          const relationBarPct = Math.max(0, Math.min(100, ((fState.relation + 100) / 200) * 100));

          return (
            <article
              key={factionId}
              className={`rounded-xl border p-5 space-y-4 transition-colors ${
                isAllied
                  ? 'border-emerald-500/40 bg-[var(--bg-surface)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {def.eraLabel} ·{' '}
                    <span className={`font-semibold ${status.colorClass}`}>{status.label}</span>
                  </p>
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)] mt-0.5">
                    {def.name}
                  </h3>
                </div>
                <span className={`font-mono-num text-base font-bold ${status.colorClass}`}>
                  {fState.relation >= 0 ? `+${fState.relation}` : fState.relation}
                </span>
              </div>

              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {def.description}
              </p>

              {/* Jauge de relation (-100 à +100) */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                  <span>Hostilité (−100)</span>
                  <span>Alliance (+60)</span>
                </div>
                <div className="relative h-2 w-full rounded-full bg-white/5 overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${relationBarPct}%`,
                      backgroundColor:
                        fState.relation >= 60
                          ? '#22c55e'
                          : fState.relation >= 0
                            ? 'var(--accent-primary)'
                            : '#f43f5e',
                    }}
                  />
                  {/* Marqueur de seuil d'alliance à +60 (soit 80% de la jauge) */}
                  <div
                    className="absolute top-0 bottom-0 w-[2px] bg-white/40"
                    style={{ left: '80%' }}
                    aria-hidden="true"
                  />
                </div>
                <p
                  className={`text-xs ${
                    isAllied ? 'text-emerald-400 font-medium' : 'text-[var(--text-muted)]'
                  }`}
                >
                  Bonus d’alliance : {def.allyBonusLabel} {isAllied ? '(Actif)' : '(Requiert +60)'}
                </p>
              </div>

              {/* Actions diplomatiques */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  disabled={!tradeReady}
                  onClick={() => onTrade(factionId)}
                  className="flex flex-col items-start justify-between gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)] disabled:opacity-45 disabled:cursor-not-allowed px-3 py-2.5 text-left transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                    <ArrowLeftRight size={13} className="text-[var(--accent-secondary)]" />
                    Commercer
                  </span>
                  <span className="text-[11px] font-mono-num text-[var(--text-secondary)]">
                    −{formatNumber(offers.giveAmount, 0, fmt)}{' '}
                    {getResourceDisplayName(def.tradeGive, state.era)}
                  </span>
                  <span className="text-[11px] font-mono-num text-emerald-400">
                    +{formatNumber(offers.receiveAmount, 0, fmt)}{' '}
                    {getResourceDisplayName(def.tradeReceive, state.era)}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!giftReady}
                  onClick={() => onGift(factionId)}
                  className="flex flex-col items-start justify-between gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-emerald-500/60 disabled:opacity-45 disabled:cursor-not-allowed px-3 py-2.5 text-left transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                    <Gift size={13} className="text-emerald-400" />
                    Cadeau (+18)
                  </span>
                  <span className="text-[11px] font-mono-num text-[var(--text-secondary)]">
                    −{formatNumber(offers.giftAmount, 0, fmt)}{' '}
                    {getResourceDisplayName(def.giftResource, state.era)}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {isAllied ? 'Renforce la paix' : 'Vers l’alliance'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!raidReady}
                  onClick={() => onRaid(factionId)}
                  className="flex flex-col items-start justify-between gap-1 rounded-lg border border-rose-500/30 bg-rose-950/20 hover:border-rose-400/60 disabled:opacity-45 disabled:cursor-not-allowed px-3 py-2.5 text-left transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-200">
                    <Swords size={13} className="text-rose-400" />
                    Raid ({offers.raidSuccessChance}%)
                  </span>
                  <span className="text-[11px] font-mono-num text-amber-300">
                    Butin : +{formatNumber(offers.raidLootAmount, 0, fmt)}{' '}
                    {getResourceDisplayName(def.tradeReceive, state.era)}
                  </span>
                  <span className="text-[11px] text-rose-300/80">Relation −24</span>
                </button>
              </div>

              {isCoolingDown && (
                <p className="text-[11px] font-mono-num text-[var(--accent-secondary)] text-right">
                  Émissaires en déplacement : disponible dans {cooldownLeftSec}s
                </p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
