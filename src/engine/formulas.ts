import { ACHIEVEMENTS } from '../data/achievements';
import { BUILDINGS, BUILDING_ORDER } from '../data/buildings';
import { FACTIONS, FACTION_ORDER } from '../data/diplomacy';
import { getEraIndex } from '../data/eras';
import { JOBS, JOB_ORDER } from '../data/jobs';
import { RESOURCES, RESOURCE_ORDER } from '../data/resources';
import { CELESTIAL_BODIES, CELESTIAL_ORDER } from '../data/spaceMap';
import { TECHNOLOGIES } from '../data/technologies';
import {
  BuildingId,
  FactionId,
  GameState,
  JobId,
  NumberFormatMode,
  ResourceId,
  ResourceMap,
  TechId,
} from '../data/types';

export const COST_EXPONENT = 1.15;
export const BASE_HOUSING = 5;
export const FOOD_CONSUMPTION_PER_CITIZEN = 0.55;
export const POP_GROWTH_SECONDS = 12;
export const DYSON_MAX_STAGES = 10;
export const SHARD_BONUS_PER_SHARD = 0.25; // +25% production & recherche par Éclat d'Étoile

/**
 * Calcule le coût total pour acheter `quantity` exemplaires d'un bâtiment.
 */
export function getBuildingCost(
  buildingId: BuildingId,
  owned: number,
  quantity: number = 1
): ResourceMap {
  const def = BUILDINGS[buildingId];
  const factor = def.costMultiplier ?? COST_EXPONENT;
  const total: ResourceMap = {};

  for (const [resKey, baseAmount] of Object.entries(def.baseCost)) {
    const res = resKey as ResourceId;
    if (typeof baseAmount !== 'number') continue;
    let sum = 0;
    for (let i = 0; i < quantity; i++) {
      sum += Math.floor(baseAmount * Math.pow(factor, owned + i));
    }
    total[res] = sum;
  }

  return total;
}

/**
 * Calcule le nombre maximal d'exemplaires achetables d'un bâtiment et le coût cumulé exact.
 * Si 0 exemplaire n'est achetable, renvoie count: 0 et le coût pour 1 unité.
 */
export function getMaxAffordableBuildingCount(
  state: GameState,
  buildingId: BuildingId,
  maxCap: number = 100
): { count: number; cost: ResourceMap } {
  const def = BUILDINGS[buildingId];
  const factor = def.costMultiplier ?? COST_EXPONENT;
  const owned = state.buildings[buildingId] ?? 0;
  const runningCost: ResourceMap = {};
  let count = 0;

  for (let i = 0; i < maxCap; i++) {
    const stepCost: ResourceMap = {};
    let affordable = true;
    for (const [resKey, baseAmount] of Object.entries(def.baseCost)) {
      const res = resKey as ResourceId;
      if (typeof baseAmount !== 'number') continue;
      const marginal = Math.floor(baseAmount * Math.pow(factor, owned + i));
      const nextSum = (runningCost[res] ?? 0) + marginal;
      if ((state.resources[res] ?? 0) < nextSum) {
        affordable = false;
        break;
      }
      stepCost[res] = nextSum;
    }
    if (!affordable) break;
    Object.assign(runningCost, stepCost);
    count++;
  }

  if (count === 0) {
    return { count: 0, cost: getBuildingCost(buildingId, owned, 1) };
  }
  return { count, cost: runningCost };
}

/**
 * Coût du prochain palier (10%) de la Sphère de Dyson.
 */
export function getDysonStageCost(currentStage: number): ResourceMap {
  const factor = Math.pow(1.22, currentStage);
  return {
    metal: Math.floor(110000 * factor),
    gold: Math.floor(125000 * factor),
    energy: Math.floor(32000 * factor),
    science: Math.floor(195000 * factor),
    antimatter: Math.floor(750 * factor),
  };
}

/**
 * Vérifie si le joueur possède assez de ressources pour payer un coût donné.
 */
export function canAfford(
  resources: Record<ResourceId, number>,
  cost: ResourceMap
): boolean {
  for (const [resKey, amount] of Object.entries(cost)) {
    const res = resKey as ResourceId;
    if ((resources[res] ?? 0) < (amount ?? 0)) {
      return false;
    }
  }
  return true;
}

/**
 * Vérifie si un bâtiment est débloqué selon l'ère et les technologies acquises.
 */
export function isBuildingUnlocked(state: GameState, buildingId: BuildingId): boolean {
  const def = BUILDINGS[buildingId];
  if (getEraIndex(state.era) < getEraIndex(def.era)) return false;
  if (def.unlockedByDefault) return true;
  if (def.requiredTech) return state.researchedTechs.includes(def.requiredTech);
  return true;
}

