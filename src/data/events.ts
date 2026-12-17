import { RandomEventDefinition } from './types';

export const RANDOM_EVENTS: RandomEventDefinition[] = [
  // === ÈRES 1 À 3 ===
  {
    id: 'wild_berry_boom',
    title: 'Récolte miraculeuse',
    category: 'recolte',
    minEra: 'stone_age',
    description:
      'Vos cueilleurs reviennent les bras chargés d’une variété inconnue de baies géantes. Tout le monde prétend en avoir eu l’idée en premier.',
    choices: [
      {
        id: 'feast',
        label: 'Organiser un grand festin',
        hint: '+25 Nourriture et +20% production pendant 30s',
        outcome: {
          logText: 'Le festin met toute la tribu d’humeur conquérante (et un peu somnolente après le dessert).',
          resourceDelta: { food: 25 },
          tempProdBoost: { multiplier: 1.2, durationSec: 30 },
        },
      },
      {
        id: 'study_seeds',
        label: 'Analyser les graines et les baies',
        hint: '+18 Science, +12 Nourriture',
        outcome: {
          logText: 'Un vieux sage note qu’il faut éviter de manger les baies violettes qui brillent la nuit.',
          resourceDelta: { science: 18, food: 12 },
        },
      },
    ],
  },
  {
    id: 'winter_famine',
    title: 'Vague de froid précoce',
    category: 'famine',
    minEra: 'stone_age',
    description:
      'Un vent glacial gèle les rivières. Les réserves fondent plus vite que la graisse autour du foyer.',
    choices: [
      {
        id: 'ration',
        label: 'Rationner strictement et brûler du bois',
        hint: '-22 Bois, -15 Nourriture',
        outcome: {
          logText: 'On se serre la ceinture autour de grands feux. Personne ne meurt, même si la soupe a goût d’eau chaude.',
          resourceDelta: { wood: -22, food: -15 },
        },
      },
      {
        id: 'bold_hunt',
        label: 'Envoyer une expédition de chasse risquée',
        hint: '+30 Nourriture mais -10 Pierre (lances brisées)',
        outcome: {
          logText: 'L’expédition revient héroïque avec un élan géant, au prix de presque toutes nos pointes de silex.',
          resourceDelta: { food: 30, stone: -10 },
        },
      },
    ],
  },
  {
    id: 'crystal_cave',
    title: 'La grotte qui scintille',
    category: 'decouverte',
    minEra: 'stone_age',
    description:
      'Un enfant poursuivant un blaireau découvre une cavité tapissée de pierres translucides et d’anciens ossements.',
    choices: [
      {
        id: 'extract_stone',
        label: 'Extraire les roches utilisables',
        hint: '+35 Pierre, +10 Science',
        outcome: {
          logText: 'Les tailleurs se régalent de ces éclats parfaits. Le blaireau, lui, réclame un loyer.',
          resourceDelta: { stone: 35, science: 10 },
        },
      },
      {
        id: 'meditate',
        label: 'En faire un lieu d’observation',
        hint: '+28 Science',
        outcome: {
          logText: 'L’écho fascinant de la grotte inspire les premiers chants rituels et calculs lunaires.',
          resourceDelta: { science: 28 },
        },
      },
    ],
  },
  {
    id: 'rival_raid',
    title: 'Raid des "Voisins d’en face"',
    category: 'raid',
    minEra: 'stone_age',
    description:
      'Une bande bruyante armée de gourdins réclame votre meilleur bois de chauffage, affirmant qu’il vient de leur forêt.',
    choices: [
      {
        id: 'bribe',
        label: 'Négocier un tribut pacifique',
        hint: '-25 Nourriture, -15 Bois, paix immédiate',
        outcome: {
          logText: 'Ils repartent avec des paniers pleins en promettant de revenir l’an prochain. Quelle courtoisie.',
          resourceDelta: { food: -25, wood: -15 },
        },
      },
      {
        id: 'defend',
        label: 'Former un mur de boucliers et repousser l’assaut',
        hint: '-15 Bois, mais +20 Pierre et +15 Science (tactique)',
        outcome: {
          logText: 'Vos défenseurs tiennent bon ! Les pillards abandonnent leurs haches de pierre dans leur fuite.',
          resourceDelta: { wood: -15, stone: 20, science: 15 },
        },
      },
    ],
  },
  {
    id: 'lost_mammoth',
    title: 'Le mammouth distrait',
    category: 'insolite',
    minEra: 'stone_age',
    description:
      'Un énorme mammouth solitaire s’est coincé dans la boue non loin du campement, l’air profondément vexé.',
    choices: [
      {
        id: 'harvest_beast',
        label: 'Saisir l’aubaine alimentaire',
        hint: '+55 Nourriture',
        outcome: {
          logText: 'Les séchoirs débordent ! Pendant trois semaines, tout le village mange des côtelettes XXL.',
          resourceDelta: { food: 55 },
        },
      },
      {
        id: 'free_beast',
        label: 'Le dégager avec des rondins (expérience de levier)',
        hint: '-18 Bois, +35 Science',
        outcome: {
          logText: 'Le mammouth s’en va sans dire merci, mais vos bûcherons viennent d’inventer le principe du levier.',
          resourceDelta: { wood: -18, science: 35 },
        },
      },
    ],
  },
  {
    id: 'wandering_caravan',
    title: 'Caravane de marchands nomades',
    category: 'decouverte',
    minEra: 'neolithic',
    description:
      'Des voyageurs menant des ânes chargés troquent outils rares et récits lointains contre vos surplus agricoles.',
    choices: [
      {
        id: 'trade_food_for_stone',
        label: 'Échanger 60 Nourriture contre 75 Pierre',
        hint: '-60 Nourriture · +75 Pierre',
        outcome: {
          logText: 'Les marchands repartent rassasiés et vous laissent de superbes blocs prêts à tailler.',
          resourceDelta: { food: -60, stone: 75 },
        },
      },
      {
        id: 'trade_wood_for_science',
        label: 'Payer 50 Bois pour leurs parchemins et récits',
        hint: '-50 Bois · +55 Science',
        outcome: {
          logText: 'Leurs techniques d’irrigation venues d’ailleurs font gagner des années à vos savants.',
          resourceDelta: { wood: -50, science: 55 },
        },
      },
      {
        id: 'decline',
        label: 'Leur offrir simplement l’hospitalité',
        hint: '+15 Science',
        outcome: {
          logText: 'Le soir autour du feu, ils partagent gratuitement quelques astuces de poterie.',
          resourceDelta: { science: 15 },
        },
      },
    ],
  },
  {
    id: 'boundary_dispute',
    title: 'Querelle de bornage',
    category: 'insolite',
    minEra: 'neolithic',
    description:
      'Deux fermiers se disputent une rangée de navets depuis trois jours. La productivité du village menace de s’effondrer.',
    choices: [
      {
        id: 'codify_rules',
        label: 'Tracer des bornes en pierre officielles',
        hint: '-30 Pierre · +25% production pendant 45s',
        outcome: {
          logText: 'L’arbitrage net apaise tout le monde. Les deux fermiers se défient désormais à qui produira le plus.',
          resourceDelta: { stone: -30 },
          tempProdBoost: { multiplier: 1.25, durationSec: 45 },
        },
      },
      {
        id: 'confiscate_turnips',
        label: 'Confisquer les navets litigieux pour le grenier',
        hint: '+40 Nourriture',
        outcome: {
          logText: 'Personne n’a gagné, mais la cantine commune se régale d’un gratin mémorable.',
          resourceDelta: { food: 40 },
        },
      },
    ],
  },
  {
    id: 'solar_eclipse',
    title: 'Éclipse sur l’Agora',
    category: 'decouverte',
    minEra: 'antiquity',
    description:
      'En plein midi, la lune dévore le soleil. La foule hésite entre prier les dieux ou applaudir les astronomes.',
    choices: [
      {
        id: 'celebrate_science',
        label: 'Expliquer le phénomène devant la cité',
        hint: '+95 Science · +25% production pendant 60s',
        outcome: {
          logText: 'Vos scribes avaient prédit l’instant exact ! La confiance dans la raison explose.',
          resourceDelta: { science: 95 },
          tempProdBoost: { multiplier: 1.25, durationSec: 60 },
        },
      },
      {
        id: 'bronze_offering',
        label: 'Couler une statue commémorative en bronze',
        hint: '-30 Métal · +120 Pierre · +45 Science',
        outcome: {
          logText: 'Le monument rayonne sur la place centrale et attire des artisans de toute la région.',
          resourceDelta: { metal: -30, stone: 120, science: 45 },
        },
      },
    ],
  },

  // === ÈRES 4 À 6 ===
  {
    id: 'castle_siege',
    title: 'Siège du baron jaloux',
    category: 'raid',
    minEra: 'middle_ages',
    description:
      'Un seigneur voisin déploie deux trébuchets devant vos remparts, vexé que votre fromage ait remporté le prix de la foire.',
    choices: [
      {
        id: 'hold_walls',
        label: 'Défendre les remparts à l’huile bouillante et au fer',
        hint: '-120 Bois, -45 Métal · +180 Or (rançon) & +90 Science',
        outcome: {
          logText: 'Le baron lève le siège en catastrophe après qu’un boulet ricoche sur son propre chariot de banquet.',
          resourceDelta: { wood: -120, metal: -45, gold: 180, science: 90 },
        },
      },
      {
        id: 'pay_cheese_ransom',
        label: 'Offrir une caisse de pièces d’or et du grain',
        hint: '-110 Or, -150 Nourriture',
        outcome: {
          logText: 'Le baron repart satisfait avec votre or, tout en jurant qu’il reviendra l’an prochain pour le dessert.',
          resourceDelta: { gold: -110, food: -150 },
        },
      },
    ],
  },
  {
    id: 'medieval_plague',
    title: 'Fièvre des foires',
    category: 'famine',
    minEra: 'middle_ages',
    description:
      'Une étrange toux venue des navires marchands cloue au lit la moitié de la guilde des charpentiers.',
    choices: [
      {
        id: 'quarantine_fund',
        label: 'Financer herboristes et quarantaine stricte',
        hint: '-140 Or, -120 Nourriture · +140 Science médicale',
        outcome: {
          logText: 'Les herboristes isolent les foyers à temps et consignent des remèdes précieux (à base d’ail très dissuasif).',
          resourceDelta: { gold: -140, food: -120, science: 140 },
        },
      },
      {
        id: 'wait_out',
        label: 'Ralentir les chantiers en attendant l’accalmie',
        hint: '-220 Bois · -150 Or',
        outcome: {
          logText: 'L’activité reprend après quelques semaines moroses. Au moins, personne n’a touché aux fromages de réserve.',
          resourceDelta: { wood: -220, gold: -150 },
        },
      },
    ],
  },
  {
    id: 'river_gold_rush',
    title: 'Fièvre de l’or fluvial',
    category: 'recolte',
    minEra: 'middle_ages',
    description:
      'Un meunier découvre des pépites d’or coincées dans la roue de son moulin. Tout le bourg se jette dans la rivière avec des passoires.',
    choices: [
      {
        id: 'tax_prospectors',
        label: 'Organiser l’orpaillage et prélever la dîme',
        hint: '+240 Or · +25% production pendant 45s',
        outcome: {
          logText: 'Le trésor royal se remplit joyeusement, même si plus personne ne veut pétrir le pain avant mardi.',
          resourceDelta: { gold: 240 },
          tempProdBoost: { multiplier: 1.25, durationSec: 45 },
        },
      },
      {
        id: 'forge_tools',
        label: 'Vendre des tamis métalliques aux chercheurs',
        hint: '-50 Métal · +320 Or',
        outcome: {
          logText: 'La ruée profite surtout aux marchands de pelles et de passoires. Un classique intemporel.',
          resourceDelta: { metal: -50, gold: 320 },
        },
      },
    ],
  },
  {
    id: 'astronomical_debate',
    title: 'Controverse astronomique',
    category: 'decouverte',
    minEra: 'renaissance',
    description:
      'Votre premier astronome publie un pamphlet affirmant que la Terre tourne autour du Soleil. Certains notables s’étouffent dans leur velours.',
    choices: [
      {
        id: 'back_scientist',
        label: 'Protéger et financer le savant à l’Académie',
        hint: '-260 Or · +380 Science · +30% production pendant 60s',
        outcome: {
          logText: 'Les presses impriment mille exemplaires en une nuit. La révolution scientifique est en marche !',
          resourceDelta: { gold: -260, science: 380 },
          tempProdBoost: { multiplier: 1.3, durationSec: 60 },
        },
      },
      {
        id: 'publish_anonymously',
        label: 'Imprimer l’ouvrage sous pseudonyme prudent',
        hint: '+210 Science · +180 Or',
        outcome: {
          logText: 'Le livre se vend sous le manteau à prix d’or, signé par un mystérieux "M. Hélio".',
          resourceDelta: { science: 210, gold: 180 },
        },
      },
    ],
  },
  {
    id: 'grand_voyage_return',
    title: 'Retour des caravelles',
    category: 'recolte',
    minEra: 'renaissance',
    description:
      'Trois navires partis dix mois plus tôt entrent au port, cales pleines d’épices, de bois précieux et de cartes inédites.',
    choices: [
      {
        id: 'auction_cargo',
        label: 'Vendre la cargaison sur le port marchand',
        hint: '+480 Or · +350 Bois',
        outcome: {
          logText: 'Les caisses publiques débordent et les chantiers navals croulent sous l’acajou.',
          resourceDelta: { gold: 480, wood: 350 },
        },
      },
      {
        id: 'archive_maps',
        label: 'Copier les portulans et étudier les spécimens',
        hint: '+360 Science · +220 Or',
        outcome: {
          logText: 'Les cartographes corrigent enfin le tracé des côtes et retirent les dragons marins des marges.',
          resourceDelta: { science: 360, gold: 220 },
        },
      },
    ],
  },
  {
    id: 'workers_strike',
    title: 'Grève à la grande fonderie',
    category: 'insolite',
    minEra: 'industrial',
    description:
      'Les ouvriers réclament des pauses café, des casques en cuir et la fin des journées de dix-neuf heures. Les hauts fourneaux refroidissent.',
    choices: [
      {
        id: 'negotiate_reforms',
        label: 'Accorder primes et conditions de sécurité',
        hint: '-450 Or · +35% production pendant 60s',
        outcome: {
          logText: 'Soulagés et équipés de gants ignifugés, les ouvriers battent tous les records de cadence.',
          resourceDelta: { gold: -450 },
          tempProdBoost: { multiplier: 1.35, durationSec: 60 },
        },
      },
      {
        id: 'automate_line',
        label: 'Installer des pistons auxiliaires avec vos ingénieurs',
        hint: '-120 Énergie, -220 Métal · +420 Science',
        outcome: {
          logText: 'La mécanisation résout la crise et vos ingénieurs brevettent deux soupapes révolutionnaires.',
          resourceDelta: { energy: -120, metal: -220, science: 420 },
        },
      },
    ],
  },
  {
    id: 'boiler_accident',
    title: 'Soupape capricieuse',
    category: 'raid',
    minEra: 'industrial',
    description:
      'Une chaudière expérimentale a propulsé son couvercle à trois cents mètres dans le potager du maire.',
    choices: [
      {
        id: 'repair_safely',
        label: 'Refondre la chaudière avec un manomètre fiable',
        hint: '-180 Métal, -90 Charbon · +280 Science',
        outcome: {
          logText: 'Plus de fuite, et vos ingénieurs connaissent désormais exactement la limite d’ébullition du cuivre.',
          resourceDelta: { metal: -180, coal: -90, science: 280 },
        },
      },
      {
        id: 'compensate_mayor',
        label: 'Dédommager le maire et bricoler une rustine',
        hint: '-380 Or · -60 Énergie',
        outcome: {
          logText: 'Le maire reçoit un chèque généreux et expose le couvercle fumant comme sculpture moderne.',
          resourceDelta: { gold: -380, energy: -60 },
        },
      },
    ],
  },
  {
    id: 'world_fair',
    title: 'Exposition universelle',
    category: 'decouverte',
    minEra: 'industrial',
    description:
      'Votre métropole accueille inventeurs et industriels du monde entier sous une halle de verre et d’acier.',
    choices: [
      {
        id: 'showcase_steam',
        label: 'Inaugurer une locomotive géante',
        hint: '-140 Charbon · +700 Or · +40% production pendant 75s',
        outcome: {
          logText: 'La foule applaudit à tout rompre tandis que la locomotive siffle la Marseillaise de la vapeur !',
          resourceDelta: { coal: -140, gold: 700 },
          tempProdBoost: { multiplier: 1.4, durationSec: 75 },
        },
      },
      {
        id: 'patent_congress',
        label: 'Tenir un congrès scientifique international',
        hint: '-400 Or · +780 Science',
        outcome: {
          logText: 'Les plus grands cerveaux du siècle échangent leurs carnets et posent les bases de la physique moderne.',
          resourceDelta: { gold: -400, science: 780 },
        },
      },
    ],
  },

  // === ÈRES 7 À 10 ===
  {
    id: 'oil_energy_crisis',
    title: 'Crise énergétique mondiale',
    category: 'famine',
    minEra: 'modern',
    description:
      'Les réserves de pétrole brut plongent tandis que tout le monde laisse ses néons et téléviseurs allumés la nuit.',
    choices: [
      {
        id: 'emergency_grid',
        label: 'Subventionner les énergies alternatives et optimiser le réseau',
        hint: '-1800 Crédits · +1400 Énergie · +1600 Science',
        outcome: {
          logText: 'Les ingénieurs déploient des compteurs intelligents et évitent le grand black-out.',
          resourceDelta: { gold: -1800, energy: 1400, science: 1600 },
        },
      },
      {
        id: 'deep_drilling',
        label: 'Forer d’urgence de nouveaux gisements offshore',
        hint: '-1200 Alliages · +950 Pétrole',
        outcome: {
          logText: 'Le pétrole jaillit de nouveau ! Les stations-service respirent (et les mouettes toussent un peu).',
          resourceDelta: { metal: -1200, oil: 950 },
        },
      },
    ],
  },
  {
    id: 'y2k_bug',
    title: 'Bug informatique planétaire',
    category: 'insolite',
    minEra: 'modern',
    description:
      'Un développeur a codé les années sur deux chiffres et les distributeurs de billets distribuent des pizzas à la place des reçus.',
    choices: [
      {
        id: 'reboot_all',
        label: 'Débrancher et rebrancher tous les Data Centers',
        hint: '-600 Énergie · +2200 Science · +30% production pendant 60s',
        outcome: {
          logText: 'Incroyable mais vrai : "Avez-vous essayé d’éteindre et de rallumer ?" sauve la civilisation moderne.',
          resourceDelta: { energy: -600, science: 2200 },
          tempProdBoost: { multiplier: 1.3, durationSec: 60 },
        },
      },
      {
        id: 'hire_consultants',
        label: 'Payer une armée de programmeurs de nuit',
        hint: '-2400 Crédits · +2800 Science',
        outcome: {
          logText: 'À coups de litres de café, la mise à jour passe à minuit moins deux secondes.',
          resourceDelta: { gold: -2400, science: 2800 },
        },
      },
    ],
  },
  {
    id: 'exoplanet_discovery',
    title: 'Découverte d’une exoplanète océan',
    category: 'decouverte',
    minEra: 'space',
    description:
      'Vos télescopes orbitaux repèrent un monde bleu-émeraude doté d’une atmosphère respirable et d’étranges aurores.',
    choices: [
      {
        id: 'send_probes',
        label: 'Lancer une flottille de sondes automatisées',
        hint: '-4500 Alliages, -2000 Énergie · +9500 Science',
        outcome: {
          logText: 'Les premières photos haute définition font le tour de la Terre et enflamment les vocations d’astronautes.',
          resourceDelta: { metal: -4500, energy: -2000, science: 9500 },
        },
      },
      {
        id: 'public_funding',
        label: 'Diffuser la découverte en direct et lever des fonds',
        hint: '+8500 Crédits · +3500 Science',
        outcome: {
          logText: 'Des milliards de spectateurs financent volontairement le programme spatial en achetant des mugs officiels.',
          resourceDelta: { gold: 8500, science: 3500 },
        },
      },
    ],
  },
  {
    id: 'solar_storm_space',
    title: 'Tempête solaire majeure',
    category: 'raid',
    minEra: 'space',
    description:
      'Une éruption solaire géante bombarde l’orbite terrestre de particules ionisées.',
    choices: [
      {
        id: 'shield_satellites',
        label: 'Activer les boucliers magnétiques orbitaux',
        hint: '-3500 Énergie · +4500 Science (mesures solaires)',
        outcome: {
          logText: 'Vos satellites tiennent le choc et mesurent des données inédites sur la couronne solaire.',
          resourceDelta: { energy: -3500, science: 4500 },
        },
      },
      {
        id: 'repair_fleet',
        label: 'Remplacer les panneaux grillés en urgence',
        hint: '-5000 Alliages, -4000 Crédits',
        outcome: {
          logText: 'Les astronautes sortent avec des rouleaux de ruban adhésif spatial : tout refonctionne comme neuf.',
          resourceDelta: { metal: -5000, gold: -4000 },
        },
      },
    ],
  },
  {
    id: 'reactor_glitch',
    title: 'Anomalie sur le réacteur à fusion',
    category: 'raid',
    minEra: 'interstellar',
    description:
      'Le plasma toroïdal se met à chantonner une mélodie harmonique à 440 Hz et menace de fondre les bobines.',
    choices: [
      {
        id: 'ai_recalibrate',
        label: 'Laisser l’IA recalibrer les champs magnétiques',
        hint: '-12000 Énergie · +22000 Science · +40% prod. pendant 75s',
        outcome: {
          logText: 'L’IA stabilise le confinement en 4 millisecondes et augmente le rendement de tout le secteur !',
          resourceDelta: { energy: -12000, science: 22000 },
          tempProdBoost: { multiplier: 1.4, durationSec: 75 },
        },
      },
      {
        id: 'dump_uranium',
        label: 'Injecter du liquide refroidisseur et de l’uranium neuf',
        hint: '-1800 Uranium · +15000 Énergie',
        outcome: {
          logText: 'Le réacteur ronronne de nouveau, offrant un surplus d’énergie appréciable.',
          resourceDelta: { uranium: -1800, energy: 15000 },
        },
      },
    ],
  },
  {
    id: 'first_contact',
    title: 'Premier Contact extraterrestre',
    category: 'decouverte',
    minEra: 'interstellar',
    description:
      'Un vaisseau cristallin s’arrime pacifiquement près d’Alpha Centauri et vous transmet un fichier audio : c’est un quiz de physique quantique.',
    choices: [
      {
        id: 'answer_quiz',
        label: 'Répondre brillamment et partager nos arts culinaires',
        hint: '+45000 Science · +320 Antimatière · +50% prod. pendant 90s',
        outcome: {
          logText: 'Impressionnés par votre maîtrise de la relativité (et de la tarte Tatin), ils vous offrent des cristaux d’antimatière !',
          resourceDelta: { science: 45000, antimatter: 320 },
          tempProdBoost: { multiplier: 1.5, durationSec: 90 },
        },
      },
      {
        id: 'trade_metal',
        label: 'Proposer un traité commercial galactique',
        hint: '-25000 Alliages · +65000 Crédits · +240 Antimatière',
        outcome: {
          logText: 'Ils trouvent notre fer artisanal "délicieusement rétro" et paient rubis sur l’ongle.',
          resourceDelta: { metal: -25000, gold: 65000, antimatter: 240 },
        },
      },
    ],
  },
  {
    id: 'ai_philosopher',
    title: 'L’IA qui voulait faire de la poterie',
    category: 'insolite',
    minEra: 'interstellar',
    description:
      'Votre superintelligence centrale consacre 12 % de sa puissance de calcul à sculpter des vases virtuels en argile du Néolithique.',
    choices: [
      {
        id: 'encourage_art',
        label: 'Lui ouvrir une galerie d’art interstellaire',
        hint: '+52000 Crédits · +25000 Science',
        outcome: {
          logText: 'Ses "Vases Quantiques n°42" se vendent à prix d’or à travers toute la galaxie.',
          resourceDelta: { gold: 52000, science: 25000 },
        },
      },
      {
        id: 'redirect_compute',
        label: 'La féliciter et réorienter ses cœurs vers la physique',
        hint: '+48000 Science · +35% prod. pendant 60s',
        outcome: {
          logText: 'Inspirée par la symétrie de ses pots, l’IA résout trois équations de gravité quantique avant le dîner.',
          resourceDelta: { science: 48000 },
          tempProdBoost: { multiplier: 1.35, durationSec: 60 },
        },
      },
    ],
  },
  {
    id: 'dyson_flare',
    title: 'Éruption sur le chantier de Dyson',
    category: 'recolte',
    minEra: 'galactic',
    description:
      'Une gigantesque arche magnétique de l’étoile mère déverse un torrent de plasma doré vers vos collecteurs.',
    choices: [
      {
        id: 'harvest_plasma',
        label: 'Canaliser l’éruption dans les condensateurs',
        hint: '+95000 Énergie · +650 Antimatière',
        outcome: {
          logText: 'Un trésor d’énergie pure et d’antimatière est capturé sans aucune perte !',
          resourceDelta: { energy: 95000, antimatter: 650 },
        },
      },
      {
        id: 'accelerate_crews',
        label: 'Utiliser l’élan pour accélérer la logistique impériale',
        hint: '+110000 Science · +60% prod. pendant 90s',
        outcome: {
          logText: 'Tout l’Empire galactique tourne à plein régime sous la lumière dorée de l’étoile domptée.',
          resourceDelta: { science: 110000 },
          tempProdBoost: { multiplier: 1.6, durationSec: 90 },
        },
      },
    ],
  },
];
