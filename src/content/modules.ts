import type { IconName } from '../components/iconPaths';
import type { MachineId } from '../types';
import { COURSE_FICHES, type CourseFiche } from './course';
import type { LabId } from './labs';

export const MODULE_GROUPS = [
  'Fondamentaux',
  'Programmation',
  'Siemens et Schneider',
  'Procédé et conduite',
  'Supervision et réseaux',
  'Sécurité et méthode',
] as const;
export type ModuleGroup = (typeof MODULE_GROUPS)[number];

export interface CourseModule {
  id: string;
  group: ModuleGroup;
  icon: IconName;
  title: string;
  summary: string;
  minutes: number;
  fiches: CourseFiche[];
  lab?: LabId;
  quiz?: string;
  machine?: MachineId;
}

export const MODULES: CourseModule[] = [
  {
    id: 'bases',
    group: 'Fondamentaux',
    icon: 'school-outline',
    title: 'Qu’est-ce qu’un système automatisé ?',
    summary: 'Partie commande, partie opérative, automate et cycle de scrutation.',
    minutes: 8,
    quiz: 'fondamentaux',
    machine: 'cuve',
    fiches: [
      {
        id: 'bases-po-pc',
        icon: '⚙️',
        title: 'Partie commande et partie opérative',
        summary: 'Qui décide, qui agit, qui informe.',
        blocks: [
          { kind: 'p', text: 'Un système automatisé se découpe en deux. La partie opérative agit sur la matière (moteurs, vérins, vannes). La partie commande décide : c’est l’automate et son programme.' },
          {
            kind: 'table',
            head: ['Élément', 'Rôle', 'Exemple'],
            rows: [
              ['Capteur', 'Informe la commande', 'Détecteur, sonde'],
              ['Automate', 'Traite et décide', 'S7-1500, M580'],
              ['Préactionneur', 'Distribue l’énergie', 'Contacteur, variateur'],
              ['Actionneur', 'Agit sur le procédé', 'Moteur, vérin'],
              ['Supervision', 'Dialogue avec l’humain', 'Synoptique, alarmes'],
            ],
          },
          { kind: 'warn', items: ['Une sortie d’automate ne pilote pas un moteur directement : elle commande un préactionneur.'] },
        ],
      },
      {
        id: 'bases-api',
        icon: '🧠',
        title: 'Anatomie d’un automate',
        summary: 'Alimentation, CPU, modules d’entrées-sorties, communication.',
        blocks: [
          {
            kind: 'list',
            items: [
              'Alimentation : fournit le 24 V CC du rack.',
              'CPU : exécute le programme et mémorise les variables.',
              'Modules TOR : entrées et sorties tout ou rien (0 ou 1).',
              'Modules analogiques : 4–20 mA, 0–10 V, sondes de température.',
              'Coupleurs réseau : PROFINET, Modbus TCP, EtherNet/IP…',
              'E/S déportées : modules placés près de la machine et reliés par le réseau.',
            ],
          },
          { kind: 'p', text: 'En STOP, l’automate n’exécute plus le programme et place ses sorties dans leur état de repli configuré. En RUN, il répète le cycle : lecture des entrées, calcul, écriture des sorties.' },
        ],
      },
      {
        id: 'bases-scan',
        icon: '⏱️',
        title: 'Temps de cycle et chien de garde',
        summary: 'Ce que la durée du cycle change pour ton programme.',
        blocks: [
          { kind: 'p', text: 'Le temps de réponse au pire vaut environ deux cycles, plus le filtrage de l’entrée et le délai de la sortie : un signal qui arrive juste après la lecture attend le cycle suivant.' },
          {
            kind: 'list',
            items: [
              'Une impulsion plus courte qu’un cycle peut être manquée : utilise une entrée rapide ou une interruption.',
              'Le chien de garde (watchdog) détecte un cycle trop long, par exemple une boucle sans fin.',
              'Un traitement périodique (régulation) se place dans une tâche cyclique à période fixe, pas dans le cycle principal.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'logique',
    group: 'Fondamentaux',
    icon: 'gate-and',
    title: 'Logique booléenne',
    summary: 'ET, OU, NON, De Morgan, mémoire et fronts.',
    minutes: 10,
    lab: 'logique',
    quiz: 'fondamentaux',
    fiches: [
      {
        id: 'logique-ops',
        icon: '🔣',
        title: 'Les opérateurs et leur schéma à contacts',
        summary: 'Une expression logique se lit directement en Ladder.',
        blocks: [
          {
            kind: 'table',
            head: ['Opérateur', 'Vrai si…', 'En Ladder'],
            rows: [
              ['ET', 'toutes les entrées sont vraies', 'contacts en série'],
              ['OU', 'au moins une est vraie', 'contacts en parallèle'],
              ['NON', 'l’entrée est fausse', 'contact NF'],
              ['OU EXCLUSIF', 'les deux diffèrent', 'va-et-vient'],
            ],
          },
          { kind: 'p', text: 'Lois de De Morgan : NON (A ET B) = NON A OU NON B, et NON (A OU B) = NON A ET NON B. Elles servent à écrire proprement une condition d’arrêt à partir d’une condition de marche.' },
        ],
      },
      {
        id: 'logique-memoire',
        icon: '💾',
        title: 'Mémoriser : auto-maintien et bascule',
        summary: 'Garder un ordre après le relâchement du bouton.',
        blocks: [
          { kind: 'code', text: 'KM1 := (MARCHE OR KM1) AND ARRET_NF AND AU_NF;' },
          {
            kind: 'list',
            items: [
              'Auto-maintien : la sortie se maintient par son propre contact. Une coupure de courant l’efface, donc pas de redémarrage surprise.',
              'Bascule SR : Set et Reset séparés. L’entrée prioritaire doit être choisie : pour la sécurité, c’est le Reset.',
              'Front montant : vrai pendant un seul cycle, au passage de 0 à 1.',
            ],
          },
          { kind: 'warn', items: ['Une mémoire rémanente survit à la coupure d’alimentation. Ne l’utilise jamais pour un ordre de marche.'] },
        ],
      },
    ],
  },
  {
    id: 'numeration',
    group: 'Fondamentaux',
    icon: 'numeric',
    title: 'Numération et types de données',
    summary: 'Du bit au REAL, et le piège de l’ordre des octets.',
    minutes: 10,
    lab: 'numeration',
    fiches: [
      {
        id: 'num-types',
        icon: '🔢',
        title: 'Les types usuels',
        summary: 'Taille et plage de chaque type.',
        blocks: [
          {
            kind: 'table',
            head: ['Type', 'Taille', 'Plage'],
            rows: [
              ['BOOL', '1 bit', '0 ou 1'],
              ['BYTE', '8 bits', '16#00 à 16#FF'],
              ['WORD', '16 bits', '16#0000 à 16#FFFF'],
              ['INT', '16 bits', '−32768 à 32767'],
              ['DINT', '32 bits', '± 2,1 milliards'],
              ['REAL', '32 bits', 'env. 7 chiffres significatifs'],
            ],
          },
          {
            kind: 'warn',
            items: [
              'Dépassement : 32767 + 1 dans un INT donne −32768. Un compteur horaire se met dans un DINT.',
              'Ne teste jamais l’égalité de deux REAL : compare l’écart à une tolérance.',
            ],
          },
        ],
      },
      {
        id: 'num-endian',
        icon: '🔀',
        title: 'L’ordre des octets entre deux marques',
        summary: 'Pourquoi 1 devient 256.',
        blocks: [
          { kind: 'p', text: 'Siemens S7 range l’octet de poids fort en premier dans les zones à accès standard (big-endian) ; Modicon range l’octet de poids faible en premier (little-endian). Modbus transporte chaque registre poids fort en premier, mais ne normalise pas l’ordre des deux registres d’un DINT ou d’un REAL.' },
          {
            kind: 'steps',
            items: [
              'Écris une valeur connue côté source, par exemple 1 puis 1234,5.',
              'Lis-la côté destination ou en supervision.',
              'Si 1 devient 256, les octets sont inversés ; si un REAL est aberrant, ce sont souvent les mots.',
              'Corrige à un seul endroit : dans le pilote de communication ou avec SWAP, pas les deux.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'capteurs',
    group: 'Fondamentaux',
    icon: 'sine-wave',
    title: 'Capteurs, actionneurs et analogique',
    summary: 'PNP/NPN, sécurité positive, boucle 4–20 mA et mise à l’échelle.',
    minutes: 12,
    lab: 'analogique',
    quiz: 'fondamentaux',
    machine: 'four',
    fiches: [
      {
        id: 'capteurs-tor',
        icon: '👁️',
        title: 'Capteurs tout ou rien',
        summary: 'Choisir la technologie et câbler correctement.',
        blocks: [
          {
            kind: 'table',
            head: ['Technologie', 'Détecte', 'À savoir'],
            rows: [
              ['Inductif', 'métaux', 'portée de quelques mm'],
              ['Capacitif', 'tout matériau', 'sensible à l’humidité'],
              ['Photoélectrique', 'objets opaques', 'craint la poussière'],
              ['Fin de course', 'contact mécanique', 's’use'],
            ],
          },
          { kind: 'p', text: 'Un capteur PNP délivre du + 24 V à l’entrée ; un NPN la relie au 0 V. En Europe, on câble presque toujours en PNP, et c’est à vérifier avec la carte d’entrée.' },
          { kind: 'warn', items: ['Sécurité positive : l’état dangereux ne doit jamais ressembler à un câble coupé. AU, thermiques et barrières se câblent en contact NF.'] },
        ],
      },
      {
        id: 'capteurs-ana',
        icon: '📈',
        title: 'La boucle 4–20 mA',
        summary: 'Pourquoi 4 mA et pas zéro.',
        blocks: [
          { kind: 'p', text: 'Le courant ne dépend pas de la longueur du câble, et le décalage à 4 mA distingue une mesure minimale (4 mA) d’un fil coupé (0 mA).' },
          {
            kind: 'table',
            head: ['Courant', 'Siemens S7', 'Schneider M340/M580'],
            rows: [
              ['4 mA', '0', '0'],
              ['12 mA', '13824', '5000'],
              ['20 mA', '27648', '10000'],
            ],
          },
          { kind: 'code', text: '// TIA Portal (SCL)\n#norm := NORM_X(MIN := 0, VALUE := #brut, MAX := 27648);\n#temp := SCALE_X(MIN := 20.0, VALUE := #norm, MAX := 220.0);\n\n(* Control Expert (ST), format par défaut 0..10000 *)\ntemp := 20.0 + INT_TO_REAL(brut) * 200.0 / 10000.0;' },
          { kind: 'warn', items: ['Le format d’une voie analogique se configure : relève-le dans le projet avant d’écrire la mise à l’échelle.'] },
        ],
      },
    ],
  },
  {
    id: 'ladder',
    group: 'Programmation',
    icon: 'ladder',
    title: 'Programmer en Ladder',
    summary: 'Contacts, bobines, auto-maintien et verrouillage.',
    minutes: 10,
    quiz: 'vocab',
    machine: 'portail',
    fiches: [
      {
        id: 'ladder-regles',
        icon: '🪜',
        title: 'Lire et écrire un réseau',
        summary: 'Les règles qui évitent la plupart des erreurs.',
        blocks: [
          {
            kind: 'list',
            items: [
              'On lit de gauche à droite, réseau par réseau, de haut en bas.',
              'Une bobine simple n’apparaît qu’une fois : avec deux écritures, la dernière gagne.',
              'Un contact « NF » du programme inverse la variable ; il ne décrit pas le câblage.',
              'Un AU câblé en NF se programme donc avec un contact ouvert (NO) : la variable vaut 1 quand tout va bien.',
            ],
          },
          { kind: 'warn', items: ['Confondre câblage NF et contact NF du programme est l’erreur classique : la machine marche alors seulement quand l’AU est enfoncé.'] },
        ],
      },
      {
        id: 'ladder-verrou',
        icon: '🔁',
        title: 'Deux sens de marche : le verrouillage',
        summary: 'Interdire les ordres contradictoires.',
        blocks: [
          { kind: 'p', text: 'Deux contacteurs inverseurs fermés ensemble créent un court-circuit entre phases. Chaque sens doit interdire l’autre, dans le programme ET dans le câblage (contacts NF croisés, verrou mécanique).' },
          { kind: 'code', text: 'OUVRIR := DEM_OUV AND NOT FERMER AND NOT FC_OUVERT AND AU_NF;\nFERMER := DEM_FERM AND NOT OUVRIR AND NOT FC_FERME AND AU_NF;' },
          { kind: 'p', text: 'À pratiquer dans l’atelier avec le portail automatique : la simulation compte les conflits moteur.' },
        ],
      },
    ],
  },
  {
    id: 'tempos',
    group: 'Programmation',
    icon: 'timer-outline',
    title: 'Temporisations et compteurs',
    summary: 'TON, TOF, TP, CTU, CTD et surveillance de temps.',
    minutes: 10,
    lab: 'tempos',
    quiz: 'vocab',
    machine: 'conditionnement',
    fiches: [
      {
        id: 'tempos-3',
        icon: '⏲️',
        title: 'TON, TOF, TP',
        summary: 'Trois comportements, trois usages.',
        blocks: [
          {
            kind: 'table',
            head: ['Bloc', 'Comportement', 'Usage'],
            rows: [
              ['TON', 'Q après PT d’entrée continue', 'filtrer, surveiller un temps'],
              ['TOF', 'Q reste PT après la retombée', 'ventilation après arrêt'],
              ['TP', 'impulsion de durée PT', 'coup de poussoir, avertisseur'],
            ],
          },
          { kind: 'p', text: 'Surveillance de course : un TON lancé par la commande et remis à zéro par le fin de course donne un défaut « actionneur bloqué » avec un seul bloc.' },
        ],
      },
      {
        id: 'tempos-cpt',
        icon: '🧮',
        title: 'Compteurs',
        summary: 'CTU, CTD, CTUD et front de comptage.',
        blocks: [
          {
            kind: 'list',
            items: [
              'CTU : +1 à chaque front montant de CU ; sortie vraie quand CV ≥ PV ; R remet à zéro.',
              'CTD (norme IEC 61131-3) : part de PV chargé par LD, −1 à chaque front montant de CD ; sortie vraie quand CV ≤ 0.',
              'CTUD : combine les deux, par exemple pour un parking.',
            ],
          },
          {
            kind: 'warn',
            items: [
              'Dans l’atelier, le « CTD » est simplifié : il compte les fronts descendants jusqu’au seuil. Un vrai CTD décompte depuis PV.',
              'Au-delà de quelques centaines d’impulsions par seconde, il faut une entrée de comptage rapide (HSC).',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'grafcet',
    group: 'Programmation',
    icon: 'stairs',
    title: 'Le GRAFCET',
    summary: 'Les cinq règles d’évolution, divergences OU et ET.',
    minutes: 12,
    quiz: 'vocab',
    machine: 'melangeur',
    fiches: [
      {
        id: 'grafcet-regles',
        icon: '🪧',
        title: 'Les règles d’évolution (EN 60848)',
        summary: 'Cinq règles suffisent à tout décrire.',
        blocks: [
          {
            kind: 'steps',
            items: [
              'Situation initiale : les étapes à double carré sont actives au départ.',
              'Franchissement : une transition est franchie si les étapes en amont sont actives ET si sa réceptivité est vraie.',
              'Évolution : le franchissement active les étapes en aval et désactive celles en amont, simultanément.',
              'Évolutions simultanées : toutes les transitions franchissables le sont en même temps.',
              'Conflit : une étape à la fois activée et désactivée reste active.',
            ],
          },
        ],
      },
      {
        id: 'grafcet-div',
        icon: '🔱',
        title: 'Divergence OU, divergence ET',
        summary: 'Choisir une voie ou en dérouler plusieurs.',
        blocks: [
          {
            kind: 'list',
            items: [
              'Divergence OU (trait simple) : une seule branche est choisie. Les réceptivités doivent être exclusives.',
              'Divergence ET (double trait) : toutes les branches démarrent ensemble.',
              'Convergence ET : on attend que toutes les branches soient finies avant de continuer.',
            ],
          },
          { kind: 'p', text: 'Dans l’atelier, le mélangeur dose A et B en parallèle : c’est une divergence ET suivie d’une convergence ET.' },
        ],
      },
      {
        id: 'grafcet-impl',
        icon: '🛠️',
        title: 'Du GRAFCET à l’automate',
        summary: 'GRAPH, SFC ou bits d’étape.',
        blocks: [
          {
            kind: 'table',
            head: ['Outil', 'Langage'],
            rows: [
              ['TIA Portal', 'GRAPH (S7-1500), sinon CASE en SCL'],
              ['Control Expert', 'SFC, avec variables X et T d’étape'],
              ['Sans SFC', 'un bit par étape en Ladder, ou un entier d’étape'],
            ],
          },
          { kind: 'p', text: 'Un entier d’étape (10, 20, 30…) s’affiche directement en supervision et facilite le dépannage. Il ne convient pas aux branches parallèles.' },
        ],
      },
    ],
  },
  {
    id: 'langages',
    group: 'Programmation',
    icon: 'code-braces',
    title: 'Les langages IEC 61131-3',
    summary: 'Quel langage pour quel besoin, chez Siemens et Schneider.',
    minutes: 8,
    quiz: 'constructeurs',
    fiches: [
      {
        id: 'langages-tab',
        icon: '🗂️',
        title: 'La correspondance',
        summary: 'Un même langage, plusieurs noms.',
        blocks: [
          {
            kind: 'table',
            head: ['IEC', 'Siemens (FR / EN)', 'Schneider', 'Idéal pour'],
            rows: [
              ['LD', 'CONT / LAD', 'LD', 'sécurités, marche/arrêt'],
              ['FBD', 'LOG / FBD', 'FBD', 'régulation, chaînes de blocs'],
              ['ST', 'SCL', 'ST', 'calculs, boucles, tableaux'],
              ['SFC', 'GRAPH', 'SFC', 'séquences'],
              ['IL', 'LIST / STL', 'IL', 'ancien code'],
            ],
          },
          { kind: 'p', text: 'IL a été retiré de l’édition 4 de la norme (2025) : on le lit encore sur des installations existantes, on n’écrit plus de neuf avec.' },
        ],
      },
      {
        id: 'langages-st',
        icon: '⌨️',
        title: 'Lire du texte structuré',
        summary: 'Affectation, condition, appel de bloc.',
        blocks: [
          { kind: 'code', text: 'IF NOT bAru OR bDefaut THEN\n    iEtape := 0;\nEND_IF;\n\nCASE iEtape OF\n    0:  IF bMarche THEN iEtape := 10; END_IF;\n    10: IF bNiveauHaut THEN iEtape := 20; END_IF;\n    20: IF bNiveauBas THEN iEtape := 0; END_IF;\nEND_CASE;\n\nqVanne := iEtape = 10;' },
          {
            kind: 'list',
            items: [
              ':= affecte, = compare.',
              'Les sorties s’écrivent une seule fois, après le CASE : le code reste lisible et sans double écriture.',
              'Dans l’atelier, un programme Ladder s’exporte en SCL ou en ST depuis la fiche de la machine.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'siemens',
    group: 'Siemens et Schneider',
    icon: 'robot-industrial',
    title: 'Siemens : S7-1200/1500 et TIA Portal',
    summary: 'OB, FC, FB, DB, adressage et accès depuis une supervision.',
    minutes: 14,
    quiz: 'constructeurs',
    fiches: [
      {
        id: 'siemens-blocs',
        icon: '🧱',
        title: 'OB, FC, FB et DB',
        summary: 'La structure d’un projet TIA Portal.',
        blocks: [
          {
            kind: 'table',
            head: ['Bloc', 'Rôle'],
            rows: [
              ['OB1', 'cycle principal'],
              ['OB30 et suivants', 'alarme cyclique : période fixe, pour les PID'],
              ['OB100', 'démarrage : initialisations'],
              ['FC', 'fonction sans mémoire propre'],
              ['FB', 'bloc avec mémoire, dans un DB d’instance'],
              ['DB', 'données globales ou d’instance'],
            ],
          },
          { kind: 'p', text: 'Réflexe : un équipement = un FB (moteur, vanne) appelé en multi-instance, avec un type de données (UDT) pour l’échange avec la supervision.' },
        ],
      },
      {
        id: 'siemens-adr',
        icon: '🏷️',
        title: 'Adressage et blocs optimisés',
        summary: 'Symbolique d’abord, absolu si nécessaire.',
        blocks: [
          {
            kind: 'table',
            head: ['Zone', 'Exemple'],
            rows: [
              ['Entrée TOR', '%I0.0'],
              ['Sortie TOR', '%Q0.0'],
              ['Entrée analogique', '%IW64'],
              ['Mémento', '%M10.0, %MW20'],
              ['Donnée de DB', 'DB_Cuve.Niveau ou %DB10.DBD4'],
            ],
          },
          {
            kind: 'list',
            items: [
              'DB optimisé : accès symbolique uniquement, pas d’adresse absolue. C’est le réglage par défaut sur S7-1200/1500.',
              'Un pilote S7 classique (PUT/GET, adresses DBx.DBWy) exige un DB non optimisé et l’autorisation PUT/GET dans les paramètres de la CPU.',
              'Le serveur OPC UA intégré de la CPU garde l’accès symbolique et ajoute certificats et droits : à préférer pour une nouvelle supervision.',
            ],
          },
          { kind: 'warn', items: ['Autoriser PUT/GET ouvre la CPU à tout équipement du réseau capable de parler S7. À compenser par un réseau cloisonné.'] },
        ],
      },
      {
        id: 'siemens-diag',
        icon: '🩺',
        title: 'Diagnostiquer',
        summary: 'Les bons outils, dans l’ordre.',
        blocks: [
          {
            kind: 'steps',
            items: [
              'Regarder les LED RUN/STOP, ERROR, MAINT de la CPU.',
              'Lire le tampon de diagnostic : cause et heure du passage en STOP.',
              'Comparer hors ligne / en ligne avant toute modification.',
              'Utiliser les références croisées pour trouver qui écrit une variable.',
              'Reproduire dans PLCSIM avant de charger.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'schneider',
    group: 'Siemens et Schneider',
    icon: 'robot-industrial-outline',
    title: 'Schneider : Modicon et EcoStruxure',
    summary: 'M221, M340, M580, sections, DFB et adressage Modbus.',
    minutes: 14,
    quiz: 'constructeurs',
    fiches: [
      {
        id: 'schneider-gamme',
        icon: '🧱',
        title: 'La gamme et les logiciels',
        summary: 'Un logiciel par famille d’automates.',
        blocks: [
          {
            kind: 'table',
            head: ['Automate', 'Logiciel', 'Domaine'],
            rows: [
              ['M221', 'Machine Expert – Basic', 'petite machine'],
              ['M241, M251, M262', 'Machine Expert', 'machine'],
              ['M340, M580', 'Control Expert (ex-Unity Pro)', 'procédé, infrastructure'],
            ],
          },
          {
            kind: 'list',
            items: [
              'Tâche MAST : cycle principal ; FAST : tâche rapide et prioritaire ; le programme se découpe en sections.',
              'DFB : bloc utilisateur avec mémoire, équivalent du FB Siemens.',
              'DDT : type de données structuré, équivalent de l’UDT.',
            ],
          },
        ],
      },
      {
        id: 'schneider-adr',
        icon: '🏷️',
        title: 'Adressage et table Modbus',
        summary: 'Localisé ou non localisé.',
        blocks: [
          {
            kind: 'table',
            head: ['Zone', 'M340 / M580', 'M221'],
            rows: [
              ['Entrée TOR', '%I0.1.0 (rack.module.voie)', '%I0.0'],
              ['Sortie TOR', '%Q0.2.0', '%Q0.0'],
              ['Entrée analogique', '%IW0.3.0', '%IW0.0'],
              ['Bit interne', '%M0', '%M0'],
              ['Mot interne', '%MW100', '%MW100'],
            ],
          },
          { kind: 'p', text: 'Une variable non localisée n’a pas d’adresse : l’automate la place où il veut. Une variable localisée (%MW100) est lisible par n’importe quel client Modbus : le mot %MW100 est le registre de maintien d’adresse 100.' },
          { kind: 'warn', items: ['Certains outils numérotent les registres à partir de 1 (400101 pour %MW100). Décalage d’un mot = premier suspect quand la supervision affiche la valeur du voisin.'] },
        ],
      },
      {
        id: 'schneider-equiv',
        icon: '🔄',
        title: 'Passer d’une marque à l’autre',
        summary: 'Le lexique Siemens ↔ Schneider.',
        blocks: [
          {
            kind: 'table',
            head: ['Notion', 'Siemens', 'Schneider'],
            rows: [
              ['Cycle principal', 'OB1', 'tâche MAST'],
              ['Bloc avec mémoire', 'FB + DB', 'DFB'],
              ['Type structuré', 'UDT', 'DDT'],
              ['Simulateur', 'PLCSIM', 'simulateur Control Expert'],
              ['PID', 'PID_Compact', 'PIDFF'],
              ['Table de visualisation', 'table de visualisation', 'table d’animation'],
              ['Réseau natif', 'PROFINET', 'Modbus TCP, EtherNet/IP'],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'regulation',
    group: 'Procédé et conduite',
    icon: 'chart-bell-curve-cumulative',
    title: 'Régulation : du tout ou rien au PID',
    summary: 'Hystérésis, actions P, I, D et méthode de réglage.',
    minutes: 14,
    lab: 'pid',
    quiz: 'regulation',
    machine: 'four',
    fiches: [
      {
        id: 'reg-tor',
        icon: '🌡️',
        title: 'Tout ou rien et hystérésis',
        summary: 'Deux seuils valent mieux qu’un.',
        blocks: [
          { kind: 'p', text: 'Avec un seul seuil, la sortie bat à chaque oscillation de la mesure et le contacteur s’use. L’hystérésis sépare le seuil d’enclenchement et le seuil de coupure : la mesure ondule entre les deux.' },
          { kind: 'code', text: 'IF temp <= 170.0 THEN chauffe := TRUE; END_IF;\nIF temp >= 190.0 THEN chauffe := FALSE; END_IF;' },
        ],
      },
      {
        id: 'reg-pid',
        icon: '🎛️',
        title: 'Les trois actions',
        summary: 'Ce que chacune corrige et ce qu’elle coûte.',
        blocks: [
          {
            kind: 'table',
            head: ['Action', 'Effet', 'En excès'],
            rows: [
              ['P (Kp)', 'réagit à l’écart', 'oscillations'],
              ['I (Ti)', 'annule l’écart résiduel', 'dépassement, lenteur'],
              ['D (Td)', 'anticipe, amortit', 'amplifie le bruit'],
            ],
          },
          {
            kind: 'warn',
            items: [
              'Un Ti plus PETIT rend l’action intégrale plus FORTE.',
              'Saturation de l’intégrale : si la vanne est déjà à 100 %, l’intégrale doit cesser de grossir (anti-windup).',
            ],
          },
        ],
      },
      {
        id: 'reg-methode',
        icon: '🧭',
        title: 'Régler pas à pas',
        summary: 'Une méthode manuelle prudente.',
        blocks: [
          {
            kind: 'steps',
            items: [
              'Vérifier le sens d’action et les échelles en mode manuel.',
              'Commencer en P seul, avec un gain faible, et augmenter jusqu’à une réponse vive mais stable.',
              'Ajouter l’intégrale en partant d’un Ti proche de la constante de temps du procédé.',
              'N’ajouter la dérivée que pour un procédé lent (température) et une mesure peu bruitée.',
              'Tester un changement de consigne ET une perturbation.',
            ],
          },
          { kind: 'p', text: 'Le bloc PID doit être appelé à période fixe : alarme cyclique (OB30) avec PID_Compact chez Siemens ; appel cadencé, par exemple avec SAMPLETM, chez Schneider.' },
        ],
      },
    ],
  },
  {
    id: 'gemma',
    group: 'Procédé et conduite',
    icon: 'cog-outline',
    title: 'Modes de marche et GEMMA',
    summary: 'Production, arrêts et défaillances : tout prévoir avant de coder.',
    minutes: 8,
    fiches: [
      {
        id: 'gemma-familles',
        icon: '🗺️',
        title: 'Trois familles de modes',
        summary: 'A, F et D.',
        blocks: [
          {
            kind: 'table',
            head: ['Famille', 'Contenu', 'Exemples'],
            rows: [
              ['F', 'fonctionnement', 'F1 production, F4 marche manuelle'],
              ['A', 'arrêt', 'A1 état initial, A2 arrêt en fin de cycle'],
              ['D', 'défaillance', 'D1 arrêt d’urgence, D2 diagnostic'],
            ],
          },
          { kind: 'p', text: 'Le GEMMA est une grille : on ne garde que les modes utiles à la machine, et on écrit la condition de chaque passage de l’un à l’autre. Les questions oubliées apparaissent avant la mise en service.' },
        ],
      },
      {
        id: 'gemma-auto-manu',
        icon: '🎚️',
        title: 'Auto, manuel, local, distance',
        summary: 'Qui a la main ?',
        blocks: [
          {
            kind: 'list',
            items: [
              'Auto : la séquence commande. Manuel : l’opérateur commande, les sécurités restent actives.',
              'Local / distance : pupitre machine ou supervision, jamais les deux à la fois.',
              'Le passage auto → manuel se fait sans à-coup : la consigne manuelle reprend la dernière valeur.',
              'Le mode en cours est toujours affiché en supervision.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'supervision',
    group: 'Supervision et réseaux',
    icon: 'monitor-dashboard',
    title: 'La supervision (SCADA)',
    summary: 'Variables, synoptiques, historisation et bon usage des couleurs.',
    minutes: 12,
    quiz: 'supervision',
    lab: 'alarmes',
    fiches: [
      {
        id: 'sup-archi',
        icon: '🖥️',
        title: 'L’architecture',
        summary: 'De l’automate au poste opérateur.',
        blocks: [
          {
            kind: 'steps',
            items: [
              'L’automate exécute le contrôle : il doit rester sûr si la supervision tombe.',
              'Le serveur d’acquisition lit les variables (OPC UA, Modbus TCP, pilote natif).',
              'Le serveur d’alarmes horodate et suit les acquittements.',
              'L’historien archive les mesures.',
              'Les postes clients affichent les synoptiques.',
            ],
          },
          { kind: 'warn', items: ['Aucune sécurité ne se programme dans la supervision : elle peut être arrêtée, déconnectée ou redémarrée à tout moment.'] },
        ],
      },
      {
        id: 'sup-tags',
        icon: '🏷️',
        title: 'Préparer l’échange avec l’automate',
        summary: 'Une interface propre, un seul format.',
        blocks: [
          {
            kind: 'list',
            items: [
              'Une structure par type d’équipement (états, mesures, commandes, défauts), identique pour tous les moteurs.',
              'Des variables groupées et contiguës : moins de trames, rafraîchissement plus rapide.',
              'Une commande de la supervision est une impulsion remise à zéro par l’automate, pas un bit maintenu.',
              'Un bit de vie (compteur qui tourne) détecte une communication figée.',
              'La qualité de la variable s’affiche : une valeur « mauvaise qualité » ne doit pas passer pour une vraie mesure.',
            ],
          },
        ],
      },
      {
        id: 'sup-alarmes',
        icon: '🔔',
        title: 'Des alarmes utiles',
        summary: 'Une alarme = une action attendue de l’opérateur.',
        blocks: [
          {
            kind: 'list',
            items: [
              'Si l’opérateur n’a rien à faire, c’est un événement, pas une alarme.',
              'Texte clair : équipement, défaut, conduite à tenir.',
              'Bande morte et temporisation évitent les alarmes qui battent.',
              'Horodater à la source quand l’ordre des défauts compte.',
              'Couleurs vives réservées aux anomalies ; fond neutre pour l’état normal (ISA-101).',
            ],
          },
          { kind: 'p', text: 'Références : ISA-18.2 et IEC 62682 pour la gestion des alarmes, ISA-101 pour les interfaces.' },
        ],
      },
    ],
  },
  {
    id: 'scada-outils',
    group: 'Supervision et réseaux',
    icon: 'chart-line',
    title: 'Panorama, ICONICS, CIMPLICITY',
    summary: 'Le vocabulaire des trois produits et la méthode commune.',
    minutes: 10,
    quiz: 'supervision',
    fiches: [
      {
        id: 'scada-tab',
        icon: '🧭',
        title: 'Se repérer dans les trois produits',
        summary: 'Éditeur, conduite, alarmes, historique.',
        blocks: [
          {
            kind: 'table',
            head: ['', 'Panorama', 'ICONICS', 'CIMPLICITY'],
            rows: [
              ['Éditeur', 'Codra', 'Mitsubishi Electric Iconics', 'Velotic (ex-GE Vernova)'],
              ['Produit', 'Panorama E2', 'GENESIS64, puis GENESIS 11', 'Proficy CIMPLICITY'],
              ['Synoptiques', 'vues / synoptiques', 'GraphWorX64', 'CimEdit, CimView'],
              ['Alarmes', 'alarmes de l’application', 'AlarmWorX64', 'Alarm Viewer'],
              ['Historique', 'Panorama H2 (Historian)', 'Hyper Historian', 'Proficy Historian'],
            ],
          },
          { kind: 'p', text: 'CIMPLICITY a changé de mains en 2026 (de GE Vernova à Velotic) et ICONICS de nom en 2025 : l’ancien nom figure encore sur beaucoup d’installations. Vérifie toujours la documentation de la version installée sur le site.' },
        ],
      },
      {
        id: 'scada-objet',
        icon: '🧩',
        title: 'Penser « modèle », pas « copier-coller »',
        summary: 'Le point commun des trois outils.',
        blocks: [
          { kind: 'p', text: 'Les trois produits permettent de définir un équipement type (moteur, vanne, pompe) avec ses variables, son symbole et ses alarmes, puis de le réutiliser. Le modèle doit être le reflet exact du FB (Siemens) ou du DFB (Schneider).' },
          {
            kind: 'steps',
            items: [
              'Figer la structure d’échange automate : UDT ou DDT.',
              'Créer le modèle d’équipement correspondant en supervision.',
              'Instancier avec une règle de nommage commune, par exemple ZONE_EQUIP_NUM.',
              'Tester une instance complète (états, commandes, alarmes) avant de dupliquer.',
            ],
          },
        ],
      },
      {
        id: 'scada-connexion',
        icon: '🔌',
        title: 'Raccorder les automates',
        summary: 'Le choix du protocole selon la marque.',
        blocks: [
          {
            kind: 'table',
            head: ['Automate', 'Accès courant', 'À préparer'],
            rows: [
              ['S7-1500 / 1200', 'OPC UA', 'activer le serveur, certificats, licence'],
              ['S7 (pilote S7)', 'TCP 102', 'PUT/GET autorisé, DB non optimisés'],
              ['M340 / M580', 'Modbus TCP 502', 'variables localisées en %MW'],
              ['Mixte', 'serveur OPC UA tiers', 'un seul point d’accès'],
            ],
          },
          { kind: 'warn', items: ['Valeur figée ? Contrôle dans l’ordre : bit de vie, qualité de la variable, adresse, type et ordre des octets.'] },
        ],
      },
    ],
  },
  {
    id: 'reseaux',
    group: 'Supervision et réseaux',
    icon: 'lan',
    title: 'Réseaux industriels',
    summary: 'PROFINET, Modbus TCP, OPC UA : rôles et diagnostic.',
    minutes: 10,
    quiz: 'supervision',
    fiches: [
      {
        id: 'res-tab',
        icon: '🌐',
        title: 'Les protocoles à connaître',
        summary: 'Terrain ou échange d’informations.',
        blocks: [
          {
            kind: 'table',
            head: ['Protocole', 'Usage', 'Repère'],
            rows: [
              ['PROFINET', 'E/S déportées Siemens', 'nom d’appareil, pas seulement l’IP'],
              ['Modbus TCP', 'échange simple, universel', 'port 502, registres 16 bits'],
              ['EtherNet/IP', 'E/S, monde CIP', 'M580, Rockwell'],
              ['OPC UA', 'supervision, MES', 'port 4840, sécurité intégrée'],
              ['Modbus RTU', 'liaison série RS-485', 'terminaisons, adresse esclave'],
            ],
          },
          { kind: 'p', text: 'Modbus n’a ni authentification ni chiffrement : la protection vient du cloisonnement du réseau.' },
        ],
      },
      {
        id: 'res-modbus',
        icon: '📮',
        title: 'Lire une trame Modbus',
        summary: 'Fonction, adresse, quantité.',
        blocks: [
          {
            kind: 'table',
            head: ['Code', 'Action'],
            rows: [
              ['01 / 02', 'lire des bits (sorties / entrées)'],
              ['03', 'lire des registres de maintien'],
              ['04', 'lire des registres d’entrée'],
              ['05 / 06', 'écrire un bit / un registre'],
              ['15 / 16', 'écrire plusieurs bits / registres'],
            ],
          },
          { kind: 'p', text: 'Exception 02 = adresse invalide, exception 01 = fonction non prise en charge. Une exception prouve que la liaison fonctionne : le problème est dans la demande.' },
        ],
      },
      {
        id: 'res-diag',
        icon: '🔍',
        title: 'Dépanner une communication',
        summary: 'Du câble vers l’application.',
        blocks: [
          {
            kind: 'steps',
            items: [
              'LED de liaison et câble.',
              'Adresse IP, masque, doublon éventuel.',
              'Ping depuis le poste de supervision.',
              'Port ouvert (pare-feu) : 102, 502 ou 4840.',
              'Droits : PUT/GET, certificat OPC UA, nombre de connexions.',
              'Adresse, type et ordre des octets de la variable.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'reflexes',
    group: 'Sécurité et méthode',
    icon: 'clipboard-check-outline',
    title: 'Les réflexes à adopter',
    summary: 'Modifier, télécharger, consigner, forcer : la méthode complète.',
    minutes: 15,
    quiz: 'reflexes',
    fiches: COURSE_FICHES,
  },
  {
    id: 'securite-fonctionnelle',
    group: 'Sécurité et méthode',
    icon: 'shield-alert-outline',
    title: 'Sécurité machine et cybersécurité',
    summary: 'PL, SIL, automates de sécurité et cloisonnement IEC 62443.',
    minutes: 12,
    quiz: 'process',
    machine: 'pniveau',
    fiches: [
      {
        id: 'secu-plsil',
        icon: '🦺',
        title: 'PL et SIL',
        summary: 'Mesurer la fiabilité d’une fonction de sécurité.',
        blocks: [
          { kind: 'p', text: 'L’analyse de risque fixe un niveau requis : PL a à e (ISO 13849-1) ou SIL 1 à 3 (IEC 62061). Il s’applique à la chaîne complète : capteur, traitement, actionneur.' },
          {
            kind: 'list',
            items: [
              'Un programme standard ne réalise pas une fonction de sécurité : il faut un relais de sécurité ou un automate de sécurité (S7-1500F, M580 Safety).',
              'Double canal et contrôle de discordance : deux contacts d’AU qui ne changent pas ensemble révèlent un défaut.',
              'Boucle de retour : un contacteur collé interdit le réarmement.',
              'Le réarmement est volontaire et ne remet jamais la machine en marche à lui seul.',
            ],
          },
          { kind: 'warn', items: ['Les exercices d’arrêt d’urgence de l’application illustrent la logique. Ils ne remplacent pas une étude de sécurité.'] },
        ],
      },
      {
        id: 'secu-cyber',
        icon: '🔐',
        title: 'Cybersécurité industrielle',
        summary: 'Les gestes de base (IEC 62443).',
        blocks: [
          {
            kind: 'list',
            items: [
              'Zones et conduits : l’automatisme séparé de la bureautique, flux autorisés un par un.',
              'Mots de passe par défaut changés, niveau de protection de la CPU activé.',
              'Télémaintenance ouverte à la demande, tracée, avec authentification forte.',
              'Clés USB et PC de maintenance contrôlés.',
              'Sauvegardes hors ligne, avec restauration réellement testée.',
            ],
          },
          { kind: 'p', text: 'Les incidents de l’atelier (capteur forcé, sortie piratée) montrent la dernière barrière : un programme qui détecte les incohérences.' },
        ],
      },
    ],
  },
];

export const moduleById = (id: string | undefined) => MODULES.find((m) => m.id === id);
