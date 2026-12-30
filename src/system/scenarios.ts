// Scénarios ajoutés en v0.5 : four, portail, mélangeur, conditionnement.
// Chaque machine est un module autonome ; machines.ts les branche sur l'API commune.
import type { MachineId, VarDef } from '../types';
import type { MachineDef, MachineState } from './machines';
import { TICK_MS } from './tick';

type Bits = Record<string, boolean>;

export type ScenarioId = Extract<MachineId, 'four' | 'portail' | 'melangeur' | 'conditionnement'>;

export interface FourState {
  kind: 'four';
  /** Température en % de l'échelle (0 % = 20 °C, 100 % = 220 °C). */
  temp: number;
  /** Temps passé sans interruption dans la plage 70–90 %. */
  holdMs: number;
  bestHoldMs: number;
  /** Enclenchements de la résistance depuis l'entrée dans la plage. */
  starts: number;
  regulated: boolean;
  heating: boolean;
  /** Cycles pendant lesquels la résistance a chauffé sans ventilation. */
  dry: number;
  over: number;
}

export interface PortailState {
  kind: 'portail';
  pos: number;
  /** Faisceau coupé encore pendant … ms. */
  blockMs: number;
  /** Véhicule attendu dans … ms (portail ouvert), null sinon. */
  carIn: number | null;
  wasOpen: boolean;
  passages: number;
  cycles: number;
  obstacleDone: boolean;
  awaitingReopen: boolean;
  reopened: boolean;
  crushTicks: number;
  danger: number;
  conflits: number;
}

export interface MelangeurState {
  kind: 'melangeur';
  a: number;
  b: number;
  mixMs: number;
  draining: boolean;
  good: boolean;
  ok: number;
  ko: number;
  parallel: boolean;
  dry: number;
}

export interface ConditionnementState {
  kind: 'conditionnement';
  bottles: number[];
  sinceSpawn: number;
  inCarton: number;
  /** Cycles restants de l'impulsion de la cellule de comptage. */
  pulse: number;
  /** Temps avant l'arrivée d'un carton vide (0 = carton en place). */
  cartonMs: number;
  total: number;
  ok: number;
  ko: number;
  casse: number;
}

export type ScenarioState = FourState | PortailState | MelangeurState | ConditionnementState;

interface ScenarioModule<S extends ScenarioState> {
  def: MachineDef;
  init(): S;
  step(s: S, o: Bits): S;
  inputs(s: S, actual: Bits): Bits;
  numeric(s: S): number;
  objectives(s: S): { label: string; done: boolean }[];
}

const COMMON_INPUTS: VarDef[] = [
  { id: 'bMarche', label: 'MARCHE', kind: 'input', detail: 'Bouton poussoir « Marche »' },
  { id: 'bArret', label: 'ARRÊT', kind: 'input', detail: 'Bouton poussoir « Arrêt »' },
  {
    id: 'bAru',
    label: 'AU (NF)',
    kind: 'input',
    detail: 'Arrêt d’urgence à contact normalement fermé : true = circuit sain, false = appui AU ou coupure de câble',
  },
];

const relays = (n: number): VarDef[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `M${i + 1}`,
    label: `M${i + 1}`,
    kind: 'internal' as const,
    detail: `Relais interne ${i + 1} (mémoire)`,
  }));

const VOYANTS: VarDef[] = [
  { id: 'voyVert', label: 'VOY. V', kind: 'output', detail: 'Voyant vert (production)' },
  { id: 'voyRouge', label: 'VOY. R', kind: 'output', detail: 'Voyant rouge (défaut / arrêt)' },
];

/* ------------------------------------------------------------------ Four */

export const FOUR_BAND_LO = 70;
export const FOUR_BAND_HI = 90;
export const FOUR_SAFETY = 95;
export const FOUR_HOLD_MS = 30_000;
export const FOUR_MAX_STARTS = 10;

/** Conversion de l'échelle automate (0–100 %) en température réelle. */
export const fourCelsius = (pct: number) => Math.round(20 + pct * 2);