/**
 * Vérifie si un métier est débloqué.
 */
export function isJobUnlocked(state: GameState, jobId: JobId): boolean {
  const def = JOBS[jobId];
  if (getEraIndex(state.era) < getEraIndex(def.era)) return false;
  if (def.unlockedByDefault) return true;
  if (def.requiredTech) return state.researchedTechs.includes(def.requiredTech);
  return true;
}

/**
 * Vérifie si une technologie peut être recherchée (prérequis remplis).
 */
export function areTechPrerequisitesMet(state: GameState, techId: TechId): boolean {
  const def = TECHNOLOGIES[techId];
  return def.prerequisites.every((req) => state.researchedTechs.includes(req));
}

/**
 * Calcule la capacité maximale d'habitation.
 */
export function getMaxPopulation(state: GameState): number {
  let cap = BASE_HOUSING;
  for (const buildingId of BUILDING_ORDER) {
    const count = state.buildings[buildingId] ?? 0;
    if (count > 0) {
      cap += (BUILDINGS[buildingId].housingBonus ?? 0) * count;
    }
  }
  for (const techId of state.researchedTechs) {
    cap += TECHNOLOGIES[techId].effects.flatHousingBonus ?? 0;
  }
  return cap;
}

/**
 * Calcule les plafonds de stockage de chaque ressource (incluant colonies spatiales).
 */
export function getStorageCaps(state: GameState): Record<ResourceId, number> {
  const caps = {} as Record<ResourceId, number>;
  let globalStorageBonus = 0;

  for (const techId of state.researchedTechs) {
    globalStorageBonus += TECHNOLOGIES[techId].effects.globalStorageBonus ?? 0;
  }

  for (const resId of RESOURCE_ORDER) {
    let rawCap = RESOURCES[resId].baseCap;

    for (const buildingId of BUILDING_ORDER) {
      const count = state.buildings[buildingId] ?? 0;
      if (count > 0) {
        rawCap += (BUILDINGS[buildingId].storageBonus?.[resId] ?? 0) * count;
      }
    }

    for (const techId of state.researchedTechs) {
      rawCap += TECHNOLOGIES[techId].effects.flatStorageBonus?.[resId] ?? 0;
    }

    for (const bodyId of CELESTIAL_ORDER) {
      if (state.colonizedBodies[bodyId] === 'colonized') {
        rawCap += CELESTIAL_BODIES[bodyId].storageBonus?.[resId] ?? 0;
      }
    }

    caps[resId] = Math.floor(rawCap * (1 + globalStorageBonus));
  }

  return caps;
}

/**
 * Bonus permanent conféré par les Éclats d'Étoiles (Prestige).
 */
export function getPrestigeMultiplier(starShards: number): number {
  return 1 + Math.max(0, starShards) * SHARD_BONUS_PER_SHARD;
}

/**
 * Nombre d'Éclats d'Étoiles gagnés lors d'une Nouvelle Ère Cosmique.
 */
export function calculatePrestigeReward(state: GameState): number {
  if (state.prestige.dysonStages < DYSON_MAX_STAGES) return 0;
  const colonizedCount = CELESTIAL_ORDER.filter(
    (id) => state.colonizedBodies[id] === 'colonized'
  ).length;
  return 10 + Math.floor(colonizedCount / 2);
}

/**
 * Calcule les bonus spécifiques par métier accordés par les bâtiments (ex: Académie, Data Center).
 */
export function getJobMultipliers(state: GameState): Record<JobId, number> {
  const jobMults = {} as Record<JobId, number>;
  for (const jobId of JOB_ORDER) {
    jobMults[jobId] = 1;
  }

  for (const buildingId of BUILDING_ORDER) {
    const count = state.buildings[buildingId] ?? 0;
    if (count <= 0) continue;
    const bonus = BUILDINGS[buildingId].jobBonus;
    if (!bonus) continue;
    for (const [jKey, pct] of Object.entries(bonus)) {
      const jId = jKey as JobId;
      jobMults[jId] += (pct ?? 0) * count;
    }
  }

  return jobMults;
}

/**
 * Bonus passifs conférés par les factions alliées (relation >= 60).
 */
