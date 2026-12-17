/**
 * Types centraux du jeu "De la Pierre aux Étoiles" (Ères 1 à 10 + Diplomatie + Succès + QoL).
 */

export type EraId =
  | 'stone_age'
  | 'neolithic'
  | 'antiquity'
  | 'middle_ages'
  | 'renaissance'
  | 'industrial'
  | 'modern'
  | 'space'
  | 'interstellar'
  | 'galactic';

export type ResourceId =
  | 'food'
  | 'wood'
  | 'stone'
  | 'metal'
  | 'gold'
  | 'coal'
  | 'energy'
  | 'oil'
  | 'uranium'
  | 'antimatter'
  | 'science';

export type BuildingId =
  | 'campfire'
  | 'shelter'
  | 'drying_rack'
  | 'woodpile'
  | 'flint_workshop'
  | 'farm_plot'
  | 'granary'
  | 'mud_house'
  | 'quarry'
  | 'totem_sanctuary'
  | 'bronze_foundry'
  | 'aqueduct'
  | 'agora'
  | 'library'
  | 'insula'
  | 'windmill'
  | 'iron_forge'
  | 'market_hall'
  | 'castle'
  | 'guild_hall'
  | 'printing_press'
  | 'observatory'
  | 'merchant_port'
  | 'academy'
  | 'palace'
  | 'coal_mine'
  | 'steam_engine'
  | 'factory'
  | 'railway_station'
  | 'worker_district'
  | 'oil_well'
  | 'power_plant'
  | 'data_center'
  | 'auto_factory'
  | 'research_campus'
  | 'launch_pad'
  | 'satellite_network'
  | 'orbital_station'
  | 'lunar_colony'
  | 'fusion_reactor'
  | 'ai_core'
  | 'space_shipyard'
  | 'antimatter_extractor'
  | 'terraformer'
  | 'stargate'
  | 'galactic_hub';

export type JobId =
  | 'gatherer'
  | 'woodcutter'
  | 'stone_knapper'
  | 'farmer'
  | 'miner'
  | 'scholar'
  | 'metallurgist'
  | 'blacksmith'
  | 'merchant'
  | 'printer'
  | 'engineer'
  | 'technician'
  | 'computer_scientist'
  | 'astronaut'
  | 'ai_specialist';

export type TechId =
  | 'tamed_fire'
  | 'flint_knapping'
  | 'tribal_shelters'
  | 'cave_painting'
  | 'neolithic_revolution'
  | 'agriculture'
  | 'pottery_storage'
  | 'masonry'
  | 'megaliths'
  | 'bronze_age_dawn'
  | 'metallurgy'
  | 'cuneiform'
  | 'urban_planning'
  | 'city_state'
  | 'iron_age_feudalism'
  | 'water_wind_mills'
  | 'medieval_guilds'
  | 'castles_fortification'
  | 'compass_caravel'
  | 'printing_revolution'
  | 'heliocentrism'
  | 'oceanic_navigation'
  | 'humanist_academies'
  | 'steam_power_dawn'
  | 'coal_mining'
  | 'mechanized_factories'
  | 'railways'
  | 'industrial_triumph'
  | 'modern_electrification'
  | 'combustion_oil'
  | 'nuclear_energy'
  | 'computing'
  | 'orbital_rocketry'
  | 'satellite_comms'
  | 'orbital_habitats'
  | 'lunar_bases'
  | 'interstellar_fusion'
  | 'artificial_intelligence'
  | 'relativistic_drive'
  | 'antimatter_containment'
  | 'stellar_engineering'
  | 'planetary_terraforming'
  | 'wormhole_gates'
  | 'dyson_architecture';

export type CelestialBodyId =
  | 'moon'
  | 'mars'
  | 'asteroid_belt'
  | 'alpha_centauri'
  | 'sirius_b'
  | 'kepler_442'
  | 'trappist_1'
  | 'orion_nebula';

export type CelestialStatus = 'unexplored' | 'explored' | 'colonized';

export type FactionId =
  | 'red_rock_clan'
  | 'river_folk'
  | 'thalassa_league'
  | 'valombre_kingdom'
  | 'atlantic_federation'
  | 'orbital_consortium'
  | 'xylos_collective'
  | 'nebula_guardians';

export interface FactionDefinition {
  id: FactionId;
  name: string;
  eraLabel: string;
  minEra: EraId;
  description: string;
  /** Ressource demandée et reçue lors du commerce (échelonné par ère) */
  tradeGive: ResourceId;
  tradeReceive: ResourceId;
  /** Ressource appréciée en cadeau diplomatique */
  giftResource: ResourceId;
  /** Bonus passif lorsque la faction est alliée (relation >= 60) */
  allyBonusLabel: string;
  allyGlobalBonus?: number;
  allyResourceBonus?: ResourceMap;
}

export interface FactionState {
  relation: number; // -100 à +100
  cooldownUntil: number; // timestamp ms
}

export type AchievementId =
  | 'first_fire'
  | 'manual_artisan'
  | 'builder_25'
  | 'neolithic_leap'
  | 'bronze_lord'
  | 'trade_master'
  | 'grand_diplomat'
  | 'scholar_20'
  | 'industrial_baron'
  | 'first_moon_step'
  | 'star_wanderer'
  | 'dyson_architect'
  | 'cosmic_rebirth'
  | 'chronicler_10';

export interface AchievementDefinition {
  id: AchievementId;
  name: string;
  description: string;
  bonusLabel: string;
  globalBonus?: number;
  resourceBonus?: ResourceMap;
}

