// Solutions exemples des scénarios v0.5 (four, portail, mélangeur, conditionnement).
import type {
  BlocksProgram,
  Condition,
  GrafcetAction,
  GrafcetNode,
  GrafcetProgram,
  LadderProgram,
  LadderRung,
  MachineId,
} from '../types';

const v = (varId: string): Condition => ({ type: 'var', varId, negated: false });
const not = (varId: string): Condition => ({ type: 'var', varId, negated: true });
const up = (varId: string): Condition => ({ type: 'edge', varId, dir: 'rising' });
const ge = (value: number): Condition => ({ type: 'level', op: '>=', value });
const le = (value: number): Condition => ({ type: 'level', op: '<=', value });
const tq = (timerId: string): Condition => ({ type: 'timerContact', timerId });
const cq = (counterId: string): Condition => ({ type: 'counterContact', counterId });
/** Transition jamais franchie : l'étape ne sort que par ses branches alternatives. */
const never: Condition[] = [v('bAru'), not('bAru')];

const step = (
  levels: string[],
  transition: Condition[],
  alt: [Condition[], number][] = [],
  extra: Partial<GrafcetNode> = {},
): GrafcetNode => ({
  actions: levels.map((varId): GrafcetAction => ({ varId, mode: 'level' })),
  transition,
  afterSeconds: null,
  alt: alt.map(([condition, goto]) => ({ condition, goto })),
  forks: [],
  waitsFor: [],
  ...extra,
});

/** Rang Ladder : `terms` séparés par les jonctions données ('&' = ET, '|' = OU), de gauche à droite. */
const rung = (
  output: string,
  coilType: LadderRung['coilType'],
  terms: Condition[],
  junctions = '&'.repeat(Math.max(0, terms.length - 1)),
): LadderRung => ({
  output,
  coilType,
  terms,
  junctions: [...junctions].map((j) => (j === '&' ? 'AND' : 'OR')),
});

const fourGrafcet = (): GrafcetProgram => {
  const faults: [Condition[], number][] = [[[not('bAru')], 4], [[v('dFil')], 4], [[not('rVent')], 4], [[v('bArret')], 0]];
  return {
    nodes: [
      step([], [v('bMarche'), v('bAru')], [[[not('bAru')], 4]]),
      // Préventilation : pas de chauffe tant que l'air ne circule pas.
      step(['ventil'], [v('rVent')], [[[not('bAru')], 4], [[v('dFil')], 4], [[v('bArret')], 0]], { afterSeconds: 1 }),
      step(['ventil', 'chauffe'], never, [...faults, [[ge(85)], 3]]),
      step(['ventil', 'voyVert'], never, [...faults, [[le(75)], 2]]),
      step(['voyRouge'], [v('bAru'), v('bMarche'), not('dFil')]),
    ],
    loopTo: 1,
  };
};

const fourLadder = (): LadderProgram => ({
  timers: [{ id: 't1', type: 'TON', presetMs: 1000, input: [v('ventil'), not('rVent')] }],
  counters: [],
  rungs: [
    // M1 = marche (auto-maintien), M2 = défaut mémorisé, M3 = demande de chauffe (hystérésis).
    rung('M1', 'coil', [v('bMarche'), v('M1'), not('bArret'), v('bAru'), not('M2')], '|&&&'),
    rung('M2', 'reset', [up('bMarche')]),
    rung('M2', 'set', [tq('t1'), v('dFil')], '|'),
    rung('M3', 'set', [v('M1'), le(75)]),
    rung('M3', 'reset', [ge(85), not('M1')], '|'),
    rung('ventil', 'coil', [v('M1'), v('bAru')]),
    rung('chauffe', 'coil', [v('M3'), v('M1'), v('rVent'), not('thSecu'), not('dFil'), v('bAru')]),
    rung('voyVert', 'coil', [v('M1'), ge(70)]),
    rung('voyRouge', 'coil', [v('M2'), not('bAru')], '|'),
  ],
});

const fourBlocks = (): BlocksProgram => ({
  rules: [
    { when: [not('bArret'), v('bAru')], then: ['ventil'] },
    // Un seul seuil, sans mémoire : la température tient, mais le contacteur bat.
    { when: [le(80), v('rVent'), not('dFil'), not('bArret'), v('bAru')], then: ['chauffe'] },
    { when: [ge(70)], then: ['voyVert'] },
    { when: [v('dFil')], then: ['voyRouge'] },
    { when: [not('bAru')], then: ['voyRouge'] },
  ],
});

