import { ACHIEVEMENTS, ACHIEVEMENT_ORDER, checkAchievementCondition } from '../data/achievements';
import { BUILDINGS } from '../data/buildings';
import { FACTIONS, FACTION_ORDER } from '../data/diplomacy';
import { ERAS, getEraIndex } from '../data/eras';
import { RANDOM_EVENTS } from '../data/events';
import { JOBS, JOB_ORDER } from '../data/jobs';
import { RESOURCES, RESOURCE_ORDER } from '../data/resources';
import { CELESTIAL_BODIES } from '../data/spaceMap';
import { TECHNOLOGIES } from '../data/technologies';
import {
  AchievementId,
  BuildingId,
  BuyAmountMode,
  CelestialBodyId,
  EraId,
  FactionId,
  FactionState,
  GameState,
  HistoryPoint,
  JobId,
  LogEntry,
  OfflineSummary,
  ResourceId,
  ResourceMap,
  TechId,
} from '../data/types';
import {
  DYSON_MAX_STAGES,
  POP_GROWTH_SECONDS,
  areTechPrerequisitesMet,
  calculatePrestigeReward,
  canAfford,
  getAssignedPopulation,
  getBuildingCost,
  getDiplomacyOffers,
  getDysonStageCost,
  getIdlePopulation,
  getMaxAffordableBuildingCount,
  getMaxPopulation,
  getProductionRates,
  getStorageCaps,
  isBuildingUnlocked,
  isJobUnlocked,
} from './formulas';

export const SAVE_STORAGE_KEY = 'pierre_aux_etoiles_save_v1';
export const SAVE_VERSION = 4;
const MAX_LOGS = 70;
const MAX_HISTORY_POINTS = 60;
const HISTORY_SAMPLE_INTERVAL_SEC = 10;
const MAX_OFFLINE_SECONDS = 8 * 3600;

