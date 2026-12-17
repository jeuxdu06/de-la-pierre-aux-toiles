import React, { useState } from 'react';
import { Check, Compass, Lock, Rocket, Sparkles } from 'lucide-react';
import { ERAS, getEraIndex } from '../data/eras';
import { getResourceDisplayName } from '../data/resources';
import { CELESTIAL_BODIES, CELESTIAL_ORDER } from '../data/spaceMap';
import { CelestialBodyId, GameState, ResourceId } from '../data/types';
import { canAfford, formatNumber } from '../engine/formulas';

interface MapTabProps {
  state: GameState;
  onExplore: (id: CelestialBodyId) => void;
  onColonize: (id: CelestialBodyId) => void;
}

export const MapTab: React.FC<MapTabProps> = ({ state, onExplore, onColonize }) => {
  const [selectedId, setSelectedId] = useState<CelestialBodyId>('moon');
  const currentEraIdx = getEraIndex(state.era);
  const fmt = state.settings.numberFormat;
  const selectedDef = CELESTIAL_BODIES[selectedId];
  const selectedStatus = state.colonizedBodies[selectedId];
  const selectedUnlocked = currentEraIdx >= getEraIndex(selectedDef.minEra);

  const colonizedCount = CELESTIAL_ORDER.filter(
    (id) => state.colonizedBodies[id] === 'colonized'
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Carte Spatiale & Colonisation
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Explorez puis colonisez lunes, planètes et systèmes stellaires pour obtenir des bonus passifs permanents.
          </p>
        </div>
        <p className="text-sm font-mono-num text-[var(--text-secondary)]">
          {colonizedCount} / {CELESTIAL_ORDER.length} mondes colonisés
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Carte stellaire interactive SVG */}
        <div className="lg:col-span-8 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
          <div
            className="relative w-full aspect-[16/10] min-h-[300px]"
            style={{
              background:
                'radial-gradient(circle at 10% 50%, rgba(59,130,246,0.16), transparent 35%), radial-gradient(circle at 85% 35%, rgba(217,70,239,0.15), transparent 45%), #07090e',
            }}
          >
            <svg
              viewBox="0 0 100 62"
              className="w-full h-full select-none"
              role="img"
              aria-label="Carte des mondes et systèmes stellaires à coloniser"
            >
              {/* Grille astronomique subtile */}
              <defs>
                <pattern id="stargrid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path
                    d="M 10 0 L 0 0 0 10"
                    fill="none"
                    stroke="rgba(255,255,255,0.04)"
                    strokeWidth="0.2"
                  />
                </pattern>
              </defs>
              <rect width="100" height="62" fill="url(#stargrid)" />

              {/* Étoiles de fond */}
              {[
                [6, 12],
                [19, 8],
                [35, 14],
                [48, 9],
                [62, 16],
                [75, 10],
                [92, 14],
                [12, 48],
                [44, 52],
                [72, 54],
                [95, 50],
              ].map(([x, y], i) => (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={i % 2 === 0 ? 0.25 : 0.18}
                  fill="rgba(255,255,255,0.45)"
                />
              ))}

              {/* Terre mère (point d'origine) */}
              <circle cx="6" cy="31" r="2.2" fill="#38bdf8" opacity="0.9" />
              <circle
                cx="6"
                cy="31"
                r="3.4"
                fill="none"
                stroke="#38bdf8"
                strokeOpacity="0.35"
                strokeWidth="0.25"
              />
              <text
                x="6"
                y="36.5"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="2.1"
                fontFamily="sans-serif"
              >
                Terre
              </text>

              {/* Routes spatiales reliant la Terre aux mondes */}
              {CELESTIAL_ORDER.map((id) => {
                const body = CELESTIAL_BODIES[id];
                const yScaled = (body.mapY / 100) * 62;
                const status = state.colonizedBodies[id];
                return (
                  <line
                    key={`route-${id}`}
                    x1="6"
                    y1="31"
                    x2={body.mapX}
                    y2={yScaled}
                    stroke={
                      status === 'colonized'
                        ? 'var(--accent-primary)'
                        : status === 'explored'
                        ? 'rgba(255,255,255,0.28)'
                        : 'rgba(255,255,255,0.09)'
                    }
                    strokeWidth={status === 'colonized' ? '0.4' : '0.22'}
                    strokeDasharray={status === 'colonized' ? undefined : '0.9 0.9'}
                  />
                );
              })}

              {/* Nœuds planétaires et stellaires */}
              {CELESTIAL_ORDER.map((id) => {
                const body = CELESTIAL_BODIES[id];
                const yScaled = (body.mapY / 100) * 62;
                const status = state.colonizedBodies[id];
                const unlocked = currentEraIdx >= getEraIndex(body.minEra);
                const isSelected = selectedId === id;

                const fillColor = !unlocked
                  ? '#334155'
                  : status === 'colonized'
                  ? '#22c55e'
                  : status === 'explored'
                  ? '#eab308'
                  : '#60a5fa';

                return (
                  <g
                    key={id}
                    onClick={() => setSelectedId(id)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={body.name}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(id);
                      }
                    }}
                  >
                    {isSelected && (
                      <circle
                        cx={body.mapX}
                        cy={yScaled}
                        r="3.8"
                        fill="none"
                        stroke="var(--accent-primary)"
                        strokeWidth="0.45"
                      />
                    )}
                    <circle
                      cx={body.mapX}
                      cy={yScaled}
                      r={body.sector === 'Système Solaire' ? '1.8' : '2.3'}
                      fill={fillColor}
                      opacity={unlocked ? 0.95 : 0.45}
                    />
                    <text
                      x={body.mapX}
                      y={yScaled + 4.4}
                      textAnchor="middle"
                      fill={isSelected ? '#ffffff' : unlocked ? '#cbd5e1' : '#64748b'}
                      fontSize="2.1"
                      fontWeight={isSelected ? '600' : '400'}
                      fontFamily="sans-serif"
                    >
                      {body.name.replace(' (Séléné)', '')}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Légende sobre */}
          <div className="px-4 py-2.5 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]">
            <span>
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-400 mr-1.5 align-middle" />
              À explorer
            </span>
            <span>
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-400 mr-1.5 align-middle" />
              Explorée
            </span>
            <span>
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1.5 align-middle" />
              Colonisée
            </span>
            <span>
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-700 mr-1.5 align-middle" />
              Ère ultérieure requise
            </span>
          </div>
        </div>

        {/* Inspecteur du monde sélectionné */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] text-[var(--accent-secondary)]">
                  {selectedDef.sector} · {selectedDef.distanceLabel}
                </p>
                <h3 className="font-display text-xl font-bold text-[var(--text-primary)] mt-0.5">
                  {selectedDef.name}
                </h3>
              </div>

              {!selectedUnlocked ? (
                <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                  <Lock size={13} /> Verrouillée
                </span>
              ) : selectedStatus === 'colonized' ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                  <Check size={14} /> Colonisée
                </span>
              ) : selectedStatus === 'explored' ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-300">
                  <Compass size={14} /> Explorée
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs text-sky-300">
                  <Sparkles size={14} /> Inexplorée
                </span>
              )}
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {selectedDef.description}
            </p>

            {/* Bonus passifs de la colonie */}
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 space-y-1.5">
              <p className="text-[11px] font-semibold text-[var(--text-primary)]">
                Rendement une fois colonisée
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-mono-num text-emerald-400">
                {Object.entries(selectedDef.passiveBonusPerSec).map(([resKey, val]) => (
                  <span key={resKey}>
                    +{formatNumber(val ?? 0, 0, fmt)}/s{' '}
                    {getResourceDisplayName(resKey as ResourceId, state.era)}
                  </span>
                ))}
              </div>
              {selectedDef.storageBonus && (
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-mono-num text-[var(--text-muted)] pt-1">
                  {Object.entries(selectedDef.storageBonus).map(([resKey, val]) => (
                    <span key={resKey}>
                      +{formatNumber(val ?? 0, 0, fmt)} cap{' '}
                      {getResourceDisplayName(resKey as ResourceId, state.era)}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            {!selectedUnlocked ? (
              <p className="text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-hairline)]">
                Requiert : <strong className="text-[var(--text-secondary)]">{ERAS[selectedDef.minEra].name}</strong>
              </p>
            ) : selectedStatus === 'unexplored' ? (
              <div className="space-y-3 pt-2 border-t border-[var(--border-hairline)]">
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-mono-num">
                  {Object.entries(selectedDef.exploreCost).map(([resKey, amount]) => {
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
                  disabled={!canAfford(state.resources, selectedDef.exploreCost)}
                  onClick={() => onExplore(selectedId)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:bg-[var(--bg-elevated)] disabled:text-[var(--text-muted)] disabled:opacity-55 text-xs font-semibold text-[#141311] cursor-pointer disabled:cursor-not-allowed"
                >
                  <Compass size={15} />
                  <span>Envoyer une sonde d’exploration</span>
                </button>
              </div>
            ) : selectedStatus === 'explored' ? (
              <div className="space-y-3 pt-2 border-t border-[var(--border-hairline)]">
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-mono-num">
                  {Object.entries(selectedDef.colonizeCost).map(([resKey, amount]) => {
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
                  disabled={!canAfford(state.resources, selectedDef.colonizeCost)}
                  onClick={() => onColonize(selectedId)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:bg-[var(--bg-elevated)] disabled:text-[var(--text-muted)] disabled:opacity-55 text-xs font-semibold text-[#141311] cursor-pointer disabled:cursor-not-allowed"
                >
                  <Rocket size={15} />
                  <span>Fonder une colonie permanente</span>
                </button>
              </div>
            ) : (
              <p className="text-xs text-emerald-400 pt-2 border-t border-[var(--border-hairline)]">
                Colonie pleinement opérationnelle et reliée à votre réseau impérial.
              </p>
            )}
          </div>

          {/* Accès rapide liste des mondes */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <p className="text-xs font-semibold text-[var(--text-primary)] mb-2.5">
              Destinations répertoriées
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {CELESTIAL_ORDER.map((id) => {
                const body = CELESTIAL_BODIES[id];
                const status = state.colonizedBodies[id];
                const active = selectedId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedId(id)}
                    className={`text-left px-2.5 py-2 rounded-lg text-xs border transition-colors truncate cursor-pointer ${
                      active
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)]/50 text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <span className="truncate block font-medium">{body.name.replace(' (Séléné)', '')}</span>
                    <span className="text-[10px] text-[var(--text-muted)]">
                      {status === 'colonized'
                        ? 'Colonisée'
                        : status === 'explored'
                        ? 'Explorée'
                        : currentEraIdx >= getEraIndex(body.minEra)
                        ? 'Disponible'
                        : ERAS[body.minEra].name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
