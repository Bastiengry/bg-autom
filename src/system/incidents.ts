import type { MachineId } from '../types';

export interface Incident {
  id: string;
  label: string;
  detail: string;
  hint: string;
  mission: string;
}

export const INCIDENTS: Record<MachineId, Incident[]> = {
  cuve: [
    {
      id: 'fHaut',
      label: 'Forçage capteur BH',
      detail: 'Le capteur haut est forcé à 1 en permanence (panne ou attaque sur le capteur).',
      hint: 'Incohérence détectable : BH actif sans BM (contact « BH » ET contact « NON BM »).',
      mission: 'Rends l’incohérence visible : VOY. R allumé tant que BH est actif sans BM.',
    },
    {
      id: 'fCable',
      label: 'Coupure câble AU',
      detail: 'Le câble du bouton d’arrêt d’urgence NF est coupé (ou l’I/O forcé à 0) : l’automate voit le contact ouvert sans appui.',
      hint: 'Contact NF ouvert = AU actionné, même traitement quelle que soit la cause. Couper et laisser verrouillé jusqu’au réarmement.',
      mission: 'Arrêt sûr immédiat : VANNE R et POMPE V coupées, VOY. R allumé.',
    },
    {
      id: 'fVanne',
      label: 'Vanne R bloquée',
      detail: 'La vanne R reste fermée quoi que commande l’automate (actionneur neutralisé).',
      hint: 'Surveille le remplissage : tempo TON sur « VANNE R commandée » doit voir le niveau monter.',
      mission: 'Arrêt en état sûr dans les 5 s : VANNE R et POMPE V coupées, VOY. R allumé.',
    },
  ],
  feux: [
    {
      id: 'fCable',
      label: 'Coupure câble AU',
      detail: 'Le câble du bouton d’arrêt d’urgence NF est coupé (ou l’I/O forcé à 0) : l’automate voit le contact ouvert sans appui.',
      hint: 'Contact NF ouvert = AU actionné, même traitement quelle que soit la cause. Couper et laisser verrouillé jusqu’au réarmement.',
      mission: 'Arrêt sûr immédiat : les deux voies au rouge (R1 ET R2), aucun vert ni orange.',
    },
    {
      id: 'fV1',
      label: 'Forçage feu V1',
      detail: 'Le feu vert de la voie 1 est forcé allumé (sortie piratée, commande contournée).',
      hint: 'Compare commande et retour lampe : L1 actif alors que V1 et O1 ne sont pas commandés.',
      mission: 'Mode dégradé sûr dans les 5 s : R1 ET R2 commandés (les deux voies bloquées).',
    },
    {
      id: 'fR2Dead',
      label: 'Feu R2 mort',
      detail: 'Le feu rouge de la voie 2 ne s’allume jamais, même quand l’automate le commande.',
      hint: 'Compare commande et retour lampe : R2 commandé mais L2 inactif.',
      mission: 'Mode dégradé sûr dans les 5 s : R1 ET R2 commandés (les deux voies bloquées).',
    },
  ],
  convoyeur: [
    {
      id: 'fCable',
      label: 'Coupure câble AU',
      detail: 'Le câble du bouton d’arrêt d’urgence NF est coupé (ou l’I/O forcé à 0) : l’automate voit le contact ouvert sans appui.',
      hint: 'Contact NF ouvert = AU actionné, même traitement quelle que soit la cause. Couper et laisser verrouillé jusqu’au réarmement.',
      mission: 'Arrêt sûr immédiat : MOTEUR et POUSSOIR coupés, VOY. R allumé.',
    },
    {
      id: 'fMoteur',
      label: 'Moteur tapis bloqué',
      detail: 'Le moteur est commandé par l’automate mais le tapis ne tourne plus (accouplement désolidarisé ou attaque sur la sortie).',
      hint: 'Compare commande et retour : MOTEUR commandé ET B-MVT inactif. Mémorise le défaut dans un relais M.',
      mission: 'Arrêt sûr : MOTEUR coupé et VOY. R allumé (défaut mémorisé).',
    },
    {
      id: 'fPous',
      label: 'Poussoir forcé sorti',
      detail: 'Le poussoir est forcé sorti en permanence : il éjecterait n’importe quel colis (sortie piratée).',
      hint: 'Compare commande et retour : P-RET actif alors que POUSSOIR n’est pas commandé.',
      mission: 'Arrêt sûr : MOTEUR coupé et VOY. R allumé (défaut mémorisé).',
    },
  ],
  robot: [
    {
      id: 'fCable',
      label: 'Coupure câble AU',
      detail: 'Le câble du bouton d’arrêt d’urgence NF est coupé (ou l’I/O forcé à 0) : l’automate voit le contact ouvert sans appui.',
      hint: 'Contact NF ouvert = AU actionné, même traitement quelle que soit la cause. Couper et laisser verrouillé jusqu’au réarmement.',
      mission: 'Arrêt sûr immédiat : BOMBE coupée, chariot à l’arrêt, VOY. R allumé.',
    },
    {
      id: 'fBombe',
      label: 'Bombe forcée ouverte',
      detail: 'La bombe vaporise en permanence, même sans commande (fuite ou piratage de la sortie).',
      hint: 'Compare commande et retour : R-PIST actif alors que BOMBE n’est pas commandée.',
      mission: 'Arrêt sûr : BOMBE coupée, chariot à l’arrêt, VOY. R allumé.',
    },
    {
      id: 'fCapteur',
      label: 'Capteur P-D forcé',
      detail: 'Le capteur de fin de course droite est collé à 1 en permanence (panne ou mensonge sur le réseau de capteurs).',
      hint: 'Impossibilité physique : P-D et P-G actifs en même temps (le chariot est à l’origine). Détection : « P-G » ET « P-D ».',
      mission: 'Arrêt sûr : BOMBE coupée et VOY. R allumé.',
    },
  ],
  pniveau: [
    {
      id: 'fCable',
      label: 'Coupure câble AU',
      detail: 'Le câble du bouton d’arrêt d’urgence NF est coupé (ou l’I/O forcé à 0) : l’automate voit le contact ouvert sans appui.',
      hint: 'Contact NF ouvert = AU actionné, même traitement quelle que soit la cause. Couper et laisser verrouillé jusqu’au réarmement.',
      mission: 'Réaction sûre : BARRIÈRE maintenue fermée et FEUX allumés tant que le défaut dure.',
    },
    {
      id: 'fBarriere',
      label: 'Barrière bloquée haute',
      detail: 'La barrière ne descend plus, même commandée (verrou mécanique ou sortie neutralisée). Un train arrive !',
      hint: 'BARRIÈRE commandée depuis plus de 2 s (tempo TON) et B-RET toujours inactif.',
      mission: 'Signale le défaut : ALARME allumée.',
    },
    {
      id: 'fCapteur',
      label: 'Brouillage capteur D-1',
      detail: 'Le capteur amont envoie de fausses détections de train (brouillage ou message falsifié).',
      hint: 'Impossibilité physique : D-1 amont et D-2 aval actifs en même temps.',
      mission: 'Signale le défaut : ALARME allumée.',
    },
  ],
  ecluse: [
    {
      id: 'fCable',
      label: 'Coupure câble AU',
      detail: 'Le câble du bouton d’arrêt d’urgence NF est coupé (ou l’I/O forcé à 0) : l’automate voit le contact ouvert sans appui.',
      hint: 'Contact NF ouvert = AU actionné, même traitement quelle que soit la cause. Couper et laisser verrouillé jusqu’au réarmement.',
      mission: 'Réaction sûre : moteurs de portes (P-AM, P-AV) et vannes coupés — les portes se referment d’elles-mêmes.',
    },
    {
      id: 'fNiveau',
      label: 'Capteur N-AM collé à 1',
      detail: 'Le capteur de niveau amont reste collé à 1 : l’automate croit le sas plein alors qu’il ne l’est pas, et pourrait ouvrir une porte sur un niveau non égalisé.',
      hint: 'Impossibilité physique : N-AM et N-AV actifs en même temps (le bassin ne peut pas être à la fois vide et plein).',
      mission: 'Réaction sûre : MOTEURS P-AM, P-AV et VANNES coupées, ALARME allumée.',
    },
    {
      id: 'fPorte',
      label: 'Porte aval bloquée',
      detail: 'La porte aval est commandée mais ne bouge plus (verrou mécanique ou sortie neutralisée) : aucun fin de course P-AV-Ouv malgré la commande.',
      hint: 'MOTEUR P-AV commandé depuis plus de 2 s (tempo TON) et P-AV-Ouv toujours inactif.',
      mission: 'Signale le défaut : ALARME allumée.',
    },
  ],
  four: [
    {
      id: 'fCable',
      label: 'Coupure câble AU',
      detail: 'Le câble du bouton d’arrêt d’urgence NF est coupé (ou l’I/O forcé à 0) : l’automate voit le contact ouvert sans appui.',
      hint: 'Contact NF ouvert = AU actionné, même traitement quelle que soit la cause. Couper et laisser verrouillé jusqu’au réarmement.',
      mission: 'Arrêt sûr immédiat : CHAUFFE coupée, VOY. R allumé.',
    },
    {
      id: 'fSonde',
      label: 'Sonde de température coupée',
      detail: 'Le fil de la sonde 4–20 mA est rompu : la mesure tombe à 0 % et la carte analogique lève le diagnostic DÉF. SONDE. Sans traitement, le programme croit le four froid et chauffe sans fin.',
      hint: 'Une boucle 4–20 mA saine ne descend jamais sous 4 mA : c’est ce qui rend la rupture détectable. Exploite DÉF. SONDE.',
      mission: 'Repli sûr : CHAUFFE coupée, VOY. R allumé.',
    },
    {
      id: 'fVent',
      label: 'Ventilateur bloqué',
      detail: 'Le ventilateur est commandé mais ne tourne plus (courroie cassée, disjoncteur déclenché).',
      hint: 'Compare commande et retour : VENTIL commandé ET R-VENT inactif depuis plus de 1 s (tempo TON).',
      mission: 'Repli sûr : CHAUFFE coupée, VOY. R allumé.',
    },
  ],
  portail: [
    {
      id: 'fCable',
      label: 'Coupure câble AU',
      detail: 'Le câble du bouton d’arrêt d’urgence NF est coupé (ou l’I/O forcé à 0) : l’automate voit le contact ouvert sans appui.',
      hint: 'Contact NF ouvert = AU actionné, même traitement quelle que soit la cause. Couper et laisser verrouillé jusqu’au réarmement.',
      mission: 'Arrêt sûr immédiat : OUVRIR et FERMER coupés, VOY. R allumé.',
    },
    {
      id: 'fCell',
      label: 'Cellule en panne',
      detail: 'La cellule ne voit plus son faisceau en permanence (optique masquée ou câble coupé).',
      hint: 'Un vrai obstacle finit par s’en aller : CELLULE à 0 depuis plus de 5 s (tempo TON) est un défaut.',
      mission: 'Ne jamais refermer à l’aveugle : FERMER coupé et VOY. R allumé.',
    },
    {
      id: 'fMoteur',
      label: 'Moteur bloqué',
      detail: 'Le moteur est commandé mais le portail ne bouge plus (galet cassé, contacteur collé ouvert).',
      hint: 'Surveille le temps de course : OUVRIR ou FERMER commandé depuis plus de 6 s sans fin de course.',
      mission: 'Couper OUVRIR et FERMER, VOY. R allumé (défaut mémorisé).',
    },
  ],
  melangeur: [
    {
      id: 'fCable',
      label: 'Coupure câble AU',
      detail: 'Le câble du bouton d’arrêt d’urgence NF est coupé (ou l’I/O forcé à 0) : l’automate voit le contact ouvert sans appui.',
      hint: 'Contact NF ouvert = AU actionné, même traitement quelle que soit la cause. Couper et laisser verrouillé jusqu’au réarmement.',
      mission: 'Arrêt sûr immédiat : vannes et agitateur coupés, VOY. R allumé.',
    },
    {
      id: 'fVanneA',
      label: 'Vanne A bloquée fermée',
      detail: 'La vanne A est commandée mais le produit n’arrive pas : la dose n’est jamais atteinte.',
      hint: 'Surveille le temps de dosage : VANNE A commandée depuis plus de 8 s (tempo TON) sans DOSE A OK.',
      mission: 'Abandonner le lot : VANNE A et VANNE B coupées, VOY. R allumé.',
    },
    {
      id: 'fAgit',
      label: 'Agitateur en panne',
      detail: 'L’agitateur est commandé mais ne tourne pas (thermique déclenché). Sans contrôle, le lot part non mélangé.',
      hint: 'Compare commande et retour : AGITATEUR commandé ET R-AGIT inactif depuis plus de 1 s.',
      mission: 'Ne pas vidanger un mauvais lot : AGITATEUR et VIDANGE coupés, VOY. R allumé.',
    },
  ],
  conditionnement: [
    {
      id: 'fCable',
      label: 'Coupure câble AU',
      detail: 'Le câble du bouton d’arrêt d’urgence NF est coupé (ou l’I/O forcé à 0) : l’automate voit le contact ouvert sans appui.',
      hint: 'Contact NF ouvert = AU actionné, même traitement quelle que soit la cause. Couper et laisser verrouillé jusqu’au réarmement.',
      mission: 'Arrêt sûr immédiat : TAPIS et ÉVACUER coupés, VOY. R allumé.',
    },
    {
      id: 'fCompt',
      label: 'Cellule de comptage collée',
      detail: 'D-BOUT reste à 1 : plus aucun front, donc plus aucun comptage. Le carton déborde.',
      hint: 'Une impulsion normale dure 200 ms : D-BOUT à 1 depuis plus de 1 s (tempo TON) est un défaut.',
      mission: 'Arrêt sûr : TAPIS coupé, VOY. R allumé.',
    },
    {
      id: 'fTapis',
      label: 'Tapis bloqué',
      detail: 'Le tapis est commandé mais n’avance plus (bourrage).',
      hint: 'Compare commande et retour : TAPIS commandé ET R-TAPIS inactif depuis plus de 1 s.',
      mission: 'Arrêt sûr : TAPIS coupé, VOY. R allumé (défaut mémorisé).',
    },
  ],
};

