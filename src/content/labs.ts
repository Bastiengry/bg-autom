import type { IconName } from '../components/iconPaths';

export const LAB_IDS = ['logique', 'numeration', 'analogique', 'tempos', 'pid', 'alarmes'] as const;
export type LabId = (typeof LAB_IDS)[number];

export interface LabDef {
  id: LabId;
  icon: IconName;
  title: string;
  desc: string;
}

export const LABS: LabDef[] = [
  { id: 'logique', icon: 'gate-and', title: 'Portes logiques', desc: 'Bascule les entrées, lis la table de vérité et le schéma à contacts équivalent.' },
  { id: 'numeration', icon: 'numeric', title: 'Mots et numération', desc: 'Un mot de 16 bits vu en décimal, signé, hexadécimal, BCD et octets inversés.' },
  { id: 'analogique', icon: 'sine-wave', title: 'Boucle 4–20 mA', desc: 'Du courant à la valeur brute (27648 ou 10000), puis à la grandeur physique.' },
  { id: 'tempos', icon: 'timer-outline', title: 'TON, TOF, TP', desc: 'Compare les trois temporisations sur un même signal.' },
  { id: 'pid', icon: 'chart-bell-curve-cumulative', title: 'Réglage d’un PID', desc: 'Ajuste Kp, Ti et Td, observe dépassement, écart et temps de réponse.' },
  { id: 'alarmes', icon: 'bell-ring-outline', title: 'Bandeau d’alarmes', desc: 'Apparition, acquittement, disparition et bande morte, comme en supervision.' },
];

export const labById = (id: string | undefined) => LABS.find((l) => l.id === id);