const four: ScenarioModule<FourState> = {
  def: {
    id: 'four',
    name: 'Four industriel',
    icon: '\u{1F525}',
    intro:
      'Un four doit être maintenu entre 160 et 200 °C (70 à 90 % de l’échelle). La sonde arrive en 4–20 mA, mise à l’échelle par l’automate : 0 % = 20 °C, 100 % = 220 °C. Une régulation tout ou rien à un seul seuil fait battre le contacteur : utilise deux seuils (hystérésis), par exemple CHAUFFE en dessous de 75 %, arrêt au-dessus de 85 %. La résistance ne doit jamais chauffer sans ventilation : attends le retour R-VENT.',
    vars: [
      ...COMMON_INPUTS,
      { id: 'rVent', label: 'R-VENT (retour)', kind: 'input', detail: 'Retour ventilateur : true si l’air circule réellement' },
      { id: 'thSecu', label: 'TH-SÉCU', kind: 'input', detail: 'Thermostat de sécurité : true au-dessus de 95 % (210 °C)' },
      { id: 'dFil', label: 'DÉF. SONDE', kind: 'input', detail: 'Diagnostic de la carte analogique : rupture de fil 4–20 mA' },
      { id: 'chauffe', label: 'CHAUFFE', kind: 'output', detail: 'Contacteur de la résistance' },
      { id: 'ventil', label: 'VENTIL', kind: 'output', detail: 'Ventilateur de brassage' },
      ...VOYANTS,
      ...relays(3),
    ],
    numericLabel: 'Température',
    describe: (s) =>
      s.kind === 'four'
        ? `Température : ${fourCelsius(s.temp)} °C (${Math.round(s.temp)} %) — Tenue : ${Math.floor(s.holdMs / 1000)} s — Enclenchements : ${s.starts} — Chauffe à sec : ${s.dry}`
        : '',
  },
  init: () => ({
    kind: 'four', temp: 0, holdMs: 0, bestHoldMs: 0, starts: 0, regulated: false, heating: false, dry: 0, over: 0,
  }),
  step: (s, o) => {
    const heating = !!o.chauffe;
    const loss = s.temp * (o.ventil ? 0.004 : 0.003);
    const temp = Math.max(0, Math.min(100, s.temp + (heating ? 0.8 : 0) - loss));
    const inBand = temp >= FOUR_BAND_LO && temp <= FOUR_BAND_HI;
    const holdMs = inBand ? s.holdMs + TICK_MS : 0;
    const starts = inBand ? s.starts + (heating && !s.heating ? 1 : 0) : 0;
    return {
      kind: 'four',
      temp,
      holdMs,
      bestHoldMs: Math.max(s.bestHoldMs, holdMs),
      starts,
      regulated: s.regulated || (holdMs >= FOUR_HOLD_MS && starts <= FOUR_MAX_STARTS),
      heating,
      dry: s.dry + (heating && !o.ventil ? 1 : 0),
      over: s.over + (temp >= FOUR_SAFETY ? 1 : 0),
    };
  },
  inputs: (s, actual) => ({
    bAru: true,
    rVent: !!actual.ventil,
    thSecu: s.temp >= FOUR_SAFETY,
    dFil: false,
  }),
  numeric: (s) => s.temp,
  objectives: (s) => [
    { label: 'Atteindre la plage de cuisson (160 °C)', done: s.bestHoldMs > 0 },
    { label: 'Tenir 30 s entre 160 et 200 °C', done: s.bestHoldMs >= FOUR_HOLD_MS },
    { label: `Réguler sans battement (30 s, ${FOUR_MAX_STARTS} enclenchements au plus)`, done: s.regulated },
    { label: 'Ne jamais chauffer sans ventilation', done: s.bestHoldMs >= FOUR_HOLD_MS && s.dry === 0 },
  ],
};

/* --------------------------------------------------------------- Portail */

export const PORTAIL_SPEED = 3;
const PORTAIL_CAR_DELAY_MS = 1000;
const PORTAIL_CAR_MS = 1500;
const PORTAIL_OBSTACLE_MS = 2000;
const PORTAIL_CRUSH_TICKS = 3;