function createLogId(): string {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function createEmptyResourceTotals(): Record<ResourceId, number> {
  return {
    food: 0,
    wood: 0,
    stone: 0,
    metal: 0,
    gold: 0,
    coal: 0,
    energy: 0,
    oil: 0,
    uranium: 0,
    antimatter: 0,
    science: 0,
  };
}

function createInitialFactions(): Record<FactionId, FactionState> {
  return {
    red_rock_clan: { relation: 0, cooldownUntil: 0 },
    river_folk: { relation: 0, cooldownUntil: 0 },
    thalassa_league: { relation: 0, cooldownUntil: 0 },
    valombre_kingdom: { relation: 0, cooldownUntil: 0 },
    atlantic_federation: { relation: 0, cooldownUntil: 0 },
    orbital_consortium: { relation: 0, cooldownUntil: 0 },
    xylos_collective: { relation: 0, cooldownUntil: 0 },
    nebula_guardians: { relation: 0, cooldownUntil: 0 },
  };
}

export function createInitialState(
  preservedPrestige: {
    starShards: number;
    resets: number;
    achievements?: AchievementId[];
  } = { starShards: 0, resets: 0, achievements: [] }
): GameState {
  const now = Date.now();
  return {
    version: SAVE_VERSION,
    era: 'stone_age',
    pendingEraTransition: null,
    resources: {
      food: 30,
      wood: 15,
      stone: 10,
      metal: 0,
      gold: 0,
      coal: 0,
      energy: 0,
      oil: 0,
      uranium: 0,
      antimatter: 0,
      science: 0,
    },
    unlockedResources: {
      food: true,
      wood: true,
      stone: true,
      metal: false,
      gold: false,
      coal: false,
      energy: false,
      oil: false,
      uranium: false,
      antimatter: false,
      science: true,
    },
    buildings: {
      campfire: 0,
      shelter: 0,
      drying_rack: 0,
      woodpile: 0,
      flint_workshop: 0,
      farm_plot: 0,
      granary: 0,
      mud_house: 0,
      quarry: 0,
      totem_sanctuary: 0,
      bronze_foundry: 0,
      aqueduct: 0,
      agora: 0,
      library: 0,
      insula: 0,
      windmill: 0,
      iron_forge: 0,
      market_hall: 0,
      castle: 0,
      guild_hall: 0,
      printing_press: 0,
      observatory: 0,
      merchant_port: 0,
      academy: 0,
      palace: 0,
      coal_mine: 0,
      steam_engine: 0,
      factory: 0,
      railway_station: 0,
      worker_district: 0,
      oil_well: 0,
      power_plant: 0,
      data_center: 0,
      auto_factory: 0,
      research_campus: 0,
      launch_pad: 0,
      satellite_network: 0,
      orbital_station: 0,
      lunar_colony: 0,
      fusion_reactor: 0,
      ai_core: 0,
      space_shipyard: 0,
      antimatter_extractor: 0,
      terraformer: 0,
      stargate: 0,
      galactic_hub: 0,
    },
    population: 3,
    populationProgress: 0,
    starvationTimer: 0,
    jobs: {
      gatherer: 1,
      woodcutter: 1,
      stone_knapper: 0,
      farmer: 0,
      miner: 0,
      scholar: 0,
      metallurgist: 0,
      blacksmith: 0,
      merchant: 0,
      printer: 0,
      engineer: 0,
      technician: 0,
      computer_scientist: 0,
      astronaut: 0,
      ai_specialist: 0,
    },
    researchedTechs: [],
    colonizedBodies: {
      moon: 'unexplored',
      mars: 'unexplored',
      asteroid_belt: 'unexplored',
      alpha_centauri: 'unexplored',
      sirius_b: 'unexplored',
      kepler_442: 'unexplored',
      trappist_1: 'unexplored',
      orion_nebula: 'unexplored',
    },
    factions: createInitialFactions(),
    achievements: preservedPrestige.achievements ? [...preservedPrestige.achievements] : [],
    history: [{ t: 0, pop: 3, scienceRate: 0 }],
    historySampleTimer: 0,
    prestige: {
      starShards: preservedPrestige.starShards,
      resets: preservedPrestige.resets,
      dysonStages: 0,
      victoryModalPending: false,
    },
    tempBoost: null,
    activeEvent: null,
    nextEventCountdownSec: 45,
    logs: [
      {
        id: createLogId(),
        timestamp: now,
        era: 'stone_age',
        category: preservedPrestige.resets > 0 ? 'prestige' : 'era',
        text:
          preservedPrestige.resets > 0
            ? `Nouvelle Ère Cosmique #${preservedPrestige.resets} ! Vos ${preservedPrestige.starShards} Éclats d’Étoiles illuminent l’Âge de pierre.`
            : 'Votre petite tribu allume ses premières braises. De la pierre aux étoiles, tout commence ici.',
      },
    ],
    stats: {
      totalPlayTimeSec: 0,
      manualGathers: 0,
      buildingsBuilt: 0,
      eventsResolved: 0,
      tradesCompleted: 0,
      raidsConducted: 0,
      eraReachedAt: { stone_age: now },
      totalProduced: createEmptyResourceTotals(),
      peakRates: createEmptyResourceTotals(),
    },
    settings: {
      muted: false,
      volume: 0.7,
      reducedMotion: false,
      numberFormat: 'compact',
      buyAmount: 1,
    },
    lastSavedAt: now,
  };
}

function appendLog(
  logs: LogEntry[],
  era: EraId,
  category: LogEntry['category'],
  text: string
): LogEntry[] {
  const entry: LogEntry = {
    id: createLogId(),
    timestamp: Date.now(),
    era,
    category,
    text,
  };
  return [entry, ...logs].slice(0, MAX_LOGS);
}

function spendResources(
  resources: Record<ResourceId, number>,
  cost: ResourceMap
): Record<ResourceId, number> {
  const next = { ...resources };
  for (const [resKey, amount] of Object.entries(cost)) {
    const res = resKey as ResourceId;
    next[res] = Math.max(0, (next[res] ?? 0) - (amount ?? 0));
  }
  return next;
}

function trimJobsToPopulation(
  jobs: Record<JobId, number>,
  population: number
): Record<JobId, number> {
  const nextJobs = { ...jobs };
  let total = JOB_ORDER.reduce((acc, id) => acc + (nextJobs[id] ?? 0), 0);
  const reverseOrder = [...JOB_ORDER].reverse();
  while (total > population) {
    let reduced = false;
    for (const jobId of reverseOrder) {
      if ((nextJobs[jobId] ?? 0) > 0) {
        nextJobs[jobId] -= 1;
        total -= 1;
        reduced = true;
        break;
      }
    }
    if (!reduced) break;
  }
  return nextJobs;
}

function evaluateAchievements(state: GameState): GameState {
  const currentSet = new Set(state.achievements);
  let newlyUnlocked: AchievementId[] = [];

  for (const id of ACHIEVEMENT_ORDER) {
    if (!currentSet.has(id) && checkAchievementCondition(state, id)) {
      currentSet.add(id);
      newlyUnlocked.push(id);
    }
  }

  if (newlyUnlocked.length === 0) return state;

  let nextLogs = state.logs;
  for (const id of newlyUnlocked) {
    const def = ACHIEVEMENTS[id];
    nextLogs = appendLog(
      nextLogs,
      state.era,
      'achievement',
      `Succès débloqué : ${def.name} (${def.bonusLabel}) !`
    );
  }

  return {
    ...state,
    achievements: Array.from(currentSet),
    logs: nextLogs,
  };
}

export function tickGameState(
  state: GameState,
  deltaSec: number,
  options: { triggerEvents?: boolean } = { triggerEvents: true }
): GameState {
  if (deltaSec <= 0) return state;

  const caps = getStorageCaps(state);
  const { gross, net } = getProductionRates(state);
  const maxPop = getMaxPopulation(state);

  const nextResources = { ...state.resources };
  const nextTotalProduced = { ...state.stats.totalProduced };
  const nextPeakRates = { ...state.stats.peakRates };

  for (const resId of RESOURCE_ORDER) {
    if (!state.unlockedResources[resId]) continue;
    const raw = (nextResources[resId] ?? 0) + net[resId] * deltaSec;
    nextResources[resId] = Math.max(0, Math.min(caps[resId], raw));
    if (gross[resId] > 0) {
      nextTotalProduced[resId] = (nextTotalProduced[resId] ?? 0) + gross[resId] * deltaSec;
      nextPeakRates[resId] = Math.max(nextPeakRates[resId] ?? 0, gross[resId]);
    }
  }

  let nextTempBoost = state.tempBoost;
  if (nextTempBoost) {
    const remainingSec = nextTempBoost.remainingSec - deltaSec;
    nextTempBoost = remainingSec > 0 ? { ...nextTempBoost, remainingSec } : null;
  }

  let nextPop = state.population;
  let nextPopProgress = state.populationProgress;
  let nextStarvationTimer = state.starvationTimer;
  let nextJobs = state.jobs;
  let nextLogs = state.logs;

  if (nextResources.food <= 0.01 && net.food < 0) {
    nextStarvationTimer += deltaSec;
    nextPopProgress = Math.max(0, nextPopProgress - deltaSec * 0.05);
    if (nextStarvationTimer >= 16 && nextPop > 2) {
      nextPop -= 1;
      nextStarvationTimer = 0;
      nextJobs = trimJobsToPopulation(nextJobs, nextPop);
      nextLogs = appendLog(
        nextLogs,
        state.era,
        'warning',
        'Faute de rations, un habitant quitte la cité. Pensez à renforcer la production alimentaire !'
      );
    }
  } else {
    nextStarvationTimer = 0;
    if (nextPop < maxPop && nextResources.food >= 4) {
      const surplusBonus = net.food > 2 ? Math.min(2.6, 1 + net.food * 0.05) : 1;
      nextPopProgress += (deltaSec / POP_GROWTH_SECONDS) * surplusBonus;
      if (nextPopProgress >= 1) {
        const popGain = Math.min(maxPop - nextPop, Math.floor(nextPopProgress));
        nextPop += Math.max(1, popGain);
        nextPopProgress = nextPopProgress % 1;
        nextLogs = appendLog(
          nextLogs,
          state.era,
          'info',
          `Votre population atteint ${nextPop}/${maxPop} habitants.`
        );
      }
    } else if (nextPop >= maxPop) {
      nextPopProgress = 0;
    }
  }

  let nextActiveEvent = state.activeEvent;
  let nextEventCountdownSec = state.nextEventCountdownSec;

  if (options.triggerEvents && !nextActiveEvent) {
    nextEventCountdownSec -= deltaSec;
    if (nextEventCountdownSec <= 0) {
      const currentEraIdx = getEraIndex(state.era);
      const eligible = RANDOM_EVENTS.filter(
        (ev) => getEraIndex(ev.minEra) <= currentEraIdx
      );
      if (eligible.length > 0) {
        const chosen = eligible[Math.floor(Math.random() * eligible.length)];
        nextActiveEvent = {
          definitionId: chosen.id,
          triggeredAt: Date.now(),
        };
        nextLogs = appendLog(
          nextLogs,
          state.era,
          'event',
          `Événement : ${chosen.title} — Une décision vous attend dans l’onglet Événements.`
        );
      }
      nextEventCountdownSec = 55 + Math.floor(Math.random() * 25);
    }
  }

  const nextTotalPlayTimeSec = state.stats.totalPlayTimeSec + deltaSec;
  let nextHistorySampleTimer = (state.historySampleTimer ?? 0) + deltaSec;
  let nextHistory = state.history ?? [];

  if (nextHistorySampleTimer >= HISTORY_SAMPLE_INTERVAL_SEC) {
    nextHistorySampleTimer = nextHistorySampleTimer % HISTORY_SAMPLE_INTERVAL_SEC;
    const point: HistoryPoint = {
      t: Math.round(nextTotalPlayTimeSec),
      pop: nextPop,
      scienceRate: Number((gross.science ?? 0).toFixed(2)),
    };
    nextHistory = [...nextHistory, point].slice(-MAX_HISTORY_POINTS);
  }

  return evaluateAchievements({
    ...state,
    resources: nextResources,
    population: nextPop,
    populationProgress: nextPopProgress,
    starvationTimer: nextStarvationTimer,
    jobs: nextJobs,
    history: nextHistory,
    historySampleTimer: nextHistorySampleTimer,
    tempBoost: nextTempBoost,
    activeEvent: nextActiveEvent,
    nextEventCountdownSec,
    logs: nextLogs,
    stats: {
      ...state.stats,
      totalPlayTimeSec: nextTotalPlayTimeSec,
      totalProduced: nextTotalProduced,
      peakRates: nextPeakRates,
    },
  });
}

export function gatherManually(state: GameState, resourceId: ResourceId): GameState {
  if (!state.unlockedResources[resourceId]) return state;
  const caps = getStorageCaps(state);
  const eraTier = getEraIndex(state.era) + 1;
  const scaleFactor = Math.pow(1.6, Math.max(0, eraTier - 4));
  const baseGain =
    resourceId === 'science' || resourceId === 'energy' || resourceId === 'antimatter'
      ? Math.round(3 * eraTier * scaleFactor)
      : Math.round(5 * eraTier * scaleFactor);

  const nextVal = Math.min(caps[resourceId], (state.resources[resourceId] ?? 0) + baseGain);
  return evaluateAchievements({
    ...state,
    resources: {
      ...state.resources,
      [resourceId]: nextVal,
    },
    stats: {
      ...state.stats,
      manualGathers: state.stats.manualGathers + 1,
      totalProduced: {
        ...state.stats.totalProduced,
        [resourceId]: (state.stats.totalProduced[resourceId] ?? 0) + baseGain,
      },
    },
  });
}

export function buyBuilding(
  state: GameState,
  buildingId: BuildingId,
  mode: BuyAmountMode = 1
): GameState {
  if (!isBuildingUnlocked(state, buildingId)) return state;
  const owned = state.buildings[buildingId] ?? 0;

  let quantity = 0;
  let cost: ResourceMap = {};

  if (mode === 'max') {
    const res = getMaxAffordableBuildingCount(state, buildingId);
    quantity = res.count;
    cost = res.cost;
    if (quantity <= 0) return state;
  } else {
    quantity = mode;
    cost = getBuildingCost(buildingId, owned, quantity);
    if (!canAfford(state.resources, cost)) return state;
  }

  const nextResources = spendResources(state.resources, cost);
  const def = BUILDINGS[buildingId];
  const nextLogs =
    owned === 0
      ? appendLog(
          state.logs,
          state.era,
          'info',
          `Construction achevée : ${def.name}.`
        )
      : state.logs;

  return evaluateAchievements({
    ...state,
    resources: nextResources,
    buildings: {
      ...state.buildings,
      [buildingId]: owned + quantity,
    },
    logs: nextLogs,
    stats: {
      ...state.stats,
      buildingsBuilt: state.stats.buildingsBuilt + quantity,
    },
  });
}

export function buildDysonStage(state: GameState): GameState {
  if (!state.researchedTechs.includes('dyson_architecture')) return state;
  if (state.prestige.dysonStages >= DYSON_MAX_STAGES) return state;

  const cost = getDysonStageCost(state.prestige.dysonStages);
  if (!canAfford(state.resources, cost)) return state;

  const nextStage = state.prestige.dysonStages + 1;
  const nextResources = spendResources(state.resources, cost);
  const isCompleted = nextStage >= DYSON_MAX_STAGES;

  const nextLogs = appendLog(
    state.logs,
    state.era,
    isCompleted ? 'prestige' : 'era',
    isCompleted
      ? 'Sphère de Dyson achevée à 100 % ! Votre civilisation rayonne comme une étoile.'
      : `Sphère de Dyson : palier ${nextStage}/${DYSON_MAX_STAGES} assemblé (${nextStage * 10} %).`
  );

  return evaluateAchievements({
    ...state,
    resources: nextResources,
    prestige: {
      ...state.prestige,
      dysonStages: nextStage,
      victoryModalPending: isCompleted ? true : state.prestige.victoryModalPending,
    },
    logs: nextLogs,
    stats: {
      ...state.stats,
      buildingsBuilt: state.stats.buildingsBuilt + 1,
    },
  });
}

export function researchTechnology(state: GameState, techId: TechId): GameState {
  if (state.researchedTechs.includes(techId)) return state;
  if (!areTechPrerequisitesMet(state, techId)) return state;

  const def = TECHNOLOGIES[techId];
  if (!canAfford(state.resources, def.cost)) return state;

  const nextResources = spendResources(state.resources, def.cost);
  const nextUnlocked = { ...state.unlockedResources };
  if (def.effects.unlockResource) {
    nextUnlocked[def.effects.unlockResource] = true;
  }
  if (def.effects.unlockResources) {
    for (const rId of def.effects.unlockResources) {
      nextUnlocked[rId] = true;
    }
  }

  let nextEra = state.era;
  let nextPendingTransition = state.pendingEraTransition;
  const nextEraReachedAt = { ...state.stats.eraReachedAt };

  if (def.effects.advanceToEra && def.effects.advanceToEra !== state.era) {
    nextEra = def.effects.advanceToEra;
    nextPendingTransition = nextEra;
    nextEraReachedAt[nextEra] = Date.now();
  }

  let nextLogs = appendLog(
    state.logs,
    nextEra,
    'tech',
    `Découverte : ${def.name} (${def.effectSummary}).`
  );

  if (nextEra !== state.era) {
    const eraDef = ERAS[nextEra];
    nextLogs = appendLog(
      nextLogs,
      nextEra,
      'era',
      `Nouvelle ère atteinte : ${eraDef.name} — ${eraDef.subtitle} !`
    );
  }

  return evaluateAchievements({
    ...state,
    era: nextEra,
    pendingEraTransition: nextPendingTransition,
    resources: nextResources,
    unlockedResources: nextUnlocked,
    researchedTechs: [...state.researchedTechs, techId],
    logs: nextLogs,
    stats: {
      ...state.stats,
      eraReachedAt: nextEraReachedAt,
    },
  });
}

export function exploreCelestialBody(state: GameState, bodyId: CelestialBodyId): GameState {
  if (getEraIndex(state.era) < getEraIndex('space')) return state;
  if (state.colonizedBodies[bodyId] !== 'unexplored') return state;
  const def = CELESTIAL_BODIES[bodyId];
  if (getEraIndex(state.era) < getEraIndex(def.minEra)) return state;
  if (!canAfford(state.resources, def.exploreCost)) return state;

  return {
    ...state,
    resources: spendResources(state.resources, def.exploreCost),
    colonizedBodies: {
      ...state.colonizedBodies,
      [bodyId]: 'explored',
    },
    logs: appendLog(
      state.logs,
      state.era,
      'info',
      `Sonde spatiale arrivée sur ${def.name} (${def.distanceLabel}). Prêt pour la colonisation !`
    ),
  };
}

export function colonizeCelestialBody(state: GameState, bodyId: CelestialBodyId): GameState {
  if (state.colonizedBodies[bodyId] !== 'explored') return state;
  const def = CELESTIAL_BODIES[bodyId];
  if (!canAfford(state.resources, def.colonizeCost)) return state;

  return evaluateAchievements({
    ...state,
    resources: spendResources(state.resources, def.colonizeCost),
    colonizedBodies: {
      ...state.colonizedBodies,
      [bodyId]: 'colonized',
    },
    logs: appendLog(
      state.logs,
      state.era,
      'era',
      `Colonie établie sur ${def.name} ! Ses ressources enrichissent désormais votre empire.`
    ),
  });
}

export function triggerPrestigeReset(state: GameState): GameState {
  const reward = calculatePrestigeReward(state);
  if (reward <= 0) return state;

  const fresh = createInitialState({
    starShards: state.prestige.starShards + reward,
    resets: state.prestige.resets + 1,
    achievements: state.achievements,
  });
  fresh.settings = { ...state.settings };
  return evaluateAchievements(fresh);
}

export function adjustJobWorkers(state: GameState, jobId: JobId, delta: number): GameState {
  if (!isJobUnlocked(state, jobId)) return state;
  const current = state.jobs[jobId] ?? 0;

  if (delta > 0) {
    const idle = getIdlePopulation(state);
    const add = Math.min(delta, idle);
    if (add <= 0) return state;
    return {
      ...state,
      jobs: {
        ...state.jobs,
        [jobId]: current + add,
      },
    };
  }

  if (delta < 0) {
    const remove = Math.min(Math.abs(delta), current);
    if (remove <= 0) return state;
    return {
      ...state,
      jobs: {
        ...state.jobs,
        [jobId]: current - remove,
      },
    };
  }

  return state;
}

/**
 * Répartit automatiquement tous les citoyens inactifs vers les métiers débloqués,
 * en sécurisant d'abord l'équilibre alimentaire puis en privilégiant science & production.
 */
export function autoAssignIdleWorkers(state: GameState): GameState {
  let idle = getIdlePopulation(state);
  if (idle <= 0) return state;

  const nextJobs = { ...state.jobs };
  const unlockedJobs = JOB_ORDER.filter((id) => isJobUnlocked(state, id));
  if (unlockedJobs.length === 0) return state;

  // 1. Sécuriser la nourriture si le bilan net est fragile
  const { net } = getProductionRates(state);
  const foodJob: JobId | null = unlockedJobs.includes('farmer')
    ? 'farmer'
    : unlockedJobs.includes('gatherer')
      ? 'gatherer'
      : null;

  if (foodJob && net.food < 1.5) {
    const perWorkerFood = JOBS[foodJob].productionPerSec.food ?? 1;
    const needed = Math.min(idle, Math.ceil((1.8 - net.food) / Math.max(0.5, perWorkerFood)));
    if (needed > 0) {
      nextJobs[foodJob] = (nextJobs[foodJob] ?? 0) + needed;
      idle -= needed;
    }
  }

  // 2. Répartir le reste équitablement avec légère priorité aux métiers récents
  if (idle > 0) {
    const priorityOrder = [...unlockedJobs].reverse();
    let idx = 0;
    while (idle > 0) {
      const targetJob = priorityOrder[idx % priorityOrder.length];
      nextJobs[targetJob] = (nextJobs[targetJob] ?? 0) + 1;
      idle -= 1;
      idx += 1;
    }
  }

  return {
    ...state,
    jobs: nextJobs,
  };
}

export function clearAllJobWorkers(state: GameState): GameState {
  const nextJobs = { ...state.jobs };
  for (const jobId of JOB_ORDER) {
    nextJobs[jobId] = 0;
  }
  return {
    ...state,
    jobs: nextJobs,
  };
}

export function tradeWithFaction(state: GameState, factionId: FactionId): GameState {
  const def = FACTIONS[factionId];
  if (getEraIndex(state.era) < getEraIndex(def.minEra)) return state;
  if (!state.unlockedResources[def.tradeGive] || !state.unlockedResources[def.tradeReceive]) {
    return state;
  }

  const now = Date.now();
  const fState = state.factions[factionId] ?? { relation: 0, cooldownUntil: 0 };
  if (now < fState.cooldownUntil) return state;

  const offers = getDiplomacyOffers(state, factionId);
  if ((state.resources[def.tradeGive] ?? 0) < offers.giveAmount) return state;

  const caps = getStorageCaps(state);
  const nextResources = { ...state.resources };
  nextResources[def.tradeGive] = Math.max(0, nextResources[def.tradeGive] - offers.giveAmount);
  nextResources[def.tradeReceive] = Math.min(
    caps[def.tradeReceive],
    (nextResources[def.tradeReceive] ?? 0) + offers.receiveAmount
  );

  const nextRelation = Math.min(100, fState.relation + 6);
  const giveName = RESOURCES[def.tradeGive].name;
  const recName = RESOURCES[def.tradeReceive].name;

  return evaluateAchievements({
    ...state,
    resources: nextResources,
    factions: {
      ...state.factions,
      [factionId]: {
        relation: nextRelation,
        cooldownUntil: now + 12_000,
      },
    },
    logs: appendLog(
      state.logs,
      state.era,
      'diplomacy',
      `Commerce avec ${def.name} : −${offers.giveAmount} ${giveName} contre +${offers.receiveAmount} ${recName}.`
    ),
    stats: {
      ...state.stats,
      tradesCompleted: (state.stats.tradesCompleted ?? 0) + 1,
      totalProduced: {
        ...state.stats.totalProduced,
        [def.tradeReceive]:
          (state.stats.totalProduced[def.tradeReceive] ?? 0) + offers.receiveAmount,
      },
    },
  });
}

export function giftFaction(state: GameState, factionId: FactionId): GameState {
  const def = FACTIONS[factionId];
  if (getEraIndex(state.era) < getEraIndex(def.minEra)) return state;
  if (!state.unlockedResources[def.giftResource]) return state;

  const now = Date.now();
  const fState = state.factions[factionId] ?? { relation: 0, cooldownUntil: 0 };
  if (now < fState.cooldownUntil) return state;

  const offers = getDiplomacyOffers(state, factionId);
  if ((state.resources[def.giftResource] ?? 0) < offers.giftAmount) return state;

  const nextResources = { ...state.resources };
  nextResources[def.giftResource] = Math.max(
    0,
    nextResources[def.giftResource] - offers.giftAmount
  );

  const wasAllied = fState.relation >= 60;
  const nextRelation = Math.min(100, fState.relation + 18);
  const justAllied = !wasAllied && nextRelation >= 60;
  const giftName = RESOURCES[def.giftResource].name;

  return evaluateAchievements({
    ...state,
    resources: nextResources,
    factions: {
      ...state.factions,
      [factionId]: {
        relation: nextRelation,
        cooldownUntil: now + 12_000,
      },
    },
    logs: appendLog(
      state.logs,
      state.era,
      'diplomacy',
      justAllied
        ? `Alliance conclue avec ${def.name} (${def.allyBonusLabel}) grâce à un don de ${offers.giftAmount} ${giftName} !`
        : `Présent diplomatique envoyé à ${def.name} (−${offers.giftAmount} ${giftName}, relation +18).`
    ),
  });
}

export function raidFaction(state: GameState, factionId: FactionId): GameState {
  const def = FACTIONS[factionId];
  if (getEraIndex(state.era) < getEraIndex(def.minEra)) return state;
  if (!state.unlockedResources[def.tradeReceive]) return state;

  const now = Date.now();
  const fState = state.factions[factionId] ?? { relation: 0, cooldownUntil: 0 };
  if (now < fState.cooldownUntil) return state;

  const offers = getDiplomacyOffers(state, factionId);
  const caps = getStorageCaps(state);
  const roll = Math.random() * 100;
  const success = roll <= offers.raidSuccessChance;

  const nextResources = { ...state.resources };
  let logText = '';

  if (success) {
    nextResources[def.tradeReceive] = Math.min(
      caps[def.tradeReceive],
      (nextResources[def.tradeReceive] ?? 0) + offers.raidLootAmount
    );
    const recName = RESOURCES[def.tradeReceive].name;
    logText = `Expédition réussie contre ${def.name} ! Butin saisi : +${offers.raidLootAmount} ${recName}.`;
  } else {
    const loss = Math.min(nextResources.food, Math.round(offers.giveAmount * 0.45));
    nextResources.food = Math.max(0, nextResources.food - loss);
    logText = `L’assaut contre ${def.name} a été repoussé (−${loss} Nourriture lors de la retraite).`;
  }

  return evaluateAchievements({
    ...state,
    resources: nextResources,
    factions: {
      ...state.factions,
      [factionId]: {
        relation: Math.max(-100, fState.relation - 24),
        cooldownUntil: now + 24_000,
      },
    },
    logs: appendLog(state.logs, state.era, success ? 'diplomacy' : 'warning', logText),
    stats: {
      ...state.stats,
      raidsConducted: (state.stats.raidsConducted ?? 0) + 1,
      totalProduced: success
        ? {
            ...state.stats.totalProduced,
            [def.tradeReceive]:
              (state.stats.totalProduced[def.tradeReceive] ?? 0) + offers.raidLootAmount,
          }
        : state.stats.totalProduced,
    },
  });
}

export function resolveActiveEvent(state: GameState, choiceId: string): GameState {
  if (!state.activeEvent) return state;
  const def = RANDOM_EVENTS.find((e) => e.id === state.activeEvent?.definitionId);
  if (!def) {
    return { ...state, activeEvent: null };
  }
  const choice = def.choices.find((c) => c.id === choiceId);
  if (!choice) return state;

  const caps = getStorageCaps(state);
  const nextResources = { ...state.resources };

  if (choice.outcome.resourceDelta) {
    for (const [resKey, delta] of Object.entries(choice.outcome.resourceDelta)) {
      const res = resKey as ResourceId;
      if (!state.unlockedResources[res]) continue;
      const val = (nextResources[res] ?? 0) + (delta ?? 0);
      nextResources[res] = Math.max(0, Math.min(caps[res], val));
    }
  }

  let nextPop = state.population;
  let nextJobs = state.jobs;
  if (choice.outcome.populationDelta) {
    const maxPop = getMaxPopulation(state);
    nextPop = Math.max(2, Math.min(maxPop, nextPop + choice.outcome.populationDelta));
    if (getAssignedPopulation(state) > nextPop) {
      nextJobs = trimJobsToPopulation(nextJobs, nextPop);
    }
  }

  const nextTempBoost = choice.outcome.tempProdBoost
    ? {
        multiplier: choice.outcome.tempProdBoost.multiplier,
        remainingSec: choice.outcome.tempProdBoost.durationSec,
      }
    : state.tempBoost;

  const nextLogs = appendLog(
    state.logs,
    state.era,
    'event',
    `[${def.title}] ${choice.outcome.logText}`
  );

  return evaluateAchievements({
    ...state,
    resources: nextResources,
    population: nextPop,
    jobs: nextJobs,
    tempBoost: nextTempBoost,
    activeEvent: null,
    logs: nextLogs,
    stats: {
      ...state.stats,
      eventsResolved: state.stats.eventsResolved + 1,
    },
  });
}

export function applyOfflineProgress(
  state: GameState,
  nowMs: number = Date.now()
): { state: GameState; summary: OfflineSummary | null } {
  const rawElapsed = Math.floor((nowMs - state.lastSavedAt) / 1000);
  if (rawElapsed < 10) {
    return { state, summary: null };
  }

  const elapsedSeconds = Math.min(rawElapsed, MAX_OFFLINE_SECONDS);
  const startResources = { ...state.resources };
  const startPop = state.population;

  let simulated = { ...state };
  const step = Math.max(1, Math.min(10, Math.floor(elapsedSeconds / 30) || 1));
  let remaining = elapsedSeconds;
  while (remaining > 0) {
    const dt = Math.min(step, remaining);
    simulated = tickGameState(simulated, dt, { triggerEvents: false });
    remaining -= dt;
  }

  const gained: ResourceMap = {};
  for (const resId of RESOURCE_ORDER) {
    const diff = Math.floor((simulated.resources[resId] ?? 0) - (startResources[resId] ?? 0));
    if (diff !== 0) {
      gained[resId] = diff;
    }
  }

  const populationGained = simulated.population - startPop;
  simulated = {
    ...simulated,
    lastSavedAt: nowMs,
    logs: appendLog(
      simulated.logs,
      simulated.era,
      'info',
      `Progression hors-ligne calculée sur ${Math.floor(elapsedSeconds / 60)} min.`
    ),
  };

  return {
    state: simulated,
    summary: {
      elapsedSeconds,
      gained,
      populationGained,
    },
  };
}

export function saveGameState(state: GameState): GameState {
  const stamped: GameState = { ...state, lastSavedAt: Date.now() };
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(stamped));
  } catch {
    // Ignore quota errors gracefully
  }
  return stamped;
}