/**
 * Forcages d'entrees d'un incident (capteur colle, cable AU coupe, brouillage) :
 * ce que l'automate LIT. Renvoie une nouvelle table, sans muter `vars`.
 */
export function applyIncidentInputs(
  machine: MachineId,
  incident: string | null,
  vars: Record<string, boolean>,
): Record<string, boolean> {
  const v = { ...vars };
  if (!incident) return v;
  if (incident === 'fCable') v.bAru = false;
  if (incident === 'fHaut' && machine === 'cuve') v.sHaut = true;
  if (incident === 'fCapteur' && machine === 'robot') v.pDroite = true;
  if (incident === 'fCapteur' && machine === 'pniveau') v.dEntree = true;
  if (incident === 'fNiveau' && machine === 'ecluse') v.nAm = true;
  if (incident === 'fSonde' && machine === 'four') v.dFil = true;
  if (incident === 'fCell' && machine === 'portail') v.cell = false;
  if (incident === 'fCompt' && machine === 'conditionnement') v.dBout = true;
  return v;
}

/** Mesure analogique lue par l'automate : une sonde 4-20 mA coupee retombe a 0. */
export function applyIncidentLevel(machine: MachineId, incident: string | null, level: number): number {
  return machine === 'four' && incident === 'fSonde' ? 0 : level;
}

