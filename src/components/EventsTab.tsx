import React from 'react';
import { ScrollText, Sparkles } from 'lucide-react';
import { ERAS } from '../data/eras';
import { RANDOM_EVENTS } from '../data/events';
import { GameState } from '../data/types';

interface EventsTabProps {
  state: GameState;
  onResolveEvent: (choiceId: string) => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  famine: 'Rigueur climatique',
  decouverte: 'Découverte',
  raid: 'Alerte frontalière',
  recolte: 'Abondance',
  insolite: 'Fait divers tribal',
};

export const EventsTab: React.FC<EventsTabProps> = ({ state, onResolveEvent }) => {
  const activeDef = state.activeEvent
    ? RANDOM_EVENTS.find((e) => e.id === state.activeEvent?.definitionId)
    : null;

  return (
    <div className="space-y-6">
      {/* Événement actif en attente de décision */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Événements & Chronique
        </h2>

        {activeDef ? (
          <div className="rounded-xl border border-[var(--accent-primary)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-secondary)]">
                <Sparkles size={14} /> {CATEGORY_LABELS[activeDef.category] ?? 'Événement'} · Décision requise
              </span>
            </div>

            <div>
              <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                {activeDef.title}
              </h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                {activeDef.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {activeDef.choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => onResolveEvent(choice.id)}
                  className="flex flex-col items-start text-left rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-elevated)]/80 p-4 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[var(--text-primary)]">
                    {choice.label}
                  </span>
                  <span className="mt-1 text-xs text-[var(--accent-secondary)] font-mono-num">
                    {choice.hint}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Calme relatif sur vos terres
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Les éclaireurs observent l’horizon. Le prochain événement surviendra d’ici{' '}
                <span className="font-mono-num text-[var(--text-secondary)]">
                  {Math.max(1, Math.ceil(state.nextEventCountdownSec))}s
                </span>
                .
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Journal narratif complet */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <div className="flex items-center gap-2 mb-4">
          <ScrollText size={16} className="text-[var(--accent-secondary)]" aria-hidden="true" />
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Journal de la civilisation
          </h3>
        </div>

        <ul className="divide-y divide-[var(--border-hairline)]">
          {state.logs.map((entry) => (
            <li key={entry.id} className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
              <div className="flex items-center gap-2 shrink-0 text-[11px] font-mono-num text-[var(--text-muted)]">
                <span>
                  {new Date(entry.timestamp).toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
                <span aria-hidden="true">·</span>
                <span>{ERAS[entry.era].name}</span>
              </div>
              <p
                className={`text-sm leading-relaxed ${
                  entry.category === 'warning'
                    ? 'text-rose-300'
                    : entry.category === 'era' || entry.category === 'prestige'
                      ? 'text-[var(--accent-secondary)] font-semibold'
                      : entry.category === 'achievement'
                        ? 'text-emerald-300 font-medium'
                        : entry.category === 'diplomacy'
                          ? 'text-amber-200'
                          : entry.category === 'tech'
                            ? 'text-sky-300'
                            : entry.category === 'event'
                              ? 'text-[var(--text-primary)]'
                              : 'text-[var(--text-secondary)]'
                }`}
              >
                {entry.text}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