const portailGrafcet = (): GrafcetProgram => ({
  nodes: [
    step([], [v('bMarche'), v('bAru')], [[[not('bAru')], 4]]),
    step(['ouvrir', 'gyro'], [v('fco')], [[[not('bAru')], 4], [[v('bArret')], 0]]),
    step([], [v('cell')], [[[not('bAru')], 4], [[v('bArret')], 0]], { afterSeconds: 3 }),
    step(['fermer', 'gyro'], never, [[[not('bAru')], 4], [[not('cell')], 1], [[v('bArret')], 0], [[v('fcf')], 0]]),
    step(['voyRouge'], [v('bAru'), v('bMarche')]),
  ],
  loopTo: 1,
});

const portailLadder = (): LadderProgram => ({
  timers: [
    { id: 't1', type: 'TON', presetMs: 3000, input: [v('fco'), v('cell'), not('M3')] },
    { id: 't2', type: 'TON', presetMs: 6000, input: [v('ouvrir')] },
    { id: 't3', type: 'TON', presetMs: 6000, input: [v('fermer')] },
    { id: 't4', type: 'TON', presetMs: 5000, input: [not('cell')] },
  ],
  counters: [],
  rungs: [
    // M1 = ouverture, M2 = fermeture, M3 = arrêt mémorisé, M4 = défaut de course.
    rung('M3', 'reset', [v('bMarche'), v('bAru')]),
    rung('M3', 'set', [up('bArret'), not('bAru')], '|'),
    rung('M4', 'reset', [up('bMarche')]),
    rung('M4', 'set', [tq('t2'), tq('t3')], '|'),
    rung('M1', 'set', [v('M2'), not('cell'), v('bMarche'), v('bAru')], '&|&'),
    rung('M1', 'reset', [v('fco'), v('bArret'), not('bAru'), v('M4')], '|||'),
    rung('M2', 'set', [tq('t1'), not('M1'), v('cell'), v('bAru')]),
    rung('M2', 'reset', [v('fcf'), not('cell'), v('bArret'), not('bAru'), v('M1'), v('M4')], '|||||'),
    // Verrouillage croisé : chaque sens interdit l'autre.
    rung('ouvrir', 'coil', [v('M1'), not('M2'), not('fco'), not('M4'), v('bAru')]),
    rung('fermer', 'coil', [v('M2'), not('M1'), not('fcf'), v('cell'), not('M4'), v('bAru')]),
    rung('gyro', 'coil', [v('ouvrir'), v('fermer')], '|'),
    rung('voyRouge', 'coil', [v('M4'), tq('t4'), not('bAru')], '||'),
  ],
});

const portailBlocks = (): BlocksProgram => ({
  rules: [
    // Sans mémoire : commande « à action maintenue » (homme mort), MARCHE ouvre, ARRÊT referme.
    { when: [v('bMarche'), not('bArret'), not('fco'), v('bAru')], then: ['ouvrir', 'gyro'] },
    { when: [v('bArret'), not('bMarche'), not('fcf'), v('cell'), v('bAru')], then: ['fermer', 'gyro'] },
    { when: [not('bAru')], then: ['voyRouge'] },
  ],
});

const melangeurGrafcet = (): GrafcetProgram => {
  const stop: [Condition[], number][] = [[[not('bAru')], 7], [[v('bArret')], 0]];
  return {
    nodes: [
      step([], [v('bMarche'), v('bAru')], [[[not('bAru')], 7]], { forks: [3] }),
      step(['vA', 'voyVert'], [v('dosA')], stop),
      // Convergence ET : chaque branche attend que l'autre dose soit faite.
      step([], never, [...stop, [[v('dosB')], 5]]),
      step(['vB'], [v('dosB')], stop),
      step([], never, [...stop, [[v('dosA')], 5]]),
      step(['agit', 'voyVert'], [], stop, { afterSeconds: 6 }),
      step(['vVid', 'voyVert'], never, [...stop, [[v('sVide')], 0]]),
      step(['voyRouge'], [v('bAru'), v('bMarche')]),
    ],
    loopTo: 0,
  };
};

const melangeurLadder = (): LadderProgram => ({
  timers: [
    { id: 't1', type: 'TON', presetMs: 6000, input: [v('agit')] },
    { id: 't2', type: 'TON', presetMs: 8000, input: [v('vA')] },
    { id: 't3', type: 'TON', presetMs: 12000, input: [v('vB')] },
    { id: 't4', type: 'TON', presetMs: 1000, input: [v('agit'), not('rAgit')] },
  ],
  counters: [],
  rungs: [
    // M1 = dosage et mélange, M2 = vidange, M3 = défaut mémorisé.
    rung('M3', 'reset', [up('bMarche')]),
    rung('M3', 'set', [tq('t2'), tq('t3'), tq('t4')], '||'),
    rung('M1', 'set', [v('bMarche'), not('M2'), v('bAru')]),
    rung('M1', 'reset', [tq('t1'), v('bArret'), not('bAru'), v('M3')], '|||'),
    rung('M2', 'set', [tq('t1'), v('bAru'), not('M3')]),
    rung('M2', 'reset', [v('sVide'), v('bArret'), not('bAru')], '||'),
    rung('vA', 'coil', [v('M1'), not('dosA'), not('M3'), v('bAru')]),
    rung('vB', 'coil', [v('M1'), not('dosB'), not('M3'), v('bAru')]),
    rung('agit', 'coil', [v('M1'), v('dosA'), v('dosB'), not('M3'), v('bAru')]),
    rung('vVid', 'coil', [v('M2'), not('sVide'), v('bAru')]),
    rung('voyVert', 'coil', [v('M1'), v('M2')], '|'),
    rung('voyRouge', 'coil', [v('M3'), not('bAru')], '|'),
  ],
});