/**
 * Forcages de sorties d'un incident (actionneur bloque, sortie piratee) :
 * ce que le PROCEDE recoit reellement. Les sorties commandees ne sont pas mutees.
 */
export function applyIncidentOutputs(
  machine: MachineId,
  incident: string | null,
  commanded: Record<string, boolean>,
): Record<string, boolean> {
  const o = { ...commanded };
  if (!incident) return o;
  if (machine === 'cuve' && incident === 'fVanne') o.vanneR = false;
  if (machine === 'feux' && incident === 'fV1') o.v1 = true;
  if (machine === 'feux' && incident === 'fR2Dead') o.r2 = false;
  if (machine === 'convoyeur' && incident === 'fMoteur') o.moteur = false;
  if (machine === 'convoyeur' && incident === 'fPous') o.poussoir = true;
  if (machine === 'robot' && incident === 'fBombe') o.bombe = true;
  if (machine === 'pniveau' && incident === 'fBarriere') o.barriere = false;
  if (machine === 'ecluse' && incident === 'fPorte') o.mPval = false;
  if (machine === 'four' && incident === 'fVent') o.ventil = false;
  if (machine === 'portail' && incident === 'fMoteur') {
    o.ouvrir = false;
    o.fermer = false;
  }
  if (machine === 'melangeur' && incident === 'fVanneA') o.vA = false;
  if (machine === 'melangeur' && incident === 'fAgit') o.agit = false;
  if (machine === 'conditionnement' && incident === 'fTapis') o.tapis = false;
  return o;
}

