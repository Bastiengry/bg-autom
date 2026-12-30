export type CourseBlock =
  | { kind: 'p'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'steps'; items: string[] }
  | { kind: 'warn'; items: string[] }
  | { kind: 'code'; text: string }
  | { kind: 'table'; head: string[]; rows: string[][] };

export interface CourseFiche {
  id: string;
  icon: string;
  title: string;
  summary: string;
  blocks: CourseBlock[];
}

export const COURSE_FICHES: CourseFiche[] = [
  {
    id: 'cycle',
    icon: '🔄',
    title: 'Le cycle de l’automate',
    summary: 'Comment l’automate « pense » : 3 phases répétées en boucle.',
    blocks: [
      {
        kind: 'p',
        text: 'L’automate ne « voit » la machine qu’à intervalles réguliers. À chaque cycle (ici 100 ms) il répète les mêmes trois phases :',
      },
      {
        kind: 'steps',
        items: [
          'Lecture des entrées : capteurs et boutons sont photographiés en début de cycle.',
          'Calcul du programme : l’automate déduit les états de sortie (une seule fois par cycle).',
          'Écriture des sorties : vannes, moteurs, feux et voyants reçoivent les nouveaux ordres.',
        ],
      },
      {
        kind: 'list',
        items: [
          'Un appui sur un poussoir peut durer un seul cycle : sans mémoire (étape Grafcet, auto-maintien), l’ordre est perdu.',
          'Deux actions « simultanées » du point de vue humain se succèdent en réalité cycle par cycle.',
        ],
      },
      {
        kind: 'warn',
        items: [
          'Le programme n’agit jamais en continu : tout ce qui dure moins d’un cycle peut être invisible pour l’automate.',
        ],
      },
    ],
  },
  {
    id: 'modifier',
    icon: '🛠️',
    title: 'Modifier un programme : la marche à suivre',
    summary: 'Les 6 étapes, dans l’ordre, pour une mise à jour sans surprise.',
    blocks: [
      {
        kind: 'p',
        text: 'Modifier un programme automate n’est pas un simple « enregistrer sous ». C’est une intervention sur une machine industrielle, avec sa méthode :',
      },
      {
        kind: 'steps',
        items: [
          'Sauvegarder le programme actuellement dans l’automate (version de secours, datée et numérotée).',
          'Modifier sur le poste de programmation, jamais directement dans la machine qui produit.',
          'Tester en simulation : scénarios nominaux ET cas dégradés (capteur défaillant, ARU).',
          'Prévenir les opérateurs et convenir d’un créneau d’intervention.',
          'Télécharger automate en STOP, procédé à l’arrêt (consigné si l’intervention est mécanique).',
          'Essai à vide, vérification de chaque mouvement et de chaque sécurité, puis documentation de la modification.',
        ],
      },
      {
        kind: 'p',
        text: 'Cette méthode est la même pour une ligne de production, un passage à niveau ou une petite machine pédagogique : seule la gravité d’une erreur change.',
      },
    ],
  },
  {
    id: 'telechargement',
    icon: '⬇️',
    title: 'Le téléchargement : précautions',
    summary: 'Ce qui se passe vraiment quand on écrit un programme dans l’automate.',
    blocks: [
      {
        kind: 'p',
        text: 'Télécharger = écraser le programme de l’automate. Pendant l’opération :',
      },
      {
        kind: 'list',
        items: [
          'Les sorties sont réinitialisées : une actionneur peut retomber ou s’arrêter brutalement.',
          'Les mémoires internes (étapes, relais, compteurs) repartent à zéro : la machine oublie où elle en était.',
          'L’automate ne lit plus ses entrées : il est aveugle pendant l’écriture.',
        ],
      },
      {
        kind: 'list',
        items: [
          'Procédé à l’arrêt, pièces et personnes hors zone de mouvement.',
          'Automate en STOP, sauf procédure d’édition en ligne maîtrisée et encadrée.',
          'Après téléchargement : remise en service progressive, en vérifiant le sens des actions (un moteur qui tourne « à l’envers » est un classique).',
        ],
      },
      {
        kind: 'warn',
        items: [
          'Télécharger une machine en production, c’est déclencher des mouvements imprévisibles avec des gens autour.',
        ],
      },
    ],
  },
  {
    id: 'essais',
    icon: '✅',
    title: 'Après la mise en service : les essais',
    summary: 'La simulation ne prouve rien sur la machine réelle : on vérifie.',
    blocks: [
      {
        kind: 'steps',
        items: [
          'Essai à vide : sans produit ni pièce, à vitesse réduite si possible.',
          'Vérifier chaque capteur : actionner BS, les fins de course, les détecteurs, et lire la réaction du programme.',
          'Vérifier chaque actionneur : vanne, pompe, moteur, barrière — un par un, en commande manuelle ou pas à pas.',
          'Tester les scénarios de sécurité : ARRÊT D’URGENCE, capteur bloqué, coupure d’alimentation.',
          'Observer un ou plusieurs cycles complets avant de laisser la machine seule.',
        ],
      },
      {
        kind: 'p',
        text: 'Un essai raté à vide coûte quelques minutes. Le même essai raté en production coûte des pièces, de la matière — ou pire.',
      },
    ],
  },
  {
    id: 'aru',
    icon: '🚨',
    title: 'L’arrêt d’urgence : le bon réflexe',
    summary: 'Le coup de poing signale un problème : on le résout avant de réarmer.',
    blocks: [
      {
        kind: 'p',
        text: 'L’ARRÊT D’URGENCE coupe la mise en marche des actionneurs, sans passer par le programme. C’est la dernière barrière :',
      },
      {
        kind: 'steps',
        items: [
          'Identifier la cause du déclenchement (qui a appuyé ? pourquoi ?).',
          'Corriger le problème — jamais le contourner.',
          'Réarmer, puis remettre la machine dans un état de départ connu (positions d’origine).',
          'Relancer par la procédure normale de départ, pas par un forçage.',
        ],
      },
      {
        kind: 'warn',
        items: [
          'Réarmer sans comprendre la cause, c’est recréer la situation dangereuse à l’identique.',
          'L’arrêt d’urgence ne remplace pas la sécurité du programme : c’est un filet, pas un mode de marche.',
        ],
      },
    ],
  },
  {
    id: 'consignation',
    icon: '🔒',
    title: 'La consignation (LOTO)',
    summary: 'Avant de mettre les mains dans la machine : couper, verrouiller, étiqueter.',
    blocks: [
      {
        kind: 'p',
        text: 'Une intervention mécanique (déblocage, réglage, nettoyage) commence par la consignation : isoler toutes les énergies de la machine.',
      },
      {
        kind: 'list',
        items: [
          'Énergie électrique (sectionner + cadenasser l’armoire), pneumatique (purger l’air), hydraulique (dépressuriser), mécanique (bloquer les masses suspendues, l’inertie).',
          'Poser un cadenas nominatif et une étiquette : qui consigne, pourquoi, depuis quand.',
          'Vérifier l’absence d’énergie (test de départ) avant de travailler.',
          'Déconsigner seulement quand tout le monde est dégagé et outillage rangé.',
        ],
      },
      {
        kind: 'warn',
        items: [
          'Un automate peut remettre une sortie à 1 à tout instant (cycle, redémarrage, modification) : la sécurité d’une main ne doit jamais dépendre du programme.',
        ],
      },
    ],
  },
  {
    id: 'forçages',
    icon: '🧪',
    title: 'Forçages et débogage : les règles',
    summary: 'Écrire à la main dans l’automate, mais dans quelles conditions ?',
    blocks: [
      {
        kind: 'p',
        text: 'Forcer une entrée ou une sortie (l’écrire manuellement à 1 ou à 0) est un outil de diagnostic puissant — et dangereux :',
      },
      {
        kind: 'list',
        items: [
          'Seulement en mode test, procédé à l’arrêt, avec l’accord du responsable.',
          'Un forçage se pose, sert, puis se retire : on vérifie à la fin qu’il n’en reste aucun.',
          'Pour reproduire un capteur défaillant, on préfère le forçage d’entrée (sans effet physique) au forçage de sortie (qui déclenche un actionneur réel).',
        ],
      },
      {
        kind: 'warn',
        items: [
          'Forcer une sortie « pour que la ligne tourne », c’est piloter un actionneur en dehors de toute logique de sécurité.',
          'Un forçage oublié masque une panne des semaines plus tard : il devient un piège.',
        ],
      },
    ],
  },
  {
    id: 'jamais',
    icon: '⛔',
    title: 'Ce qu’on ne fait JAMAIS',
    summary: 'La liste rouge : chaque ligne a déjà causé des accidents.',
    blocks: [
      {
        kind: 'warn',
        items: [
          'Shunter ou forcer un capteur de sécurité pour continuer à produire.',
          'Télécharger un programme avec des personnes dans la zone de mouvement de la machine.',
          'Réarmer un arrêt d’urgence sans avoir cherché la cause.',
          'Modifier un programme en production sans sauvegarde préalable.',
          'Désactiver une alarme « pour qu’elle cesse de sonner » sans diagnostic.',
          'Laisser un forçage actif en partant.',
          'Faire confiance à un programme qu’on n’a pas testé, « même si c’est une petite modification ».',
        ],
      },
      {
        kind: 'p',
        text: 'La règle qui les résume toutes : la machine doit toujours être dans un état compris par quelqu’un. Dès que « on ne sait pas pourquoi elle fait ça », on s’arrête et on diagnostique.',
      },
    ],
  },
];
