import { AchievementDefinition, AchievementId, GameState } from './types';
import { getEraIndex } from './eras';
import { DYSON_MAX_STAGES } from '../engine/formulas';
import { CELESTIAL_ORDER } from './spaceMap';
import { FACTION_ORDER } from './diplomacy';

export const ACHIEVEMENTS: Record<AchievementId, AchievementDefinition> = {
  first_fire: {
    id: 'first_fire',
    name: 'Premier feu',
    description: 'Construire votre tout premier Foyer sacré.',
    bonusLabel: '+4 % Nourriture',
    resourceBonus: { food: 0.04 },
  },
  manual_artisan: {
    id: 'manual_artisan',
    name: 'Mains agiles',
    description: 'Effectuer 50 récoltes manuelles.',
    bonusLabel: '+4 % production globale',
    globalBonus: 0.04,
  },
  builder_25: {
    id: 'builder_25',
    name: 'Maître d’œuvre',
    description: 'Construire au moins 25 bâtiments.',
    bonusLabel: '+5 % Bois & Pierre',
    resourceBonus: { wood: 0.05, stone: 0.05 },
  },
  neolithic_leap: {
    id: 'neolithic_leap',
    name: 'Sédentarisation',
    description: 'Atteindre le Néolithique.',
    bonusLabel: '+5 % Nourriture & Science',
    resourceBonus: { food: 0.05, science: 0.05 },
  },
  bronze_lord: {
    id: 'bronze_lord',
    name: 'Seigneur du Bronze',
    description: 'Atteindre l’Antiquité.',
    bonusLabel: '+6 % Métal',
    resourceBonus: { metal: 0.06 },
  },
  trade_master: {
    id: 'trade_master',
    name: 'Maître du commerce',
    description: 'Réaliser 5 échanges diplomatiques.',
    bonusLabel: '+8 % Or / Crédits',
    resourceBonus: { gold: 0.08 },
  },
  grand_diplomat: {
    id: 'grand_diplomat',
    name: 'Grand Diplomate',
    description: 'Atteindre le statut Allié (≥ 60) avec au moins 2 factions.',
    bonusLabel: '+6 % production globale',
    globalBonus: 0.06,
  },
  chronicler_10: {
    id: 'chronicler_10',
    name: 'Chroniqueur avisé',
    description: 'Résoudre 10 événements aléatoires.',
    bonusLabel: '+4 % production globale',
    globalBonus: 0.04,
  },
  scholar_20: {
    id: 'scholar_20',
    name: 'Esprit des Lumières',
    description: 'Rechercher 20 technologies.',
    bonusLabel: '+8 % Science',
    resourceBonus: { science: 0.08 },
  },
  industrial_baron: {
    id: 'industrial_baron',
    name: 'Baron de la Vapeur',
    description: 'Atteindre la Révolution industrielle.',
    bonusLabel: '+8 % Charbon & Énergie',
    resourceBonus: { coal: 0.08, energy: 0.08 },
  },
  first_moon_step: {
    id: 'first_moon_step',
    name: 'Premier pas sur la Lune',
    description: 'Coloniser la Lune dans l’onglet Carte.',
    bonusLabel: '+8 % Science & Uranium',
    resourceBonus: { science: 0.08, uranium: 0.08 },
  },
  star_wanderer: {
    id: 'star_wanderer',
    name: 'Voyageur stellaire',
    description: 'Coloniser au moins 4 mondes spatiaux.',
    bonusLabel: '+8 % production globale',
    globalBonus: 0.08,
  },
  dyson_architect: {
    id: 'dyson_architect',
    name: 'Architecte de Dyson',
    description: 'Compléter la Sphère de Dyson à 100 %.',
    bonusLabel: '+15 % production globale',
    globalBonus: 0.15,
  },
  cosmic_rebirth: {
    id: 'cosmic_rebirth',
    name: 'Renaissance cosmique',
    description: 'Lancer votre première Nouvelle Ère Cosmique (Prestige).',
    bonusLabel: '+12 % Science & production globale',
    globalBonus: 0.12,
    resourceBonus: { science: 0.12 },
  },
};

export const ACHIEVEMENT_ORDER: AchievementId[] = [
  'first_fire',
  'manual_artisan',
  'builder_25',
  'neolithic_leap',
  'bronze_lord',
  'trade_master',
  'grand_diplomat',
  'chronicler_10',
  'scholar_20',
  'industrial_baron',
  'first_moon_step',
  'star_wanderer',
  'dyson_architect',
  'cosmic_rebirth',
];

export function checkAchievementCondition(state: GameState, id: AchievementId): boolean {
  const eraIdx = getEraIndex(state.era);
  switch (id) {
    case 'first_fire':
      return (state.buildings.campfire ?? 0) >= 1;
    case 'manual_artisan':
      return state.stats.manualGathers >= 50;
    case 'builder_25':
      return state.stats.buildingsBuilt >= 25;
    case 'neolithic_leap':
      return eraIdx >= getEraIndex('neolithic');
    case 'bronze_lord':
      return eraIdx >= getEraIndex('antiquity');
    case 'trade_master':
      return state.stats.tradesCompleted >= 5;
    case 'grand_diplomat':
      return (
        FACTION_ORDER.filter((fId) => (state.factions[fId]?.relation ?? 0) >= 60).length >= 2
      );
    case 'chronicler_10':
      return state.stats.eventsResolved >= 10;
    case 'scholar_20':
      return state.researchedTechs.length >= 20;
    case 'industrial_baron':
      return eraIdx >= getEraIndex('industrial');
    case 'first_moon_step':
      return state.colonizedBodies.moon === 'colonized';
    case 'star_wanderer':
      return (
        CELESTIAL_ORDER.filter((cId) => state.colonizedBodies[cId] === 'colonized').length >= 4
      );
    case 'dyson_architect':
      return state.prestige.dysonStages >= DYSON_MAX_STAGES;
    case 'cosmic_rebirth':
      return state.prestige.resets >= 1;
  }
}