export function getDiplomacyBonuses(state: GameState): {
  globalBonus: number;
  resourceBonus: ResourceMap;
} {
  let globalBonus = 0;
  const resourceBonus: ResourceMap = {};
  const eraIdx = getEraIndex(state.era);

  for (const factionId of FACTION_ORDER) {
    const def = FACTIONS[factionId];
    if (eraIdx < getEraIndex(def.minEra)) continue;
    const fState = state.factions?.[factionId];
    if (!fState || fState.relation < 60) continue;

    globalBonus += def.allyGlobalBonus ?? 0;
    if (def.allyResourceBonus) {
      for (const [resKey, pct] of Object.entries(def.allyResourceBonus)) {
        const res = resKey as ResourceId;
        resourceBonus[res] = (resourceBonus[res] ?? 0) + (pct ?? 0);
      }
    }
  }

  return { globalBonus, resourceBonus };
}

/**
 * Bonus permanents conférés par les succès débloqués.
 */
export function getAchievementBonuses(state: GameState): {
  globalBonus: number;
  resourceBonus: ResourceMap;
} {
  let globalBonus = 0;
  const resourceBonus: ResourceMap = {};

  for (const achId of state.achievements ?? []) {
    const def = ACHIEVEMENTS[achId];
    if (!def) continue;
    globalBonus += def.globalBonus ?? 0;
    if (def.resourceBonus) {
      for (const [resKey, pct] of Object.entries(def.resourceBonus)) {
        const res = resKey as ResourceId;
        resourceBonus[res] = (resourceBonus[res] ?? 0) + (pct ?? 0);
      }
    }
  }

  return { globalBonus, resourceBonus };
}

/**
 * Calcule la puissance militaire / de défense utilisée lors des raids diplomatiques.
 */
export function getDefensePower(state: GameState): number {
  return Math.floor(
    state.population * 2 +
      (state.buildings.castle ?? 0) * 18 +
      (state.buildings.palace ?? 0) * 28 +
      (state.buildings.orbital_station ?? 0) * 45 +
      (state.buildings.space_shipyard ?? 0) * 75 +
      (state.buildings.stargate ?? 0) * 140
  );
}

const DIPLOMACY_RES_UNIT: Record<ResourceId, number> = {
  food: 42,
  wood: 36,
  stone: 32,
  metal: 20,
  gold: 22,
  coal: 18,
  energy: 26,
  oil: 15,
  uranium: 7,
  antimatter: 1.6,
  science: 24,
};

/**
 * Calcule les échanges, cadeaux et raids échelonnés selon l'ère pour une faction.
 */
export function getDiplomacyOffers(state: GameState, factionId: FactionId) {
  const def = FACTIONS[factionId];
  const fState = state.factions?.[factionId] ?? { relation: 0, cooldownUntil: 0 };
  const effectiveEraIdx = Math.max(getEraIndex(def.minEra), getEraIndex(state.era));
  const eraScale = Math.pow(1.52, effectiveEraIdx);

  const relationTradeBonus =
    fState.relation >= 60 ? 1.35 : fState.relation >= 0 ? 1.22 : 1.1;

  const giveAmount = Math.max(4, Math.round(DIPLOMACY_RES_UNIT[def.tradeGive] * eraScale));
  const receiveAmount = Math.max(
    3,
    Math.round(DIPLOMACY_RES_UNIT[def.tradeReceive] * eraScale * relationTradeBonus)
  );
  const giftAmount = Math.max(5, Math.round(DIPLOMACY_RES_UNIT[def.giftResource] * eraScale * 0.9));

  const recommendedDefense = Math.floor(10 * Math.pow(1.72, effectiveEraIdx));
  const playerDefense = getDefensePower(state);
  const raidSuccessChance = Math.min(
    95,
    Math.max(30, Math.round((playerDefense / Math.max(1, recommendedDefense)) * 72))
  );
  const raidLootAmount = Math.max(5, Math.round(receiveAmount * 1.55));

  return {
    giveAmount,
    receiveAmount,
    giftAmount,
    recommendedDefense,
    playerDefense,
    raidSuccessChance,
    raidLootAmount,
  };
}

/**
 * Calcule les multiplicateurs de production par ressource (techs + bâtiments globaux + diplomatie + succès + prestige + boost temporaire).
 */