const portail: ScenarioModule<PortailState> = {
  def: {
    id: 'portail',
    name: 'Portail automatique',
    icon: '\u{1F3E0}',
    intro:
      'Un portail coulissant s’ouvre sur MARCHE (télécommande), attend 3 s que le véhicule passe, puis se referme. Deux exigences : les sorties OUVRIR et FERMER ne doivent jamais être vraies ensemble (verrouillage électrique des deux sens de marche), et le portail doit rouvrir si la cellule détecte un obstacle pendant la fermeture. CELLULE est câblée en sécurité positive : true = faisceau libre, false = obstacle ou cellule en panne.',
    vars: [
      ...COMMON_INPUTS,
      { id: 'fco', label: 'FC-OUV', kind: 'input', detail: 'Fin de course portail ouvert' },
      { id: 'fcf', label: 'FC-FERM', kind: 'input', detail: 'Fin de course portail fermé' },
      { id: 'cell', label: 'CELLULE', kind: 'input', detail: 'Barrage photoélectrique : true = faisceau libre, false = obstacle ou panne' },
      { id: 'ouvrir', label: 'OUVRIR', kind: 'output', detail: 'Contacteur moteur, sens ouverture' },
      { id: 'fermer', label: 'FERMER', kind: 'output', detail: 'Contacteur moteur, sens fermeture' },
      { id: 'gyro', label: 'GYROPHARE', kind: 'output', detail: 'Signale tout mouvement du portail' },
      { id: 'voyRouge', label: 'VOY. R', kind: 'output', detail: 'Voyant rouge (défaut / arrêt)' },
      ...relays(4),
    ],
    numericLabel: null,
    describe: (s) =>
      s.kind === 'portail'
        ? `Portail : ${Math.round(s.pos)} % ouvert — Faisceau : ${s.blockMs > 0 ? 'COUPÉ' : 'libre'} — Cycles : ${s.cycles} — Passages : ${s.passages} — Dangers : ${s.danger} — Conflits moteur : ${s.conflits}`
        : '',
  },
  init: () => ({
    kind: 'portail', pos: 0, blockMs: 0, carIn: null, wasOpen: false, passages: 0, cycles: 0,
    obstacleDone: false, awaitingReopen: false, reopened: false, crushTicks: 0, danger: 0, conflits: 0,
  }),
  step: (s, o) => {
    const n: PortailState = { ...s };
    const both = !!o.ouvrir && !!o.fermer;
    const closing = !!o.fermer && !o.ouvrir;
    if (both) n.conflits += 1;
    else if (o.ouvrir) n.pos = Math.min(100, n.pos + PORTAIL_SPEED);
    else if (o.fermer) n.pos = Math.max(0, n.pos - PORTAIL_SPEED);

    if (n.blockMs > 0) {
      n.blockMs = Math.max(0, n.blockMs - TICK_MS);
      n.crushTicks = closing ? n.crushTicks + 1 : 0;
      // Le programme a quelques cycles pour réagir avant que l'obstacle soit compté comme heurté.
      if (n.crushTicks > PORTAIL_CRUSH_TICKS) n.danger += 1;
      if (n.blockMs === 0 && n.wasOpen && n.pos >= 100) n.passages += 1;
    } else n.crushTicks = 0;

    if (n.pos >= 100 && !n.wasOpen) {
      n.wasOpen = true;
      n.carIn = PORTAIL_CAR_DELAY_MS;
    }
    if (n.carIn !== null) {
      n.carIn -= TICK_MS;
      if (n.carIn <= 0) {
        n.carIn = null;
        n.blockMs = PORTAIL_CAR_MS;
      }
    }
    // Au deuxième cycle, un piéton coupe le faisceau pendant la fermeture.
    if (closing && n.cycles === 1 && !n.obstacleDone && n.pos <= 60) {
      n.obstacleDone = true;
      n.awaitingReopen = true;
      n.blockMs = PORTAIL_OBSTACLE_MS;
    }
    if (n.awaitingReopen && n.pos >= 100) {
      n.awaitingReopen = false;
      n.reopened = n.reopened || n.danger === 0;
    }
    if (n.pos <= 0 && n.wasOpen) {
      n.cycles += 1;
      n.wasOpen = false;
      n.awaitingReopen = false;
    }
    return n;
  },
  inputs: (s) => ({ bAru: true, fco: s.pos >= 100, fcf: s.pos <= 0, cell: s.blockMs <= 0 }),
  numeric: () => 0,
  objectives: (s) => [
    { label: 'Ouvrir complètement le portail', done: s.wasOpen || s.cycles >= 1 },
    { label: 'Laisser passer un véhicule puis refermer', done: s.cycles >= 1 && s.passages >= 1 },
    { label: 'Rouvrir sur obstacle pendant la fermeture (2e cycle)', done: s.reopened },
    { label: '3 cycles sans heurter personne', done: s.cycles >= 3 && s.danger === 0 },
    { label: 'Jamais OUVRIR et FERMER ensemble', done: s.cycles >= 1 && s.conflits === 0 },
  ],
};

/* ------------------------------------------------------------- Mélangeur */

export const MIX_DOSE = 40;
export const MIX_DOSE_MAX = 44;
export const MIX_TIME_MS = 5000;

