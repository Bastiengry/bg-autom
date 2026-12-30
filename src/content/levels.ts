import type { MachineId } from '../types';

export const LEVELS: { title: string; machines: { id: MachineId; skill: string }[] }[] = [
  {
    title: 'Débutant',
    machines: [
      { id: 'cuve', skill: 'Mémoriser une demande, auto-maintien' },
      { id: 'feux', skill: 'Séquence et temporisations' },
      { id: 'convoyeur', skill: 'Capteurs et tri' },
    ],
  },
  {
    title: 'Intermédiaire',
    machines: [
      { id: 'portail', skill: 'Verrouillage et sécurité positive' },
      { id: 'conditionnement', skill: 'Compteur CTU et remise à zéro' },
      { id: 'robot', skill: 'Fins de course et aller-retour' },
      { id: 'pniveau', skill: 'Anticipation et état sûr' },
    ],
  },
  {
    title: 'Avancé',
    machines: [
      { id: 'four', skill: 'Analogique, hystérésis, défaut de sonde' },
      { id: 'melangeur', skill: 'Batch, divergence et convergence ET' },
      { id: 'ecluse', skill: 'Séquence à deux sens, interverrouillages' },
    ],
  },
];
