import type { ArtId } from './artIds';
import { CONTROL_QUIZ, FUNDAMENTALS_QUIZ, SCADA_QUIZ, VENDOR_QUIZ } from './quizExtra';

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correct: number;
  explain: string;
  art?: ArtId;
}

export interface QuizDef {
  id: string;
  icon: string;
  title: string;
  desc: string;
  questions: QuizQuestion[];
}

export interface RunQuestion {
  id: string;
  prompt: string;
  options: string[];
  correct: number;
  explain: string;
  art?: ArtId;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function prepareRun(questions: QuizQuestion[]): RunQuestion[] {
  return shuffle(questions).map((q) => {
    const answer = q.options[q.correct];
    const options = shuffle(q.options);
    return { ...q, options, correct: options.indexOf(answer) };
  });
}

export const REFLEXES_QUIZ: QuizDef = {
  id: 'reflexes',
  icon: '🛠️',
  title: 'Réflexes : mise à jour & précautions',
  desc: "Que faire avant, pendant et après la modification d'un programme automate ? Sauvegarde, simulation, téléchargement, essais : la méthode complète.",
  questions: [
    {
      id: 'ref-save-first',
      prompt: "Avant de modifier un programme dans l'automate, le tout premier réflexe est :",
      options: [
        'Sauvegarder le programme actuellement dans l’automate',
        'Éteindre puis rallumer l’automate',
        'Supprimer l’ancien programme pour faire de la place',
        'Modifier directement en ligne, c’est réversible',
      ],
      correct: 0,
      explain:
        'On conserve toujours une version de secours : si le nouveau programme pose problème, on peut revenir en arrière en quelques secondes.',
    },
    {
      id: 'ref-simul',
      prompt: 'Avant de télécharger un programme modifié sur une machine réelle, il faut :',
      options: [
        'Le tester en simulation et vérifier les scénarios de sécurité',
        'Le télécharger directement, on corrigera en marche',
        'Le confier à l’opérateur pour qu’il le teste',
        'Attendre la prochaine panne de la machine',
      ],
      correct: 0,
      explain:
        'La simulation répare les erreurs de logique sans aucun risque. Sur une vraie machine, une erreur peut casser du matériel ou blesser quelqu’un.',
    },
    {
      id: 'ref-download-stop',
      prompt: 'Le téléchargement d’un programme vers l’automate doit se faire :',
      options: [
        'Automate en STOP, procédé à l’arrêt et consigné si nécessaire',
        'Machine en production, pour vérifier en conditions réelles',
        'Uniquement pendant que le cycle tourne',
        'N’importe quand, le téléchargement est sans effet',
      ],
      correct: 0,
      explain:
        'Pendant un téléchargement les sorties sont réinitialisées : une machine en mouvement pourrait continuer sur son inertie ou redémarrer brutalement.',
    },
    {
      id: 'ref-operators',
      prompt: 'Qui faut-il informer avant d’intervenir sur une machine en production ?',
      options: [
        'Les opérateurs concernés (et la hiérarchie / maintenance)',
        'Personne, c’est un travail individuel',
        'Uniquement le fournisseur de l’automate',
        'Personne tant que la modification n’est pas terminée',
      ],
      correct: 0,
      explain:
        'Les opérateurs doivent savoir que la machine va s’arrêter et pourquoi. Un arrêt non annoncé est un accident en préparation.',
    },
    {
      id: 'ref-dry-run',
      prompt: 'Après un téléchargement, que faire avant de laisser la machine produire ?',
      options: [
        'Un essai à vide : vérifier chaque mouvement et chaque sécurité',
        'Lancer la cadence nominale tout de suite',
        'Rien : la simulation a déjà tout prouvé',
        'Appuyer sur ARRÊT D’URGENCE pour vérifier qu’il marche',
      ],
      correct: 0,
      explain:
        'L’essai à vide (sans produit ni pièce, à vitesse réduite si possible) valide le comportement réel : capteurs, actions, fins de course.',
    },
    {
      id: 'ref-aru-reset',
      prompt: 'Un ARRÊT D’URGENCE vient d’être déclenché. Avant de réarmer :',
      options: [
        'Chercher et corriger la cause du déclenchement',
        'Réarmer aussitôt pour relancer la production',
        'Shunter le capteur qui a tout arrêté',
        'Couper l’alimentation de l’automate',
      ],
      correct: 0,
      explain:
        'Réarmer sans comprendre la cause, c’est recréer la situation dangereuse. Le coup de poing signale un problème : on l’identifie d’abord.',
    },
    {
      id: 'ref-sensor-defaillant',
      prompt: 'Un capteur de sécurité reste défaillant sur la machine. Le bon réflexe :',
      options: [
        'Le signaler et faire intervenir la maintenance',
        'Le shunter pour que la ligne continue de tourner',
        'Désactiver l’alarme correspondante',
        'Forcer la sortie associée à 1 en attendant',
      ],
      correct: 0,
      explain:
        'Shunter ou forcer un capteur de sécurité retire la protection sans rien dire à personne. C’est l’erreur qui transforme un incident en accident.',
    },
    {
      id: 'ref-loto',
      prompt: 'À quoi sert la consignation (LOTO : Lock Out / Tag Out) ?',
      options: [
        'Isoler les énergies et empêcher toute remise en service involontaire',
        'Mettre un mot de passe sur le programme automate',
        'Sauvegarder le programme sur une clé USB',
        'Étiqueter les câbles de l’armoire',
      ],
      correct: 0,
      explain:
        'Consigner = couper et verrouiller les énergies (électrique, pneumatique, hydraulique) et poser une étiquette nominative, avant toute intervention mécanique.',
    },
    {
      id: 'ref-forcing',
      prompt: 'Forcer une sortie (l’écrire à 1 ou à 0 à la main) est admis :',
      options: [
        'Uniquement en mode test, procédé à l’arrêt, avec autorisation',
        'En production, pour débloquer rapidement la ligne',
        'N’importe quand, un forçage est toujours réversible',
        'Seulement sur les sorties qui ne bougent pas',
      ],
      correct: 0,
      explain:
        'Un forçage déclenche un actionneur réel. Il se fait procédé à l’arrêt, posé, retiré et documenté — jamais pour « faire tourner » la machine.',
    },
    {
      id: 'ref-online-edit',
      prompt: 'Une modification faite directement en ligne (machine qui tourne) doit être :',
      options: [
        'Revérifiée et testée avant de laisser la machine continuer',
        'Considérée comme validée, puisque l’automate l’a acceptée',
        'Effacée automatiquement au prochain cycle',
        'Interdite seulement sur les grosses machines',
      ],
      correct: 0,
      explain:
        'L’automate exécute ce qu’on lui écrit, juste ou faux. Une modification en ligne n’est validée qu’après vérification complète du comportement.',
    },
    {
      id: 'ref-versioning',
      prompt: 'Pour retrouver un programme fiable dans plusieurs mois, la bonne pratique est :',
      options: [
        'Numéroter les versions, dater, commenter et documenter chaque modification',
        'Se souvenir de ce qui a été fait',
        'Garder uniquement la dernière version, pour gagner de la place',
        'Noter les modifications sur un post-it dans l’armoire',
      ],
      correct: 0,
      explain:
        'Version + date + auteur + commentaire : c’est ce qui permet de comprendre un programme (et de repartir d’une version saine) longtemps après.',
    },
    {
      id: 'ref-run-no-motion',
      prompt: "L'automate est en RUN mais la machine ne réagit plus. Premier réflexe :",
      options: [
        'Vérifier le mode de marche et les entrées réelles (capteurs, alimentation)',
        'Retélécharger le programme',
        'Modifier le programme pour compenser',
        'Appuyer sur tous les boutons pour débloquer',
      ],
      correct: 0,
      explain:
        'On diagnostique du concret vers le programme : état de l’automate, mode de marche, entrées effectivement reçues. Modifier le programme à l’aveugle masque la panne.',
    },
    {
      id: 'ref-dry-run-def',
      prompt: 'Qu’est-ce qu’un « essai à vide » ?',
      options: [
        'Faire fonctionner la machine sans produit ni pièce, à vitesse réduite si possible',
        'Faire tourner la machine à pleine charge pour voir',
        'Tester le programme uniquement en simulation',
        'Couper l’alimentation des actionneurs',
      ],
      correct: 0,
      explain:
        'Sans produit ni pièce, une erreur de programmation dérange mais ne détruit rien. C’est l’étape entre la simulation et la production réelle.',
    },
    {
      id: 'ref-password',
      prompt: 'Protéger l’accès à l’automate par un mot de passe sert à :',
      options: [
        'Empêcher les modifications non autorisées du programme',
        'Accélérer le cycle de balayage',
        'Chiffrer les capteurs',
        'Rendre la machine plus rapide',
      ],
      correct: 0,
      explain:
        'Sans protection, n’importe qui avec le logiciel peut écraser le programme. Le mot de passe + la sauvegarde régulière protègent le travail de tous.',
    },
    {
      id: 'ref-save-timing',
      prompt: 'La sauvegarde du programme en cours avant une mise à jour se fait :',
      options: [
        'Avant toute modification, sur un support fiable',
        'Une fois le nouveau programme validé',
        'Jamais : l’automate conserve son programme en mémoire',
        'Seulement lors des grosses révisions',
      ],
      correct: 0,
      explain:
        'La sauvegarde se fait AVANT : une fois la modification commencée, l’ancien programme peut déjà être altéré dans l’automate ou le PC.',
    },
    {
      id: 'ref-doc',
      prompt: 'Une bonne documentation d’un programme automate contient :',
      options: [
        'Commentaires des lignes clés, listes des E/S, versions et dates des modifications',
        'Uniquement le code source, le reste est superflu',
        'Le nom du fournisseur et le numéro de série',
        'Les photos de la machine',
      ],
      correct: 0,
      explain:
        'Le prochain intervenant (souvent vous, dans 6 mois) doit comprendre les intentions : commentaires, table des E/S, historique des versions.',
    },
  ],
};

export const IMAGE_QUIZ: QuizDef = {
  id: 'images',
  icon: '👁️',
  title: 'Reconnaissance : symboles & composants',
  desc: 'Un symbole ou un composant s’affiche : à toi de le reconnaître parmi 4 propositions.',
  questions: [
    {
      id: 'img-contact-no',
      art: 'contact-no',
      prompt: 'Que représente ce symbole dans un programme Ladder ?',
      options: [
        'Un contact à fermeture (NO : normalement ouvert)',
        'Un contact à ouverture (NF : normalement fermé)',
        'Une bobine de sortie',
        'Un bouton poussoir à verrouillage',
      ],
      correct: 0,
      explain: 'Deux traits parallèles sans barre oblique : contact normalement ouvert, passant quand la condition est vraie.',
    },
    {
      id: 'img-contact-nf',
      art: 'contact-nf',
      prompt: 'Que représente ce symbole dans un programme Ladder ?',
      options: [
        'Un contact à ouverture (NF : normalement fermé)',
        'Un contact à fermeture (NO : normalement ouvert)',
        'Une bobine de mise à 1 (Set)',
        'Une résistance de décharge',
      ],
      correct: 0,
      explain: 'La barre oblique à travers le contact indique un contact NF : il conduit quand la variable est fausse.',
    },
    {
      id: 'img-coil',
      art: 'coil',
      prompt: 'Que représente ce symbole Ladder ?',
      options: [
        'Une bobine de sortie (actionne l’élément associé)',
        'Un contact à fermeture',
        'Un compteur d’impulsions',
        'Un capteur de courant',
      ],
      correct: 0,
      explain: 'Les parenthèses représentent la bobine : c’est l’élément de sortie, à droite de la ligne.',
    },
    {
      id: 'img-coil-set',
      art: 'coil-set',
      prompt: 'Que fait cette bobine particulière ?',
      options: [
        'Elle met la sortie à 1 et la maintient jusqu’à un ordre Reset',
        'Elle met la sortie à 0 et la maintient',
        'Elle compte les fronts montants',
        'Elle retarde l’activation de la sortie',
      ],
      correct: 0,
      explain: 'La bobine Set (S) verrouille la sortie à 1 ; seul un Reset (R) la remet à 0. Idéal pour mémoriser une demande.',
    },
    {
      id: 'img-ton',
      art: 'ton',
      prompt: 'Que fait ce bloc utilisé en Ladder ?',
      options: [
        'Il retarde la mise à 1 de sa sortie quand son entrée devient vraie (TON)',
        'Il retarde la mise à 0 de sa sortie (TOF)',
        'Il produit une impulsion d’une durée fixe (TP)',
        'Il compte jusqu’à sa préréglage',
      ],
      correct: 0,
      explain: 'TON = temporisation à l’enclenchement : l’entrée passe à 1, la sortie attend la durée PT puis passe à 1.',
    },
    {
      id: 'img-inductive',
      art: 'inductive',
      prompt: 'Quel capteur est représenté ?',
      options: [
        'Un capteur inductif (détection de pièces métalliques)',
        'Un capteur photoélectrique (barrage optique)',
        'Un capteur de pression',
        'Un codeur optique',
      ],
      correct: 0,
      explain: 'Le losange est le symbole du capteur inductif : sans contact, il détecte les métaux à quelques millimètres.',
    },
    {
      id: 'img-photoelectric',
      art: 'photoelectric',
      prompt: 'Quel capteur est représenté ?',
      options: [
        'Un capteur photoélectrique : émetteur + récepteur (barrage optique)',
        'Un capteur inductif (métaux)',
        'Un capteur capacitif (tous matériaux)',
        'Un capteur ultrason',
      ],
      correct: 0,
      explain: 'Le faisceau en pointillés entre émetteur et récepteur : la détection se fait par coupure (ou réflexion) du rayon.',
    },
    {
      id: 'img-pushbutton',
      art: 'pushbutton',
      prompt: 'Quel composant est représenté ?',
      options: [
        'Un bouton poussoir (retour automatique au relâchement)',
        'Un interrupteur à bascule maintenu',
        'Un arrêt d’urgence coup de poing',
        'Un fin de course mécanique',
      ],
      correct: 0,
      explain:
        'Le poussoir revient seul après l’appui : l’ordre ne dure qu’un instant, d’où l’obligation de le mémoriser dans le programme.',
    },
    {
      id: 'img-estop',
      art: 'estop',
      prompt: 'Quel composant est représenté ?',
      options: [
        'Un arrêt d’urgence (bouton coup de poing, à déverrouillage par rotation)',
        'Un bouton poussoir vert de marche',
        'Un interrupteur de sécurité à clé',
        'Une balise de signalisation',
      ],
      correct: 0,
      explain:
        'Coup de poing rouge sur fond jaune : il coupe la mise en marche de la machine. Après déclenchement : on cherche la cause AVANT de réarmer.',
    },
    {
      id: 'img-motor',
      art: 'motor',
      prompt: 'Que représente ce symbole ?',
      options: [
        'Un moteur (électrique)',
        'Une pompe hydraulique',
        'Un voyant de signalisation',
        'Un contacteur de puissance',
      ],
      correct: 0,
      explain: 'Le cercle avec la lettre M est le symbole du moteur : c’est une sortie de l’automate, pilotée par contacteur.',
    },
    {
      id: 'img-valve',
      art: 'valve',
      prompt: 'Quel composant est représenté ?',
      options: [
        'Une électrovanne (vanne pilotée par solénoïde)',
        'Une vanne manuelle à volant',
        'Un clapet anti-retour',
        'Une pompe centrifuge',
      ],
      correct: 0,
      explain: 'Deux triangles opposés = le corps de vanne ; le carré au-dessus est le solénoïde qui la commande.',
    },
    {
      id: 'img-tank',
      art: 'tank',
      prompt: 'Que représente ce schéma ?',
      options: [
        'Une cuve avec trois capteurs de niveau : bas, moyen, haut',
        'Une chaudière avec une résistance de chauffe',
        'Un réservoir sous pression avec manomètre',
        'Un bac de décantation avec vidange',
      ],
      correct: 0,
      explain: 'BS (bas), BM (moyen), BH (haut) : les trois niveaux classiques d’une cuve de process, entrées de l’automate.',
    },
    {
      id: 'img-traffic-light',
      art: 'traffic-light',
      prompt: 'Que représente ce composant ?',
      options: [
        'Un feu tricolore (rouge, orange, vert)',
        'Une balise tournante d’alarme',
        'Un indicateur à trois états',
        'Un feu de signalisation ferroviaire',
      ],
      correct: 0,
      explain: 'Trois lampes empilées : le carrefour de l’app compte deux feux R/O/V dont l’interdiction croisées est primordiale.',
    },
    {
      id: 'img-barrier',
      art: 'barrier',
      prompt: 'Que représente ce composant ?',
      options: [
        'Une barrière levante (passage à niveau)',
        'Une porte de garage sectionnelle',
        'Un tourniquet d’accès',
        'Une barrière infrarouge de sécurité',
      ],
      correct: 0,
      explain: 'Le lisse rouge et blanc pivotant : sur le passage à niveau de l’app, sa descente doit précéder l’arrivée du train.',
    },
    {
      id: 'img-grafcet-step',
      art: 'grafcet-step',
      prompt: 'Que représente cette figure ?',
      options: [
        'Une étape Grafcet avec son action et sa transition de sortie',
        'Une ligne de programme Ladder',
        'Un organigramme de maintenance',
        'Un chronogramme de temporisation',
      ],
      correct: 0,
      explain: 'Le carré numéroté est l’étape (actions associées) ; sous elle, la transition porte la condition de passage à la suivante.',
    },
    {
      id: 'img-pilot-light',
      art: 'pilot-light',
      prompt: 'Que représente ce symbole ?',
      options: [
        'Un voyant de signalisation (lampe de panneau)',
        'Un phare de machine mobile',
        'Un capteur de luminosité',
        'Un fusible sectionné',
      ],
      correct: 0,
      explain: 'Le cercle barré d’une croix : la lampe de signalisation, une sortie de l’automate (voyants vert/rouge de la cuve).',
    },
  ],
};

export const VOCAB_QUIZ: QuizDef = {
  id: 'vocab',
  icon: '🔤',
  title: 'Vocabulaire de l’automate',
  desc: 'Entrées, sorties, relais internes, cycle, temporisations : les mots de base, sans lesquels rien ne se comprend.',
  questions: [
    {
      id: 'voc-input',
      prompt: 'Une entrée de l’automate, c’est :',
      options: [
        'Une information envoyée À l’automate (bouton, capteur)',
        'Un ordre envoyé au procédé (vanne, moteur)',
        'Une variable interne de l’automate',
        'Un câble d’alimentation',
      ],
      correct: 0,
      explain: 'Entrée = l’automate écoute. Sortie = l’automate agit. Confondre les deux est l’erreur de débutant classique.',
    },
    {
      id: 'voc-output',
      prompt: 'Une sortie de l’automate, c’est :',
      options: [
        'Un ordre envoyé au procédé (vanne, pompe, feu, voyant)',
        'Une information venant d’un capteur',
        'Un message affiché à l’écran',
        'Une mémoire interne',
      ],
      correct: 0,
      explain: 'Les sorties correspondent aux préactions : elles portent l’énergie vers les actionneurs.',
    },
    {
      id: 'voc-internal',
      prompt: 'Un relais interne (M1, R-DESC…), c’est :',
      options: [
        'Une variable mémoire de l’automate, invisible sur la machine',
        'Un petit relais électromécanique dans l’armoire',
        'Une entrée réservée à la maintenance',
        'Le fusible interne de l’automate',
      ],
      correct: 0,
      explain: 'Il n’existe que dans le programme : il sert à mémoriser un état (une phase, une demande) entre deux cycles.',
    },
    {
      id: 'voc-cycle',
      prompt: 'Le cycle de l’automate (ici 100 ms), c’est :',
      options: [
        'Un balayage complet : lecture des entrées → calcul du programme → écriture des sorties',
        'Le temps d’un cycle de production de la machine',
        'Le temps de chargement du programme',
        'La période de sauvegarde automatique',
      ],
      correct: 0,
      explain: 'Entrées figées, calcul, sorties mises à jour, et on recommence. Un poussoir peut donc être « vu » un seul cycle.',
    },
    {
      id: 'voc-ton-tof',
      prompt: 'Quelle est la différence entre TON et TOF ?',
      options: [
        'TON retarde le passage à 1 de la sortie ; TOF retarde le passage à 0',
        'TON compte en secondes ; TOF compte en minutes',
        'TON fonctionne au front montant ; TOF au front descendant uniquement',
        'Aucune, ce sont deux noms du même bloc',
      ],
      correct: 0,
      explain: 'TON = temporisation à l’enclenchement (retard ON). TOF = à la déclenchement : la sortie retombe avec retard.',
    },
    {
      id: 'voc-set-reset',
      prompt: 'Une bobine Set (S), à la différence d’une bobine simple :',
      options: [
        'Maintient la sortie à 1 jusqu’à ce qu’un Reset (R) la remette à 0',
        'Inverse l’état de la sortie à chaque cycle',
        'Ne fonctionne qu’avec une temporisation',
        'Doit être activée à chaque cycle pour rester à 1',
      ],
      correct: 0,
      explain: 'Bobine simple = l’état suit la condition à chaque cycle. Set/Reset = mémorisation, idéale pour un poussoir.',
    },
    {
      id: 'voc-edge',
      prompt: 'Un front montant, c’est :',
      options: [
        'Le passage d’une variable de 0 à 1 (l’instant de l’appui)',
        'Le passage de 1 à 0',
        'Un niveau maintenu à 1',
        'Une oscillation rapide du signal',
      ],
      correct: 0,
      explain: 'Le front montant ne dure qu’un instant : parfait pour compter un appui ou déclencher une action une seule fois.',
    },
    {
      id: 'voc-grafcet-transition',
      prompt: 'Dans un Grafcet, une transition :',
      options: [
        'Indique la condition qui permet de passer de l’étape courante à la suivante',
        'Représente une action à exécuter',
        'Mémorise l’étape active',
        'Compte les cycles écoulés',
      ],
      correct: 0,
      explain: 'Étape = ce que la machine fait. Transition = quand elle a le droit de passer à la suite.',
    },
    {
      id: 'voc-ctu',
      prompt: 'Un compteur CTU :',
      options: [
        'Incrémente à chaque impulsion sur son entrée de comptage, jusqu’à sa préréglage',
        'Décrémente à chaque cycle',
        'Mesure une durée entre deux fronts',
        'Compte le nombre d’entrées de l’automate',
      ],
      correct: 0,
      explain: 'CTU (count up) : +1 par impulsion. Quand la valeur atteint le preset, sa sortie passe à 1.',
    },
    {
      id: 'voc-pushbutton-memory',
      prompt: 'MARCHE est un bouton poussoir : pourquoi mémoriser la demande dans le programme ?',
      options: [
        'Parce que l’impulsion ne dure qu’un cycle : sans mémoire, l’ordre est perdu',
        'Parce que le bouton est trop lent',
        'Pour éviter d’user le contact',
        'Parce que l’automate interdit les entrées directes',
      ],
      correct: 0,
      explain: 'Étape Grafcet active, ou auto-maintien Ladder (contact du relais en parallèle du bouton) : c’est le cœur pédagogique de la cuve.',
    },
  ],
};

export const PROCESS_QUIZ: QuizDef = {
  id: 'process',
  icon: '⚠️',
  title: 'Sécurité des procédés',
  desc: 'Des situations tirées des machines du labo : qu’est-ce qui est dangereux, et pourquoi ?',
  questions: [
    {
      id: 'pro-pn-danger',
      prompt: 'Passage à niveau : quel est le danger majeur d’un programme trop lent ?',
      options: [
        'Le train arrive sur le passage alors que la barrière est encore ouverte',
        'La barrière se lève trop tôt après le passage',
        'Les feux clignotent sans la barrière',
        'La barrière descend deux fois',
      ],
      correct: 0,
      explain: 'D-1 annonce le train : fermer barrière et feux AVANT qu’il atteigne le passage. La simulation compte ces dangers.',
    },
    {
      id: 'pro-ecluse-porte',
      prompt: 'Écluse : quand peut-on ouvrir une porte du sas ?',
      options: [
        'Uniquement quand les niveaux amont et aval sont égaux',
        'Dès que le bateau est détecté dans le sas',
        'À tout moment, l’eau pousse toujours dans le bon sens',
        'Uniquement la porte aval',
      ],
      correct: 0,
      explain: 'Ouvrir hors égalisation = différence de pression brutale = manœuvre DANGEREUSE (comptée comme telle dans la simulation).',
    },
    {
      id: 'pro-feux-vert',
      prompt: 'Feux de carrefour : quelle situation est absolument interdite ?',
      options: [
        'Le vert (ou l’orange) sur les deux voies en même temps',
        'Le rouge sur les deux voies en même temps',
        'Un orange plus court que le rouge',
        'Les feux éteints à l’arrêt',
      ],
      correct: 0,
      explain: 'Rouge/rouge est sûr (arrêt des deux voies). Vert/vert est le conflit mortel — la simulation compte les conflits.',
    },
    {
      id: 'pro-cuve-debordement',
      prompt: 'Cuve : si le programme laisse la vanne ouverte au-delà de BH, que se passe-t-il ?',
      options: [
        'La cuve déborde : niveau non maîtrisé',
        'La cuve se vide automatiquement',
        'Le capteur BH coupe la vanne lui-même',
        'Rien, BH est juste indicatif',
      ],
      correct: 0,
      explain: 'Un capteur n’agit pas : il informe. Seul le programme ferme la vanne. Un oubli = débordement (sur la vraie machine : produit perdu, sol glissant).',
    },
    {
      id: 'pro-aru-priority',
      prompt: 'Sur toutes les machines : qu’est-ce qui prime sur la continuité de production ?',
      options: [
        'La sécurité des personnes et du matériel',
        'Le comptage des pièces produites',
        'La vitesse du cycle',
        'La lisibilité du programme',
      ],
      correct: 0,
      explain: 'Un programme qui « préfère finir son cycle » avant de tenir compte d’un ARRÊT D’URGENCE est un programme dangereux.',
    },
    {
      id: 'pro-robot-splash',
      prompt: 'Robot de peinture : une éclaboussure hors de la pièce, c’est :',
      options: [
        'Un défaut de programmation à corriger (le pistolet doit s’ouvrir seulement dans la pièce)',
        'Normal, la peinture déborde toujours un peu',
        'La faute du capteur P-M',
        'Un réglage à faire sur la bombe',
      ],
      correct: 0,
      explain: 'La simulation compte chaque éclaboussure : la sortie BOMBE doit être conditionnée à la présence dans la zone de la pièce.',
    },
    {
      id: 'pro-convoyeur-aru',
      prompt: 'Convoyeur : l’ARRÊT D’URGENCE est appuyé pendant un tri. Le programme doit :',
      options: [
        'Couper le moteur et le poussoir immédiatement, sans attendre la fin du cycle',
        'Terminer le colis en cours avant de s’arrêter',
        'Éjecter le colis puis s’arrêter',
        'Ignorer l’ARU, ce n’est pas une entrée de sécurité',
      ],
      correct: 0,
      explain: 'L’ARU coupe au plus vite les mouvements. La reprise se fera dans un état connu et sûr, jamais au milieu d’une action.',
    },
    {
      id: 'pro-unknown-light',
      prompt: 'Sur la machine réelle, un voyant clignote de façon imprévue. On :',
      options: [
        'Diagnostique avant de continuer (et on consigne si une intervention est nécessaire)',
        'Continue, un voyant n’arrête pas une machine',
        'Débranche le voyant pour ne plus le voir',
        'Appuie sur MARCHE plusieurs fois',
      ],
      correct: 0,
      explain: 'Un comportement non prévu est une information. Le masquer ou l’ignorer, c’est travailler avec une machine qu’on ne comprend plus.',
    },
  ],
};

export const QUIZZES: QuizDef[] = [
  FUNDAMENTALS_QUIZ,
  IMAGE_QUIZ,
  VOCAB_QUIZ,
  VENDOR_QUIZ,
  CONTROL_QUIZ,
  SCADA_QUIZ,
  REFLEXES_QUIZ,
  PROCESS_QUIZ,
];

export function quizById(id: string | undefined): QuizDef | undefined {
  return QUIZZES.find((q) => q.id === id);
}