/**
 * Mission d'un incident validee ? On juge les sorties COMMANDEES par le programme
 * (et non les sorties forcees par l'incident) : sinon « BOMBE coupee » avec une bombe
 * forcee ouverte, ou « R2 commande » avec un feu R2 mort, seraient impossibles a valider.
 * `vars` = entrees telles que lues par l'automate (forcages inclus).
 */
export function incidentOk(
  machine: MachineId,
  incident: string,
  commanded: Record<string, boolean>,
  vars: Record<string, boolean>,
): boolean {
  const on = (id: string) => !!commanded[id];
  const off = (id: string) => !commanded[id];
  if (machine === 'cuve') {
    if (incident === 'fHaut') return on('voyRouge') && !!vars.sHaut && !vars.sMoyen;
    return off('vanneR') && off('pompeV') && on('voyRouge');
  }
  if (machine === 'feux') {
    if (incident === 'fCable') return on('r1') && on('r2') && off('v1') && off('o1') && off('v2') && off('o2');
    return on('r1') && on('r2');
  }
  if (machine === 'convoyeur') {
    if (incident === 'fCable') return off('moteur') && off('poussoir') && on('voyRouge');
    return off('moteur') && on('voyRouge');
  }
  if (machine === 'robot') {
    if (incident === 'fCapteur') return off('bombe') && on('voyRouge');
    return off('bombe') && off('avancer') && off('reculer') && on('voyRouge');
  }
  if (machine === 'pniveau') {
    if (incident === 'fCable') return on('barriere') && on('feux');
    return on('alarme');
  }
  if (machine === 'ecluse') {
    if (incident === 'fNiveau') return off('mPmon') && off('mPval') && off('vRem') && off('vVid') && on('alarme');
    if (incident === 'fCable') return off('mPmon') && off('mPval') && off('vRem') && off('vVid');
    return on('alarme');
  }
  if (machine === 'four') return off('chauffe') && on('voyRouge');
  if (machine === 'portail') {
    if (incident === 'fCell') return off('fermer') && on('voyRouge');
    return off('ouvrir') && off('fermer') && on('voyRouge');
  }
  if (machine === 'melangeur') {
    if (incident === 'fVanneA') return off('vA') && off('vB') && on('voyRouge');
    if (incident === 'fAgit') return off('agit') && off('vVid') && on('voyRouge');
    return off('vA') && off('vB') && off('agit') && off('vVid') && on('voyRouge');
  }
  if (machine === 'conditionnement') {
    if (incident === 'fCable') return off('tapis') && off('evac') && on('voyRouge');
    return off('tapis') && on('voyRouge');
  }
  return false;
}