const melangeurBlocks = (): BlocksProgram => ({
  rules: [
    // Sans mémoire, impossible de savoir que l'agitation est finie : la vidange reste manuelle (ARRÊT).
    { when: [not('dosA'), not('bArret'), v('bAru')], then: ['vA'] },
    { when: [not('dosB'), not('bArret'), v('bAru')], then: ['vB'] },
    { when: [v('dosA'), v('dosB'), not('bArret'), v('bAru')], then: ['agit', 'voyVert'] },
    { when: [v('bArret'), not('sVide'), v('bAru')], then: ['vVid'] },
    { when: [not('bAru')], then: ['voyRouge'] },
  ],
});

const conditionnementGrafcet = (): GrafcetProgram => {
  // Pas de compteur en Grafcet : une étape par bouteille. Après un arrêt, le compte est perdu,
  // le carton entamé est donc évacué (étape 8) avant de repartir.
  const stop: [Condition[], number][] = [[[not('bAru')], 9], [[v('bArret')], 9]];
  return {
    nodes: [
      step([], [v('bMarche'), v('bAru')], [[[not('bAru')], 9]]),
      step(['voyVert'], [v('cPres')], stop),
      ...Array.from({ length: 6 }, () => step(['tapis', 'voyVert'], [up('dBout')], stop)),
      step(['evac', 'voyVert'], never, [...stop, [[not('cPres')], 1]]),
      step(['voyRouge'], [v('bAru'), v('bMarche'), not('bArret')]),
    ],
    loopTo: 8,
  };
};

const conditionnementLadder = (): LadderProgram => ({
  timers: [
    { id: 't1', type: 'TON', presetMs: 1000, input: [v('dBout')] },
    { id: 't2', type: 'TON', presetMs: 1000, input: [v('tapis'), not('rTapis')] },
  ],
  counters: [{ id: 'c1', type: 'CTU', preset: 6, trigger: [v('dBout')], resetCondition: [not('cPres')] }],
  rungs: [
    // M1 = marche (auto-maintien), M2 = défaut mémorisé.
    rung('M1', 'coil', [v('bMarche'), v('M1'), not('bArret'), v('bAru'), not('M2')], '|&&&'),
    rung('M2', 'reset', [up('bMarche')]),
    rung('M2', 'set', [tq('t1'), tq('t2')], '|'),
    rung('tapis', 'coil', [v('M1'), v('cPres'), not('evac'), not('M2'), v('bAru')]),
    rung('evac', 'coil', [cq('c1'), v('cPres'), v('M1'), v('bAru')]),
    rung('voyVert', 'coil', [v('M1')]),
    rung('voyRouge', 'coil', [v('M2'), not('bAru')], '|'),
  ],
});

const conditionnementBlocks = (): BlocksProgram => ({
  rules: [
    // Sans mémoire, impossible de compter : l'opérateur évacue lui-même le carton avec ARRÊT.
    { when: [v('cPres'), not('bArret'), v('bAru')], then: ['tapis', 'voyVert'] },
    { when: [v('bArret'), v('cPres'), v('bAru')], then: ['evac'] },
    { when: [not('bAru')], then: ['voyRouge'] },
  ],
});

export interface ScenarioExample {
  grafcet: () => GrafcetProgram;
  ladder: () => LadderProgram;
  blocks: () => BlocksProgram;
}

export const SCENARIO_EXAMPLES: Partial<Record<MachineId, ScenarioExample>> = {
  four: { grafcet: fourGrafcet, ladder: fourLadder, blocks: fourBlocks },
  portail: { grafcet: portailGrafcet, ladder: portailLadder, blocks: portailBlocks },
  melangeur: { grafcet: melangeurGrafcet, ladder: melangeurLadder, blocks: melangeurBlocks },
  conditionnement: { grafcet: conditionnementGrafcet, ladder: conditionnementLadder, blocks: conditionnementBlocks },
};