/**
 * Valide et hydrate une sauvegarde JSON (rétrocompatible V1/V2/V3 -> V4).
 */
export function parseAndHydrateSave(rawJson: string): GameState | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<GameState>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (!parsed.resources || !parsed.buildings || !parsed.jobs) return null;

    const base = createInitialState();
    const validEra: EraId =
      parsed.era && parsed.era in ERAS ? parsed.era : 'stone_age';

    const hydratedResources = { ...base.resources };
    for (const rId of RESOURCE_ORDER) {
      const val = parsed.resources[rId];
      if (typeof val === 'number' && Number.isFinite(val)) {
        hydratedResources[rId] = Math.max(0, val);
      }
    }

    const hydratedUnlocked = { ...base.unlockedResources, ...parsed.unlockedResources };
    const validTechs = Array.isArray(parsed.researchedTechs)
      ? parsed.researchedTechs.filter((t): t is TechId => t in TECHNOLOGIES)
      : [];
    for (const tId of validTechs) {
      const eff = TECHNOLOGIES[tId].effects;
      if (eff.unlockResource) hydratedUnlocked[eff.unlockResource] = true;
      if (eff.unlockResources) {
        for (const rId of eff.unlockResources) hydratedUnlocked[rId] = true;
      }
    }

    const hydratedPrestige = {
      ...base.prestige,
      ...(parsed.prestige && typeof parsed.prestige === 'object' ? parsed.prestige : {}),
    };

    const hydratedFactions = { ...base.factions };
    if (parsed.factions && typeof parsed.factions === 'object') {
      for (const fId of FACTION_ORDER) {
        const incoming = parsed.factions[fId];
        if (incoming && typeof incoming === 'object') {
          hydratedFactions[fId] = {
            relation:
              typeof incoming.relation === 'number'
                ? Math.max(-100, Math.min(100, incoming.relation))
                : 0,
            cooldownUntil:
              typeof incoming.cooldownUntil === 'number' ? incoming.cooldownUntil : 0,
          };
        }
      }
    }

    const hydratedAchievements = Array.isArray(parsed.achievements)
      ? parsed.achievements.filter((a): a is AchievementId => a in ACHIEVEMENTS)
      : [];

    const hydratedHistory = Array.isArray(parsed.history)
      ? parsed.history
          .filter(
            (pt) =>
              pt &&
              typeof pt.t === 'number' &&
              typeof pt.pop === 'number' &&
              typeof pt.scienceRate === 'number'
          )
          .slice(-MAX_HISTORY_POINTS)
      : base.history;

    const rawBuyAmount = parsed.settings?.buyAmount as unknown;
    const validBuyAmount: BuyAmountMode =
      rawBuyAmount === 1 || rawBuyAmount === 10 || rawBuyAmount === 'max'
        ? rawBuyAmount
        : rawBuyAmount === 5
          ? 10
          : 1;

    const hydratedStats = {
      ...base.stats,
      ...(parsed.stats && typeof parsed.stats === 'object' ? parsed.stats : {}),
      totalProduced: {
        ...base.stats.totalProduced,
        ...(parsed.stats?.totalProduced ?? {}),
      },
      peakRates: {
        ...base.stats.peakRates,
        ...(parsed.stats?.peakRates ?? {}),
      },
    };

    const hydrated: GameState = {
      ...base,
      ...parsed,
      version: SAVE_VERSION,
      era: validEra,
      pendingEraTransition: null,
      resources: hydratedResources,
      unlockedResources: hydratedUnlocked,
      buildings: { ...base.buildings, ...parsed.buildings },
      jobs: { ...base.jobs, ...parsed.jobs },
      researchedTechs: validTechs,
      colonizedBodies: { ...base.colonizedBodies, ...parsed.colonizedBodies },
      factions: hydratedFactions,
      achievements: hydratedAchievements,
      history: hydratedHistory,
      historySampleTimer:
        typeof parsed.historySampleTimer === 'number' ? parsed.historySampleTimer : 0,
      prestige: {
        starShards:
          typeof hydratedPrestige.starShards === 'number' && hydratedPrestige.starShards >= 0
            ? hydratedPrestige.starShards
            : 0,
        resets:
          typeof hydratedPrestige.resets === 'number' && hydratedPrestige.resets >= 0
            ? hydratedPrestige.resets
            : 0,
        dysonStages:
          typeof hydratedPrestige.dysonStages === 'number' && hydratedPrestige.dysonStages >= 0
            ? Math.min(DYSON_MAX_STAGES, hydratedPrestige.dysonStages)
            : 0,
        victoryModalPending: Boolean(hydratedPrestige.victoryModalPending),
      },
      logs: Array.isArray(parsed.logs)
        ? parsed.logs.filter((l) => l && l.era in ERAS).slice(0, MAX_LOGS)
        : base.logs,
      stats: hydratedStats,
      settings: {
        muted: Boolean(parsed.settings?.muted),
        volume:
          typeof parsed.settings?.volume === 'number'
            ? Math.max(0, Math.min(1, parsed.settings.volume))
            : 0.7,
        reducedMotion: Boolean(parsed.settings?.reducedMotion),
        numberFormat: parsed.settings?.numberFormat === 'scientific' ? 'scientific' : 'compact',
        buyAmount: validBuyAmount,
      },
      population:
        typeof parsed.population === 'number' && parsed.population >= 1
          ? Math.floor(parsed.population)
          : base.population,
      lastSavedAt:
        typeof parsed.lastSavedAt === 'number' ? parsed.lastSavedAt : Date.now(),
    };

    hydrated.jobs = trimJobsToPopulation(hydrated.jobs, hydrated.population);
    for (const jobId of JOB_ORDER) {
      if (!(jobId in JOBS)) continue;
      if (!isJobUnlocked(hydrated, jobId)) {
        hydrated.jobs[jobId] = 0;
      }
    }

    return evaluateAchievements(hydrated);
  } catch {
    return null;
  }
}

export function loadSavedGame(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    return parseAndHydrateSave(raw);
  } catch {
    return null;
  }
}
