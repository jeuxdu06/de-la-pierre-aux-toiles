import eraAntiquityImg from '../assets/images/era_antiquity_1797483655361.jpg';
import eraGalacticImg from '../assets/images/era_galactic_1797484279409.jpg';
import eraIndustrialImg from '../assets/images/era_industrial_1797484024638.jpg';
import eraInterstellarImg from '../assets/images/era_interstellar_1797484279317.jpg';
import eraMiddleAgesImg from '../assets/images/era_middle_ages_1797484023792.jpg';
import eraModernImg from '../assets/images/era_modern_1797484278650.jpg';
import eraNeolithicImg from '../assets/images/era_neolithic_1797483654860.jpg';
import eraRenaissanceImg from '../assets/images/era_renaissance_1797484023802.jpg';
import eraSpaceImg from '../assets/images/era_space_1797484278955.jpg';
import eraStoneAgeImg from '../assets/images/era_stone_age_1797483655573.jpg';
import { EraDefinition, EraId } from './types';

export const ERAS: Record<EraId, EraDefinition> = {
  stone_age: {
    id: 'stone_age',
    order: 1,
    name: 'Âge de pierre',
    subtitle: 'Cueillette, chasse & maîtrise du feu',
    periodLabel: 'Ère 1 · Paléolithique',
    narrativeIntro:
      'Sous un ciel vaste et indifférent, une poignée d’humains se serre autour des premières braises. Vous n’avez ni murs, ni lois, seulement des silex tranchants, des baies sauvages et une curiosité tenace.',
    unlockHighlights: [
      'Cueillette, chasse et coupe du bois',
      'Foyer sacré, huttes en peaux et atelier de silex',
      'Premières étincelles de savoir tribal',
    ],
    imagePath: eraStoneAgeImg,
    fallbackGradient: 'linear-gradient(135deg, #1b1e23 0%, #3a231b 100%)',
  },
  neolithic: {
    id: 'neolithic',
    order: 2,
    name: 'Néolithique',
    subtitle: 'Agriculture, élevage & premiers villages',
    periodLabel: 'Ère 2 · Âge de la pierre polie',
    narrativeIntro:
      'Vos éclaireurs ont compris le secret des graines : pourquoi courir après le gibier quand les champs obéissent aux saisons ? Les tentes cèdent la place au torchis, aux greniers pleins et aux premiers villages sédentaires.',
    unlockHighlights: [
      'Champs cultivés et métier de Fermier',
      'Greniers sur pilotis et carrières de pierre',
      'Sanctuaires mégalithiques et essor démographique',
    ],
    imagePath: eraNeolithicImg,
    fallbackGradient: 'linear-gradient(135deg, #1c1f1b 0%, #443118 100%)',
  },
  antiquity: {
    id: 'antiquity',
    order: 3,
    name: 'Antiquité',
    subtitle: 'Bronze, écriture & cités-États',
    periodLabel: 'Ère 3 · Âge du Bronze',
    narrativeIntro:
      'Dans le rugissement des fours, le cuivre et l’étain fusionnent en bronze éclatant. Les tablettes d’argile fixent la mémoire des rois, les aqueducs domptent les rivières et votre modeste campement devient une véritable cité-État.',
    unlockHighlights: [
      'Nouvelle ressource : Bronze (Métal)',
      'Fonderies, aqueducs, bibliothèques et Agora',
      'Fondeurs de bronze et rayonnement des Cités-États',
    ],
    imagePath: eraAntiquityImg,
    fallbackGradient: 'linear-gradient(135deg, #1d1b17 0%, #4f3b16 100%)',
  },
  middle_ages: {
    id: 'middle_ages',
    order: 4,
    name: 'Moyen Âge',
    subtitle: 'Fer, châteaux, commerce & moulins',
    periodLabel: 'Ère 4 · Âge Féodal',
    narrativeIntro:
      'Le bronze laisse place au fer trempé. Sur les collines s’élèvent donjons et moulins à vent, tandis que les foires marchandes battent monnaie et relient les provinces sous les bannières royales.',
    unlockHighlights: [
      'Nouvelle ressource : Or / Monnaie',
      'Moulins, forges médiévales, marchés, guildes et châteaux forts',
      'Nouveaux métiers : Forgeron et Marchand',
    ],
    imagePath: eraMiddleAgesImg,
    fallbackGradient: 'linear-gradient(135deg, #191e28 0%, #26395c 100%)',
  },
  renaissance: {
    id: 'renaissance',
    order: 5,
    name: 'Renaissance',
    subtitle: 'Imprimerie, boussole, astronomie & navigation',
    periodLabel: 'Ère 5 · Humanisme & Grands Voyages',
    narrativeIntro:
      'Les caractères de plomb multiplient les livres plus vite que cent copistes. Guidées par la boussole, vos caravelles franchissent l’horizon pendant que les observatoires réinventent la place de l’homme dans le cosmos.',
    unlockHighlights: [
      'Imprimeries, observatoires, ports marchands et académies',
      'Bonus d’académie sur les savants et imprimeurs',
      'Nouveau métier : Imprimeur',
    ],
    imagePath: eraRenaissanceImg,
    fallbackGradient: 'linear-gradient(135deg, #22181c 0%, #59222d 100%)',
  },
  industrial: {
    id: 'industrial',
    order: 6,
    name: 'Révolution industrielle',
    subtitle: 'Charbon, vapeur, usines & chemin de fer',
    periodLabel: 'Ère 6 · Âge de la Vapeur',
    narrativeIntro:
      'La houille embrase des chaudières colossales et le sifflet des locomotives déchire la brume du matin. La force musculaire cède à la mécanique : vos usines et vos voies ferrées propulsent la civilisation vers l’ère moderne.',
    unlockHighlights: [
      'Nouvelles ressources : Charbon & Énergie',
      'Mines de charbon, centrales à vapeur, usines et gares ferroviaires',
      'Nouveau métier : Ingénieur',
    ],
    imagePath: eraIndustrialImg,
    fallbackGradient: 'linear-gradient(135deg, #1a1d21 0%, #593118 100%)',
  },
  modern: {
    id: 'modern',
    order: 7,
    name: 'Ère moderne',
    subtitle: 'Électricité, pétrole, informatique & mondialisation',
    periodLabel: 'Ère 7 · Siècle de l’Atome & du Silicium',
    narrativeIntro:
      'Des réseaux électriques illuminent les métropoles jusqu’aux nuits sans lune. L’or noir fait tourner le monde tandis que les premiers ordinateurs calculent en quelques secondes ce qui prenait autrefois une vie entière.',
    unlockHighlights: [
      'Nouvelles ressources : Pétrole & Uranium (via Énergie nucléaire)',
      'Puits de pétrole, centrales électriques, Data Centers et usines automatisées',
      'Nouveaux métiers : Technicien et Informaticien',
    ],
    imagePath: eraModernImg,
    fallbackGradient: 'linear-gradient(135deg, #0d131f 0%, #15364d 100%)',
  },
  space: {
    id: 'space',
    order: 8,
    name: 'Ère spatiale',
    subtitle: 'Fusées, satellites, station orbitale & colonie lunaire',
    periodLabel: 'Ère 8 · Conquête Orbitale',
    narrativeIntro:
      'Dans un grondement assourdissant qui fait trembler les océans, vos fusées percent enfin l’atmosphère. La Terre n’est plus qu’un berceau bleu : votre espèce pose le pied sur la Lune et vise déjà les astres voisins.',
    unlockHighlights: [
      'Déblocage de l’onglet Carte (Exploration & Colonisation spatiale)',
      'Bases de lancement, réseaux satellites, stations orbitales et colonies lunaires',
      'Nouveau métier : Astronaute',
    ],
    imagePath: eraSpaceImg,
    fallbackGradient: 'linear-gradient(135deg, #080a0f 0%, #162b4d 100%)',
  },
  interstellar: {
    id: 'interstellar',
    order: 9,
    name: 'Ère interstellaire',
    subtitle: 'Fusion nucléaire, IA, propulsion relativiste & arches spatiales',
    periodLabel: 'Ère 9 · Voile sur la Galaxie',
    narrativeIntro:
      'Maîtrisant la fusion des étoiles et des intelligences artificielles colossales, vos arches relativistes fendent le vide entre les systèmes solaires. Les distances en années-lumière ne sont plus que des formalités logistiques.',
    unlockHighlights: [
      'Nouvelle ressource : Antimatière',
      'Réacteurs à fusion, IA de gestion, chantiers spatiaux et extracteurs d’antimatière',
      'Nouveau métier : Spécialiste IA',
    ],
    imagePath: eraInterstellarImg,
    fallbackGradient: 'linear-gradient(135deg, #100b1a 0%, #3d1859 100%)',
  },
  galactic: {
    id: 'galactic',
    order: 10,
    name: 'Empire galactique',
    subtitle: 'Terraformation, systèmes stellaires & Sphère de Dyson',
    periodLabel: 'Ère 10 · Civilisation de Type II',
    narrativeIntro:
      'Des mondes stériles verdissent sous vos terraformeurs et des portails ouvrent les bras de la Voie Lactée. Il ne reste plus qu’un chef-d’œuvre à accomplir : enclore votre étoile mère dans une Sphère de Dyson immortelle.',
    unlockHighlights: [
      'Terraformeurs planétaires, Portails stellaires et Citadelles',
      'Mégastructure finale : Sphère de Dyson (10 paliers jusqu’à 100 %)',
      'Victoire cosmique & déblocage du Prestige (Éclats d’Étoiles)',
    ],
    imagePath: eraGalacticImg,
    fallbackGradient: 'linear-gradient(135deg, #09080c 0%, #4d350b 100%)',
  },
};

export const ERA_ORDER: EraId[] = [
  'stone_age',
  'neolithic',
  'antiquity',
  'middle_ages',
  'renaissance',
  'industrial',
  'modern',
  'space',
  'interstellar',
  'galactic',
];

export function getEraIndex(era: EraId): number {
  return ERA_ORDER.indexOf(era);
}