const melangeur: ScenarioModule<MelangeurState> = {
  def: {
    id: 'melangeur',
    name: 'Mélangeur (batch)',
    icon: '\u{1F9EA}',
    intro:
      'Une recette par lot : doser 40 % de produit A et 40 % de produit B, agiter au moins 5 s, puis vidanger. A coule deux fois plus vite que B : dose les deux EN PARALLÈLE (divergence ET du Grafcet), et n’agite que lorsque les DEUX doses sont faites (convergence). Un lot surdosé ou mal agité est rebuté.',
    vars: [
      ...COMMON_INPUTS,
      { id: 'dosA', label: 'DOSE A OK', kind: 'input', detail: 'Dose de produit A atteinte (40 %)' },
      { id: 'dosB', label: 'DOSE B OK', kind: 'input', detail: 'Dose de produit B atteinte (40 %)' },
      { id: 'sVide', label: 'CUVE VIDE', kind: 'input', detail: 'Capteur de cuve vide' },
      { id: 'rAgit', label: 'R-AGIT (retour)', kind: 'input', detail: 'Retour agitateur : true s’il tourne réellement' },
      { id: 'vA', label: 'VANNE A', kind: 'output', detail: 'Arrivée du produit A' },
      { id: 'vB', label: 'VANNE B', kind: 'output', detail: 'Arrivée du produit B (débit moitié)' },
      { id: 'agit', label: 'AGITATEUR', kind: 'output', detail: 'Moteur de l’agitateur' },
      { id: 'vVid', label: 'VIDANGE', kind: 'output', detail: 'Vanne de vidange' },
      ...VOYANTS,
      ...relays(3),
    ],
    numericLabel: 'Niveau',
    describe: (s) =>
      s.kind === 'melangeur'
        ? `A : ${Math.round(s.a)} % — B : ${Math.round(s.b)} % — Agitation : ${(s.mixMs / 1000).toFixed(1)} s — Lots conformes : ${s.ok} — Rebuts : ${s.ko}`
        : '',
  },
  init: () => ({
    kind: 'melangeur', a: 0, b: 0, mixMs: 0, draining: false, good: false, ok: 0, ko: 0, parallel: false, dry: 0,
  }),
  step: (s, o) => {
    const n: MelangeurState = { ...s };
    if (o.vA) n.a = Math.min(50, n.a + 1);
    if (o.vB) n.b = Math.min(50, n.b + 0.5);
    if (o.vA && o.vB) n.parallel = true;
    const dosed = (x: number) => x >= MIX_DOSE && x <= MIX_DOSE_MAX;
    if (o.agit) {
      if (n.a + n.b < 10) n.dry += 1;
      if (n.a >= MIX_DOSE && n.b >= MIX_DOSE) n.mixMs += TICK_MS;
    }
    if (o.vVid && n.a + n.b > 0) {
      if (!n.draining && n.a + n.b > 5) {
        // La qualité du lot est jugée à l'ouverture de la vidange.
        n.draining = true;
        n.good = dosed(n.a) && dosed(n.b) && n.mixMs >= MIX_TIME_MS;
      }
      const total = n.a + n.b;
      const left = Math.max(0, total - 1.5);
      n.a = (n.a * left) / total;
      n.b = (n.b * left) / total;
    }
    if (n.draining && n.a + n.b <= 1) {
      if (n.good) n.ok += 1;
      else n.ko += 1;
      n.draining = false;
      n.good = false;
      n.mixMs = 0;
    }
    return n;
  },
  inputs: (s, actual) => ({
    bAru: true,
    dosA: s.a >= MIX_DOSE,
    dosB: s.b >= MIX_DOSE,
    sVide: s.a + s.b <= 1,
    rAgit: !!actual.agit,
  }),
  numeric: (s) => s.a + s.b,
  objectives: (s) => [
    { label: 'Doser A et B en parallèle', done: s.parallel },
    { label: 'Produire un lot conforme (40/40, 5 s d’agitation)', done: s.ok >= 1 },
    { label: 'Produire 3 lots conformes', done: s.ok >= 3 },
    { label: 'Aucun rebut, aucune agitation à vide', done: s.ok >= 1 && s.ko === 0 && s.dry === 0 },
  ],
};

/* ------------------------------------------------------- Conditionnement */

export const CARTON_SIZE = 6;
export const COND_FALL = 80;
const COND_SPEED = 2;
const COND_GAP = 20;
const COND_CARTON_MS = 1500;
const COND_PULSE_TICKS = 2;

