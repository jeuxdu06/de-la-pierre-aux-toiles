import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Compass,
  FlaskConical,
  Hammer,
  Handshake,
  ScrollText,
  Settings,
  Users,
} from 'lucide-react';
import { DiplomacyTab } from './components/DiplomacyTab';
import { EraTransitionModal } from './components/EraTransitionModal';
import { EventsTab } from './components/EventsTab';
import { MapTab } from './components/MapTab';
import { OfflineModal } from './components/OfflineModal';
import { OptionsTab } from './components/OptionsTab';
import { PopulationTab } from './components/PopulationTab';
import { ResourceBar } from './components/ResourceBar';
import { StatsTab } from './components/StatsTab';
import { TechnologiesTab } from './components/TechnologiesTab';
import { VictoryModal } from './components/VictoryModal';
import { VillageTab } from './components/VillageTab';
import { getEraIndex } from './data/eras';
import {
  BuildingId,
  BuyAmountMode,
  CelestialBodyId,
  FactionId,
  GameState,
  GameTab,
  JobId,
  NumberFormatMode,
  OfflineSummary,
  ResourceId,
  TechId,
} from './data/types';
import { getIdlePopulation } from './engine/formulas';
import {
  adjustJobWorkers,
  applyOfflineProgress,
  autoAssignIdleWorkers,
  buildDysonStage,
  buyBuilding,
  clearAllJobWorkers,
  colonizeCelestialBody,
  createInitialState,
  exploreCelestialBody,
  gatherManually,
  giftFaction,
  loadSavedGame,
  parseAndHydrateSave,
  raidFaction,
  researchTechnology,
  resolveActiveEvent,
  saveGameState,
  tickGameState,
  tradeWithFaction,
  triggerPrestigeReset,
} from './engine/gameEngine';
import { sound } from './engine/sound';

function initGame(): { initialState: GameState; offline: OfflineSummary | null } {
  const loaded = loadSavedGame();
  if (!loaded) {
    return { initialState: createInitialState(), offline: null };
  }
  const { state, summary } = applyOfflineProgress(loaded);
  return { initialState: state, offline: summary };
}