export function getProductionMultipliers(state: GameState): Record<ResourceId, number> {
  const mults = {} as Record<ResourceId, number>;
  let globalBonus = 0;

  for (const techId of state.researchedTechs) {
    globalBonus += TECHNOLOGIES[techId].effects.globalProductionBonus ?? 0;
  }

  for (const buildingId of BUILDING_ORDER) {
    const count = state.buildings[buildingId] ?? 0;
    if (count > 0) {
      globalBonus += (BUILDINGS[buildingId].globalProductionBonus ?? 0) * count;
    }
  }

  const dipBonus = getDiplomacyBonuses(state);
  const achBonus = getAchievementBonuses(state);
  globalBonus += dipBonus.globalBonus + achBonus.globalBonus;

  const prestigeFactor = getPrestigeMultiplier(state.prestige.starShards);
  const tempFactor =
    state.tempBoost && state.tempBoost.remainingSec > 0 ? state.tempBoost.multiplier : 1;

  for (const resId of RESOURCE_ORDER) {
    let specificBonus =
      (dipBonus.resourceBonus[resId] ?? 0) + (achBonus.resourceBonus[resId] ?? 0);
    for (const techId of state.researchedTechs) {
      specificBonus += TECHNOLOGIES[techId].effects.resourceMultiplier?.[resId] ?? 0;
    }
    mults[resId] = (1 + specificBonus + globalBonus) * prestigeFactor * tempFactor;
  }

  return mults;
}

export interface RateBreakdown {
  gross: Record<ResourceId, number>;
  consumption: Record<ResourceId, number>;
  net: Record<ResourceId, number>;
  multipliers: Record<ResourceId, number>;
  jobMultipliers: Record<JobId, number>;
  shortages: Partial<Record<ResourceId, number>>;
}