const conditionnement: ScenarioModule<ConditionnementState> = {
  def: {
    id: 'conditionnement',
    name: 'Mise en carton',
    icon: '\u{1F37E}',
    intro:
      'Des bouteilles tombent une à une dans un carton : la cellule D-BOUT donne une impulsion par bouteille. À 6 bouteilles, arrête le TAPIS, commande ÉVACUER, puis attends le carton suivant (C-PRÉS). C’est l’exercice type du compteur CTU en Ladder, avec remise à zéro par le changement de carton. En Grafcet, une étape par bouteille : simple, mais le compte est perdu à chaque arrêt, alors qu’un compteur le conserve.',
    vars: [
      ...COMMON_INPUTS,
      { id: 'dBout', label: 'D-BOUT', kind: 'input', detail: 'Cellule de comptage : une impulsion par bouteille mise en carton' },
      { id: 'cPres', label: 'C-PRÉS', kind: 'input', detail: 'Un carton est en place sous la goulotte' },
      { id: 'rTapis', label: 'R-TAPIS (retour)', kind: 'input', detail: 'Retour tapis : true s’il avance réellement' },
      { id: 'tapis', label: 'TAPIS', kind: 'output', detail: 'Moteur du tapis d’amenée' },
      { id: 'evac', label: 'ÉVACUER', kind: 'output', detail: 'Pousse le carton vers la palettisation' },
      ...VOYANTS,
      ...relays(3),
    ],
    numericLabel: null,
    describe: (s) =>
      s.kind === 'conditionnement'
        ? `Carton : ${s.cartonMs > 0 ? 'en approche' : `${s.inCarton} / ${CARTON_SIZE}`} — Conformes : ${s.ok} — Non conformes : ${s.ko} — Casse : ${s.casse}`
        : '',
  },
  init: () => ({
    kind: 'conditionnement', bottles: [60, 40, 20, 0], sinceSpawn: 0, inCarton: 0, pulse: 0, cartonMs: 0,
    total: 0, ok: 0, ko: 0, casse: 0,
  }),
  step: (s, o) => {
    const n: ConditionnementState = { ...s, pulse: Math.max(0, s.pulse - 1) };
    if (n.cartonMs > 0) n.cartonMs = Math.max(0, n.cartonMs - TICK_MS);
    else if (o.evac) {
      if (n.inCarton === CARTON_SIZE) n.ok += 1;
      else if (n.inCarton > 0) n.ko += 1;
      n.inCarton = 0;
      n.cartonMs = COND_CARTON_MS;
    }
    if (o.tapis) {
      const moved = s.bottles.map((p) => p + COND_SPEED);
      n.bottles = moved.filter((p) => p < COND_FALL);
      const fallen = moved.length - n.bottles.length;
      if (fallen > 0) {
        if (n.cartonMs > 0 || n.inCarton >= CARTON_SIZE) n.casse += fallen;
        else {
          n.inCarton += fallen;
          n.total += fallen;
          n.pulse = COND_PULSE_TICKS;
        }
      }
      n.sinceSpawn = s.sinceSpawn + COND_SPEED;
      if (n.sinceSpawn >= COND_GAP) {
        n.sinceSpawn = 0;
        n.bottles = [...n.bottles, 0];
      }
    }
    return n;
  },
  inputs: (s, actual) => ({ bAru: true, dBout: s.pulse > 0, cPres: s.cartonMs <= 0, rTapis: !!actual.tapis }),
  numeric: () => 0,
  objectives: (s) => [
    { label: 'Mettre une bouteille en carton', done: s.total >= 1 },
    { label: `Évacuer un carton de ${CARTON_SIZE} bouteilles`, done: s.ok >= 1 },
    { label: 'Enchaîner 3 cartons conformes', done: s.ok >= 3 },
    { label: 'Aucun carton incomplet, aucune casse', done: s.ok >= 1 && s.ko === 0 && s.casse === 0 },
  ],
};

const SCENARIOS: Record<ScenarioId, ScenarioModule<never>> = {
  four: four as unknown as ScenarioModule<never>,
  portail: portail as unknown as ScenarioModule<never>,
  melangeur: melangeur as unknown as ScenarioModule<never>,
  conditionnement: conditionnement as unknown as ScenarioModule<never>,
};

export const SCENARIO_DEFS: Record<ScenarioId, MachineDef> = {
  four: four.def,
  portail: portail.def,
  melangeur: melangeur.def,
  conditionnement: conditionnement.def,
};

/** Module d'un scénario v0.5, ou null pour une machine historique. */
export function scenarioOf(machine: MachineId): ScenarioModule<never> | null {
  return SCENARIOS[machine as ScenarioId] ?? null;
}

export function isStateOf(machine: MachineId, s: MachineState): s is never {
  return s.kind === machine;
}
