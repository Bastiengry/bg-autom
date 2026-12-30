export interface Release {
  version: string;
  date: string;
  notes: string[];
}

/** Du plus récent au plus ancien. La première entrée doit correspondre à app.json et package.json. */
export const CHANGELOG: Release[] = [
  {
    version: '0.5.0',
    date: '30/12/2026',
    notes: [
      'Navigation par onglets : Accueil, Apprendre, Atelier, Quiz, Profil.',
      'Parcours de 17 cours, orienté Siemens et Schneider, avec la supervision (Panorama, ICONICS, CIMPLICITY).',
      '6 labos interactifs : logique, numération, 4–20 mA, temporisations, PID, alarmes.',
      '4 nouvelles machines : four, portail, mélangeur, mise en carton.',
      'Table d’adressage et export du Ladder en SCL (TIA Portal) ou ST (Control Expert).',
      '4 nouveaux quiz et suivi de la progression.',
      'Correction : une temporisation TOF ne s’active plus toute seule au démarrage.',
    ],
  },
  { version: '0.4.0', date: '', notes: ['6 machines, éditeurs Grafcet, Ladder et Blocs, incidents, quiz et fiches réflexes.'] },
];