export default function App() {
  const [boot] = useState(initGame);
  const [state, setState] = useState<GameState>(boot.initialState);
  const [offlineSummary, setOfflineSummary] = useState<OfflineSummary | null>(boot.offline);
  const [activeTab, setActiveTab] = useState<GameTab>('village');

  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    document.documentElement.setAttribute('data-era', state.era);
  }, [state.era]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', state.settings.reducedMotion);
  }, [state.settings.reducedMotion]);

  useEffect(() => {
    sound.setMuted(state.settings.muted);
    sound.setVolume(state.settings.volume ?? 0.7);
  }, [state.settings.muted, state.settings.volume]);

  useEffect(() => {
    let lastTime = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(2, (now - lastTime) / 1000);
      lastTime = now;

      setState((prev) => {
        const next = tickGameState(prev, dt);
        if (!prev.activeEvent && next.activeEvent) {
          sound.playEvent();
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const saveTimer = window.setInterval(() => {
      setState((prev) => saveGameState(prev));
    }, 5000);

    const handleBeforeUnload = () => {
      saveGameState(stateRef.current);
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.clearInterval(saveTimer);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const handleToggleMute = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, muted: !prev.settings.muted },
    }));
  }, []);

  const handleSetVolume = useCallback((volume: number) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, volume },
    }));
  }, []);

  const handleToggleReducedMotion = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, reducedMotion: !prev.settings.reducedMotion },
    }));
  }, []);

  const handleSetNumberFormat = useCallback((numberFormat: NumberFormatMode) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, numberFormat },
    }));
  }, []);

  const handleGather = useCallback((res: ResourceId) => {
    sound.playGather();
    setState((prev) => gatherManually(prev, res));
  }, []);

  const handleBuyBuilding = useCallback((id: BuildingId, mode: BuyAmountMode) => {
    sound.playBuild();
    setState((prev) => saveGameState(buyBuilding(prev, id, mode)));
  }, []);

  const handleBuildDysonStage = useCallback(() => {
    setState((prev) => {
      const next = buildDysonStage(prev);
      if (next.prestige.dysonStages > prev.prestige.dysonStages) {
        if (next.prestige.dysonStages >= 10) {
          sound.playEraTransition();
        } else {
          sound.playTech();
        }
      }
      return saveGameState(next);
    });
  }, []);

  const handleSetBuyAmount = useCallback((amount: BuyAmountMode) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, buyAmount: amount },
    }));
  }, []);

  const handleResearch = useCallback((techId: TechId) => {
    setState((prev) => {
      const next = researchTechnology(prev, techId);
      if (next.era !== prev.era) {
        sound.playEraTransition();
      } else if (next.researchedTechs.length > prev.researchedTechs.length) {
        sound.playTech();
      }
      return saveGameState(next);
    });
  }, []);

  const handleAdjustJob = useCallback((jobId: JobId, delta: number) => {
    sound.playAssign();
    setState((prev) => adjustJobWorkers(prev, jobId, delta));
  }, []);

  const handleAutoAssign = useCallback(() => {
    sound.playAssign();
    setState((prev) => autoAssignIdleWorkers(prev));
  }, []);

  const handleClearJobs = useCallback(() => {
    sound.playAssign();
    setState((prev) => clearAllJobWorkers(prev));
  }, []);

  const handleTradeFaction = useCallback((factionId: FactionId) => {
    sound.playAssign();
    setState((prev) => saveGameState(tradeWithFaction(prev, factionId)));
  }, []);

  const handleGiftFaction = useCallback((factionId: FactionId) => {
    sound.playTech();
    setState((prev) => saveGameState(giftFaction(prev, factionId)));
  }, []);

  const handleRaidFaction = useCallback((factionId: FactionId) => {
    sound.playEvent();
    setState((prev) => saveGameState(raidFaction(prev, factionId)));
  }, []);

  const handleExploreBody = useCallback((bodyId: CelestialBodyId) => {
    sound.playTech();
    setState((prev) => saveGameState(exploreCelestialBody(prev, bodyId)));
  }, []);

  const handleColonizeBody = useCallback((bodyId: CelestialBodyId) => {
    sound.playEraTransition();
    setState((prev) => saveGameState(colonizeCelestialBody(prev, bodyId)));
  }, []);

  const handleResolveEvent = useCallback((choiceId: string) => {
    sound.playTech();
    setState((prev) => saveGameState(resolveActiveEvent(prev, choiceId)));
  }, []);

  const handleTriggerPrestige = useCallback(() => {
    sound.playEraTransition();
    setState((prev) => saveGameState(triggerPrestigeReset(prev)));
    setActiveTab('village');
  }, []);

  const handleManualSave = useCallback(() => {
    setState((prev) => saveGameState(prev));
  }, []);

  const handleImportSave = useCallback((raw: string): boolean => {
    const parsed = parseAndHydrateSave(raw);
    if (!parsed) return false;
    const saved = saveGameState(parsed);
    setState(saved);
    return true;
  }, []);

  const handleResetGame = useCallback(() => {
    const fresh = saveGameState(createInitialState({ starShards: 0, resets: 0 }));
    setState(fresh);
    setOfflineSummary(null);
    setActiveTab('village');
  }, []);

  const idleCount = getIdlePopulation(state);
  const spaceMapUnlocked = getEraIndex(state.era) >= getEraIndex('space');

  const tabs: {
    id: GameTab;
    label: string;
    icon: React.ReactNode;
    counter?: string;
    highlight?: boolean;
  }[] = [
    { id: 'village', label: 'Village', icon: <Hammer size={15} /> },
    { id: 'technologies', label: 'Technologies', icon: <FlaskConical size={15} /> },
    {
      id: 'population',
      label: 'Population',
      icon: <Users size={15} />,
      counter: idleCount > 0 ? `${idleCount}` : undefined,
    },
    { id: 'diplomacy', label: 'Diplomatie', icon: <Handshake size={15} /> },
    ...(spaceMapUnlocked
      ? [{ id: 'map' as GameTab, label: 'Carte', icon: <Compass size={15} /> }]
      : []),
    {
      id: 'events',
      label: 'Événements',
      icon: <ScrollText size={15} />,
      counter: state.activeEvent ? '1' : undefined,
      highlight: Boolean(state.activeEvent),
    },
    { id: 'stats', label: 'Statistiques', icon: <BarChart3 size={15} /> },
    { id: 'options', label: 'Options', icon: <Settings size={15} /> },
  ];

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      <ResourceBar state={state} onToggleMute={handleToggleMute} />

      <main className="flex-1 mx-auto w-full max-w-[1440px] px-3 sm:px-6 py-4 sm:py-6 space-y-5">
        {/* Barre de navigation des onglets */}
        <nav
          aria-label="Sections du jeu"
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 border-b border-[var(--border-hairline)]"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] rounded-t-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  isActive
                    ? 'border-[var(--accent-primary)] text-[var(--text-primary)] bg-[var(--bg-surface)]'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]/50'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.counter && (
                  <span
                    className={`font-mono-num text-[11px] font-semibold ${
                      tab.highlight ? 'text-[var(--accent-primary)]' : 'text-[var(--accent-secondary)]'
                    }`}
                  >
                    · {tab.counter}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Contenu de l'onglet actif */}
        {activeTab === 'village' && (
          <VillageTab
            state={state}
            onGather={handleGather}
            onBuyBuilding={handleBuyBuilding}
            onBuildDysonStage={handleBuildDysonStage}
            onOpenVictory={() =>
              setState((prev) => ({
                ...prev,
                prestige: { ...prev.prestige, victoryModalPending: true },
              }))
            }
            onSetBuyAmount={handleSetBuyAmount}
            onNavigateTab={(t) => setActiveTab(t)}
          />
        )}

        {activeTab === 'technologies' && (
          <TechnologiesTab state={state} onResearch={handleResearch} />
        )}

        {activeTab === 'population' && (
          <PopulationTab
            state={state}
            onAdjustJob={handleAdjustJob}
            onAutoAssign={handleAutoAssign}
            onClearJobs={handleClearJobs}
          />
        )}

        {activeTab === 'diplomacy' && (
          <DiplomacyTab
            state={state}
            onTrade={handleTradeFaction}
            onGift={handleGiftFaction}
            onRaid={handleRaidFaction}
          />
        )}

        {activeTab === 'map' && spaceMapUnlocked && (
          <MapTab
            state={state}
            onExplore={handleExploreBody}
            onColonize={handleColonizeBody}
          />
        )}

        {activeTab === 'events' && (
          <EventsTab state={state} onResolveEvent={handleResolveEvent} />
        )}

        {activeTab === 'stats' && <StatsTab state={state} />}

        {activeTab === 'options' && (
          <OptionsTab
            state={state}
            onToggleMute={handleToggleMute}
            onSetVolume={handleSetVolume}
            onToggleReducedMotion={handleToggleReducedMotion}
            onSetNumberFormat={handleSetNumberFormat}
            onManualSave={handleManualSave}
            onImportSave={handleImportSave}
            onResetGame={handleResetGame}
            onTriggerPrestige={handleTriggerPrestige}
          />
        )}
      </main>

      {/* Écran de transition narratif entre les ères */}
      {state.pendingEraTransition && (
        <EraTransitionModal
          eraId={state.pendingEraTransition}
          onContinue={() =>
            setState((prev) => saveGameState({ ...prev, pendingEraTransition: null }))
          }
        />
      )}

      {/* Écran de victoire épique (Sphère de Dyson à 100%) */}
      {state.prestige.victoryModalPending && !state.pendingEraTransition && (
        <VictoryModal
          state={state}
          onTriggerPrestige={handleTriggerPrestige}
          onContinuePlaying={() =>
            setState((prev) =>
              saveGameState({
                ...prev,
                prestige: { ...prev.prestige, victoryModalPending: false },
              })
            )
          }
        />
      )}

      {/* Résumé de progression hors-ligne */}
      {offlineSummary &&
        !state.pendingEraTransition &&
        !state.prestige.victoryModalPending && (
          <OfflineModal
            summary={offlineSummary}
            era={state.era}
            numberFormat={state.settings.numberFormat}
            onClose={() => setOfflineSummary(null)}
          />
        )}
    </div>
  );
}