function emptyResourceRecord(): Record<ResourceId, number> {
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

/**
 * Calcule la production brute, la consommation et le taux net par seconde.
 */
export function getProductionRates(state: GameState): RateBreakdown {
  const gross = emptyResourceRecord();
  const consumption = emptyResourceRecord();
  const multipliers = getProductionMultipliers(state);
  const jobMultipliers = getJobMultipliers(state);
  const shortages: Partial<Record<ResourceId, number>> = {};

  // 1. Production des métiers
  for (const jobId of JOB_ORDER) {
    const workers = state.jobs[jobId] ?? 0;
    if (workers <= 0) continue;
    const prod = JOBS[jobId].productionPerSec;
    const jMult = jobMultipliers[jobId] ?? 1;
    for (const [resKey, val] of Object.entries(prod)) {
      const res = resKey as ResourceId;
      gross[res] += (val ?? 0) * workers * jMult;
    }
  }

  // 2. Production des colonies spatiales
  for (const bodyId of CELESTIAL_ORDER) {
    if (state.colonizedBodies[bodyId] === 'colonized') {
      for (const [resKey, val] of Object.entries(CELESTIAL_BODIES[bodyId].passiveBonusPerSec)) {
        const res = resKey as ResourceId;
        gross[res] += val ?? 0;
      }
    }
  }

  // 3. Production de la Sphère de Dyson (par palier)
  if (state.prestige.dysonStages > 0) {
    gross.energy += state.prestige.dysonStages * 320;
    gross.science += state.prestige.dysonStages * 280;
  }

  // 4. Production des bâtiments sans consommation d'intrants
  for (const buildingId of BUILDING_ORDER) {
    const count = state.buildings[buildingId] ?? 0;
    if (count <= 0) continue;
    const def = BUILDINGS[buildingId];
    if (def.consumptionPerSec || !def.productionPerSec) continue;
    for (const [resKey, val] of Object.entries(def.productionPerSec)) {
      const res = resKey as ResourceId;
      gross[res] += (val ?? 0) * count;
    }
  }

  // 5. Bâtiments avec consommation d'intrants (traités en ordre : producteurs d'énergie d'abord)
  const consumers = BUILDING_ORDER.filter(
    (id) => (state.buildings[id] ?? 0) > 0 && Boolean(BUILDINGS[id].consumptionPerSec)
  ).sort((a, b) => {
    const aNeedsEnergy = Boolean(BUILDINGS[a].consumptionPerSec?.energy) ? 1 : 0;
    const bNeedsEnergy = Boolean(BUILDINGS[b].consumptionPerSec?.energy) ? 1 : 0;
    return aNeedsEnergy - bNeedsEnergy;
  });

  for (const buildingId of consumers) {
    const count = state.buildings[buildingId] ?? 0;
    const def = BUILDINGS[buildingId];
    if (!def.consumptionPerSec) continue;

    let efficiency = 1;
    for (const [resKey, reqPerBuilding] of Object.entries(def.consumptionPerSec)) {
      const res = resKey as ResourceId;
      const totalReq = (reqPerBuilding ?? 0) * count;
      if (totalReq <= 0) continue;
      const availableFlow = gross[res] * multipliers[res] - consumption[res];
      if ((state.resources[res] ?? 0) <= 0.05 && availableFlow < totalReq) {
        const ratio =
          availableFlow <= 0 ? 0.1 : Math.max(0.1, Math.min(1, availableFlow / totalReq));
        efficiency = Math.min(efficiency, ratio);
        shortages[res] = Math.min(shortages[res] ?? 1, ratio);
      }
    }

    for (const [resKey, reqPerBuilding] of Object.entries(def.consumptionPerSec)) {
      const res = resKey as ResourceId;
      consumption[res] += (reqPerBuilding ?? 0) * count * efficiency;
    }

    if (def.productionPerSec) {
      for (const [resKey, val] of Object.entries(def.productionPerSec)) {
        const res = resKey as ResourceId;
        gross[res] += (val ?? 0) * count * efficiency;
      }
    }
  }

  // 6. Application des multiplicateurs sur ressources débloquées
  for (const resId of RESOURCE_ORDER) {
    if (!state.unlockedResources[resId]) {
      gross[resId] = 0;
      consumption[resId] = 0;
    } else {
      gross[resId] = gross[resId] * multipliers[resId];
    }
  }

  // 7. Consommation de nourriture par habitant
  consumption.food += state.population * FOOD_CONSUMPTION_PER_CITIZEN;

  const net = emptyResourceRecord();
  for (const resId of RESOURCE_ORDER) {
    net[resId] = gross[resId] - consumption[resId];
  }

  return { gross, consumption, net, multipliers, jobMultipliers, shortages };
}

/**
 * Estime le temps d'amortissement (en secondes) du prochain exemplaire d'un bâtiment.
 */
export function getBuildingPaybackSeconds(
  state: GameState,
  buildingId: BuildingId,
  multipliers: Record<ResourceId, number>
): number | null {
  const def = BUILDINGS[buildingId];
  if (!def.productionPerSec) return null;
  const owned = state.buildings[buildingId] ?? 0;
  const cost = getBuildingCost(buildingId, owned, 1);

  let totalCostUnits = 0;
  for (const val of Object.values(cost)) {
    totalCostUnits += val ?? 0;
  }

  let totalOutputPerSec = 0;
  for (const [resKey, val] of Object.entries(def.productionPerSec)) {
    const res = resKey as ResourceId;
    totalOutputPerSec += (val ?? 0) * (multipliers[res] ?? 1);
  }
  if (totalOutputPerSec <= 0.001) return null;
  return Math.round(totalCostUnits / totalOutputPerSec);
}

/**
 * Nombre total d'habitants actuellement assignés à un métier.
 */
export function getAssignedPopulation(state: GameState): number {
  return JOB_ORDER.reduce((sum, id) => sum + (state.jobs[id] ?? 0), 0);
}

/**
 * Nombre d'habitants disponibles (inactifs).
 */
export function getIdlePopulation(state: GameState): number {
  return Math.max(0, state.population - getAssignedPopulation(state));
}

/**
 * Formate les nombres avec suffixes compacts (1.2K, 3.4M) ou notation scientifique (1.20e6).
 */
export function formatNumber(
  value: number,
  decimals = 0,
  mode: NumberFormatMode = 'compact'
): string {
  if (!Number.isFinite(value)) return '0';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (mode === 'scientific' && abs >= 1000) {
    return `${sign}${abs.toExponential(2).replace('+', '')}`;
  }

  if (abs >= 1e15) {
    return `${sign}${(abs / 1e15).toFixed(1)}Qa`;
  }
  if (abs >= 1e12) {
    return `${sign}${(abs / 1e12).toFixed(1)}T`;
  }
  if (abs >= 1e9) {
    return `${sign}${(abs / 1e9).toFixed(1)}B`;
  }
  if (abs >= 1e6) {
    return `${sign}${(abs / 1e6).toFixed(1)}M`;
  }
  if (abs >= 10000) {
    return `${sign}${(abs / 1e3).toFixed(1)}K`;
  }

  return value.toLocaleString('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Formate un taux par seconde de façon compacte (+1.2K/s, -2.5/s) ou scientifique.
 */
export function formatRate(rate: number, mode: NumberFormatMode = 'compact'): string {
  if (!Number.isFinite(rate)) return '+0.0/s';
  const abs = Math.abs(rate);
  const prefix = rate >= 0 ? '+' : '−';
  if (abs >= 1000) {
    return `${prefix}${formatNumber(abs, 1, mode)}/s`;
  }
  return `${prefix}${abs.toFixed(1)}/s`;
}

/**
 * Formate une durée en secondes vers un texte lisible ("2m 15s", "1h 12m").
 */
export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const remS = s % 60;
  if (m < 60) return remS > 0 ? `${m}m ${remS}s` : `${m}m`;
  const h = Math.floor(m / 60);
  const remM = m % 60;
  return remM > 0 ? `${h}h ${remM}m` : `${h}h`;
}