export interface HistoryPoint {
  t: number; // totalPlayTimeSec
  pop: number;
  scienceRate: number;
}

export interface CelestialBodyDefinition {
  id: CelestialBodyId;
  name: string;
  sector: 'Système Solaire' | 'Voie Lactée Proche' | 'Bras Galactique';
  minEra: EraId;
  distanceLabel: string;
  description: string;
  mapX: number;
  mapY: number;
  exploreCost: ResourceMap;
  colonizeCost: ResourceMap;
  passiveBonusPerSec: ResourceMap;
  storageBonus?: ResourceMap;
}

export type ResourceMap = Partial<Record<ResourceId, number>>;

export interface EraDefinition {
  id: EraId;
  order: number;
  name: string;
  subtitle: string;
  periodLabel: string;
  narrativeIntro: string;
  unlockHighlights: string[];
  imagePath: string;
  fallbackGradient: string;
}

export interface ResourceDefinition {
  id: ResourceId;
  name: string;
  eraNames?: Partial<Record<EraId, string>>;
  unitLabel: string;
  baseCap: number;
  unlockedAtStart: boolean;
  accentColor: string;
  description: string;
}

export interface BuildingDefinition {
  id: BuildingId;
  era: EraId;
  name: string;
  description: string;
  baseCost: ResourceMap;
  costMultiplier?: number;
  productionPerSec?: ResourceMap;
  consumptionPerSec?: ResourceMap;
  storageBonus?: ResourceMap;
  housingBonus?: number;
  globalProductionBonus?: number;
  jobBonus?: Partial<Record<JobId, number>>;
  specialEffectLabel?: string;
  unlockedByDefault?: boolean;
  requiredTech?: TechId;
}

export interface JobDefinition {
  id: JobId;
  era: EraId;
  name: string;
  description: string;
  productionPerSec: ResourceMap;
  unlockedByDefault?: boolean;
  requiredTech?: TechId;
}

export interface TechEffect {
  unlockResource?: ResourceId;
  unlockResources?: ResourceId[];
  advanceToEra?: EraId;
  resourceMultiplier?: ResourceMap;
  globalProductionBonus?: number;
  globalStorageBonus?: number;
  flatHousingBonus?: number;
  flatStorageBonus?: ResourceMap;
  unlocksDyson?: boolean;
}

export interface TechnologyDefinition {
  id: TechId;
  era: EraId;
  name: string;
  description: string;
  cost: ResourceMap;
  prerequisites: TechId[];
  effects: TechEffect;
  effectSummary: string;
  isEraTransition?: boolean;
}

export interface EventChoiceOutcome {
  logText: string;
  resourceDelta?: ResourceMap;
  populationDelta?: number;
  tempProdBoost?: { multiplier: number; durationSec: number };
}

export interface EventChoice {
  id: string;
  label: string;
  hint: string;
  outcome: EventChoiceOutcome;
}

export interface RandomEventDefinition {
  id: string;
  title: string;
  category: 'famine' | 'decouverte' | 'raid' | 'recolte' | 'insolite';
  minEra: EraId;
  description: string;
  choices: EventChoice[];
}

export interface LogEntry {
  id: string;
  timestamp: number;
  era: EraId;
  category: 'info' | 'tech' | 'era' | 'event' | 'warning' | 'prestige' | 'diplomacy' | 'achievement';
  text: string;
}

export interface ActiveEventInstance {
  definitionId: string;
  triggeredAt: number;
}

export interface OfflineSummary {
  elapsedSeconds: number;
  gained: ResourceMap;
  populationGained: number;
}

export interface PrestigeState {
  starShards: number;
  resets: number;
  dysonStages: number;
  victoryModalPending: boolean;
}

export type BuyAmountMode = 1 | 10 | 'max';
export type NumberFormatMode = 'compact' | 'scientific';

export interface GameState {
  version: number;
  era: EraId;
  pendingEraTransition: EraId | null;
  resources: Record<ResourceId, number>;
  unlockedResources: Record<ResourceId, boolean>;
  buildings: Record<BuildingId, number>;
  population: number;
  populationProgress: number;
  starvationTimer: number;
  jobs: Record<JobId, number>;
  researchedTechs: TechId[];
  colonizedBodies: Record<CelestialBodyId, CelestialStatus>;
  factions: Record<FactionId, FactionState>;
  achievements: AchievementId[];
  history: HistoryPoint[];
  historySampleTimer: number;
  prestige: PrestigeState;
  tempBoost: { multiplier: number; remainingSec: number } | null;
  activeEvent: ActiveEventInstance | null;
  nextEventCountdownSec: number;
  logs: LogEntry[];
  stats: {
    totalPlayTimeSec: number;
    manualGathers: number;
    buildingsBuilt: number;
    eventsResolved: number;
    tradesCompleted: number;
    raidsConducted: number;
    eraReachedAt: Partial<Record<EraId, number>>;
    totalProduced: Record<ResourceId, number>;
    peakRates: Record<ResourceId, number>;
  };
  settings: {
    muted: boolean;
    volume: number; // 0 à 1
    reducedMotion: boolean;
    numberFormat: NumberFormatMode;
    buyAmount: BuyAmountMode;
  };
  lastSavedAt: number;
}

export type GameTab =
  | 'village'
  | 'technologies'
  | 'population'
  | 'diplomacy'
  | 'map'
  | 'events'
  | 'stats'
  | 'options';
