import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  RotateCcw,
  Save,
  Sparkles,
  Star,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameState, NumberFormatMode } from '../data/types';
import {
  DYSON_MAX_STAGES,
  SHARD_BONUS_PER_SHARD,
  calculatePrestigeReward,
  formatDuration,
  formatNumber,
} from '../engine/formulas';

interface OptionsTabProps {
  state: GameState;
  onToggleMute: () => void;
  onSetVolume: (volume: number) => void;
  onToggleReducedMotion: () => void;
  onSetNumberFormat: (mode: NumberFormatMode) => void;
  onManualSave: () => void;
  onImportSave: (json: string) => boolean;
  onResetGame: () => void;
  onTriggerPrestige: () => void;
}

export const OptionsTab: React.FC<OptionsTabProps> = ({
  state,
  onToggleMute,
  onSetVolume,
  onToggleReducedMotion,
  onSetNumberFormat,
  onManualSave,
  onImportSave,
  onResetGame,
  onTriggerPrestige,
}) => {
  const [importText, setImportText] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const exportString = JSON.stringify(state);
  const dysonComplete = state.prestige.dysonStages >= DYSON_MAX_STAGES;
  const prestigeReward = calculatePrestigeReward(state);
  const currentBonusPct = Math.round(state.prestige.starShards * SHARD_BONUS_PER_SHARD * 100);
  const fmt = state.settings.numberFormat;
  const volumePct = Math.round((state.settings.volume ?? 0.7) * 100);

  const handleCopyExport = async () => {
    try {
      await navigator.clipboard.writeText(exportString);
      setFeedback({ type: 'ok', msg: 'Sauvegarde copiée dans le presse-papier.' });
    } catch {
      setFeedback({ type: 'err', msg: 'Copie automatique impossible ; utilisez le téléchargement JSON.' });
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `de-la-pierre-aux-etoiles-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ type: 'ok', msg: 'Fichier de sauvegarde téléchargé.' });
  };

  const handleImportSubmit = () => {
    if (!importText.trim()) {
      setFeedback({ type: 'err', msg: 'Collez d’abord votre sauvegarde JSON.' });
      return;
    }
    const ok = onImportSave(importText.trim());
    if (ok) {
      setImportText('');
      setFeedback({ type: 'ok', msg: 'Sauvegarde importée avec succès !' });
    } else {
      setFeedback({ type: 'err', msg: 'Format invalide : impossible de restaurer cette sauvegarde.' });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Options, Prestige & Sauvegarde
        </h2>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          La progression est enregistrée automatiquement dans votre navigateur et rattrape vos gains hors-ligne.
        </p>
      </div>

      {feedback && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
              : 'border-rose-500/40 bg-rose-950/20 text-rose-200'
          }`}
        >
          <Check size={16} className="shrink-0" />
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Statistiques de partie */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Temps de jeu</p>
          <p className="mt-1 font-mono-num text-lg font-semibold text-[var(--text-primary)]">
            {formatDuration(state.stats.totalPlayTimeSec)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Bâtiments construits</p>
          <p className="mt-1 font-mono-num text-lg font-semibold text-[var(--text-primary)]">
            {formatNumber(state.stats.buildingsBuilt, 0, fmt)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Récoltes manuelles</p>
          <p className="mt-1 font-mono-num text-lg font-semibold text-[var(--text-primary)]">
            {formatNumber(state.stats.manualGathers, 0, fmt)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Événements résolus</p>
          <p className="mt-1 font-mono-num text-lg font-semibold text-[var(--text-primary)]">
            {formatNumber(state.stats.eventsResolved, 0, fmt)}
          </p>
        </div>
      </section>

      {/* Prestige / Renaissance */}
      <section className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="inline-flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
              <Star size={16} className="text-[var(--accent-secondary)]" />
              <span>Prestige · Nouvelle Ère Cosmique</span>
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Éclats d’Étoiles actuels :{' '}
              <span className="font-mono-num font-semibold text-[var(--accent-secondary)]">
                {state.prestige.starShards}
              </span>{' '}
              (+{currentBonusPct}% production et science permanentes · {state.prestige.resets}{' '}
              {state.prestige.resets > 1 ? 'renaissances' : 'renaissance'}).
            </p>
          </div>

          <button
            type="button"
            disabled={!dysonComplete}
            onClick={onTriggerPrestige}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:bg-[var(--bg-elevated)] disabled:text-[var(--text-muted)] disabled:opacity-55 text-xs font-semibold text-[#141311] cursor-pointer disabled:cursor-not-allowed"
          >
            <Sparkles size={15} />
            <span>
              {dysonComplete
                ? `Nouvelle Ère Cosmique (+${prestigeReward} Éclats)`
                : `Sphère de Dyson requise (${state.prestige.dysonStages * 10} %)`}
            </span>
          </button>
        </div>
      </section>

      {/* Audio, Affichage & Sauvegarde rapide */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Effets sonores (Web Audio)
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Signaux acoustiques légers lors des récoltes, constructions et découvertes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span className="font-mono-num w-9 text-right">{volumePct}%</span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={volumePct}
                aria-label="Volume sonore"
                onChange={(e) => onSetVolume(Number(e.target.value) / 100)}
                className="w-24 sm:w-32 accent-[var(--accent-primary)] cursor-pointer"
              />
            </label>
            <button
              type="button"
              onClick={onToggleMute}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)] text-xs font-medium text-[var(--text-primary)] cursor-pointer"
            >
              {state.settings.muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              <span>{state.settings.muted ? 'Activer le son' : 'Couper le son'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Animations réduites
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Désactive les transitions prolongées et animations d’ouverture pour plus de sobriété.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleReducedMotion}
            aria-pressed={state.settings.reducedMotion}
            className={`px-4 py-2 min-h-[40px] rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
              state.settings.reducedMotion
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[#141311] font-semibold'
                : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
            }`}
          >
            {state.settings.reducedMotion ? 'Activées' : 'Désactivées'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Notation des nombres
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Choisissez entre les suffixes classiques (1.2M) ou la notation scientifique (1.20e6).
            </p>
          </div>
          <div
            className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)]"
            role="group"
            aria-label="Format des nombres"
          >
            <button
              type="button"
              onClick={() => onSetNumberFormat('compact')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                fmt === 'compact'
                  ? 'bg-[var(--accent-primary)] text-[#141311] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Abrégée (1.2M)
            </button>
            <button
              type="button"
              onClick={() => onSetNumberFormat('scientific')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                fmt === 'scientific'
                  ? 'bg-[var(--accent-primary)] text-[#141311] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Scientifique (1.20e6)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Sauvegarde locale
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 font-mono-num">
              Dernière sauvegarde :{' '}
              {new Date(state.lastSavedAt).toLocaleTimeString('fr-FR', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onManualSave();
              setFeedback({ type: 'ok', msg: 'Partie sauvegardée manuellement.' });
            }}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-xs font-semibold text-[#141311] cursor-pointer"
          >
            <Save size={15} />
            <span>Sauvegarder maintenant</span>
          </button>
        </div>
      </section>

      {/* Export / Import */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Exporter ou Importer une partie
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Transférez votre civilisation vers un autre navigateur ou conservez une copie de secours.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopyExport}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)] text-xs font-medium text-[var(--text-primary)] cursor-pointer"
          >
            <Copy size={15} />
            <span>Copier le JSON</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)] text-xs font-medium text-[var(--text-primary)] cursor-pointer"
          >
            <Download size={15} />
            <span>Télécharger .json</span>
          </button>
        </div>

        <div className="space-y-2 pt-2">
          <label htmlFor="import-save-input" className="block text-xs font-medium text-[var(--text-secondary)]">
            Importer une sauvegarde JSON
          </label>
          <textarea
            id="import-save-input"
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={3}
            placeholder='Collez ici le texte JSON exporté...'
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-xs font-mono-num text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
          />
          <button
            type="button"
            onClick={handleImportSubmit}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)] text-xs font-medium text-[var(--text-primary)] cursor-pointer"
          >
            <Upload size={15} />
            <span>Charger cette sauvegarde</span>
          </button>
        </div>
      </section>

      {/* Réinitialisation */}
      <section className="rounded-xl border border-rose-500/25 bg-[var(--bg-surface)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-rose-300">Réinitialisation totale</h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Efface la sauvegarde locale et les Éclats d’Étoiles pour repartir de zéro.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-rose-500/40 text-xs font-medium text-rose-300 hover:bg-rose-950/30 cursor-pointer"
          >
            <RotateCcw size={15} />
            <span>Réinitialiser</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3.5 py-2 min-h-[40px] rounded-lg border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                onResetGame();
              }}
              className="px-4 py-2 min-h-[40px] rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
            >
              Confirmer la suppression
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
