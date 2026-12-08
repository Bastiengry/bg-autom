// Tests unitaires du moteur (src/engine/interpreters.ts) hors temporisations/compteurs :
// purete de runProgram, tempo d'etape par branche, semantique Ladder et Blocs.
import {
  initInterpState,
  runProgram,
  type InterpState,
} from '../src/engine/interpreters';
import type { BlocksProgram, GrafcetProgram, LadderProgram, LadderRung } from '../src/types';

const v = (varId: string, negated = false) => ({ type: 'var' as const, varId, negated });
const lvl = (varId: string) => ({ varId, mode: 'level' as const });
const ctx = { level: 0 };

describe('purete : runProgram ne mute jamais l’etat recu', () => {
  const ladder: LadderProgram = {
    rungs: [{ output: 'Y', coilType: 'coil', terms: [{ type: 'timerContact', timerId: 'T1' }], junctions: [] }],
    timers: [
      { id: 'T1', type: 'TON', presetMs: 500, input: [v('X')] },
      { id: 'T2', type: 'TP', presetMs: 300, input: [v('X')] },
    ],
    counters: [{ id: 'C1', type: 'CTU', preset: 2, trigger: [v('X')], resetCondition: [v('R')] }],
  };

  it('Ladder : etat d’entree intact (tmr, ctr, prev)', () => {
    let st = initInterpState();
    st = runProgram('ladder', ladder, { X: true }, st, ctx).state;
    const before = JSON.stringify(st);
    runProgram('ladder', ladder, { X: true }, st, ctx);
    expect(JSON.stringify(st)).toBe(before);
  });

  it('Ladder : rejouer un scan depuis le meme etat donne le meme resultat (deterministe)', () => {
    let st = initInterpState();
    for (let i = 0; i < 3; i++) st = runProgram('ladder', ladder, { X: true }, st, ctx).state;
    const a = runProgram('ladder', ladder, { X: true }, st, ctx);
    const b = runProgram('ladder', ladder, { X: true }, st, ctx);
    expect(b.state).toEqual(a.state);
    expect(b.outputs).toEqual(a.outputs);
    expect(a.state.tmr.T1.et).toBe(400);
  });

  it('Grafcet : etat d’entree intact', () => {
    const g: GrafcetProgram = {
      nodes: [
        { actions: [{ varId: 'M', mode: 'set' }], transition: [v('X')], afterSeconds: null, alt: [], forks: [], waitsFor: [] },
        { actions: [{ varId: 'M', mode: 'reset' }, lvl('Y')], transition: [v('Z')], afterSeconds: null, alt: [], forks: [], waitsFor: [] },
      ],
      loopTo: 0,
    };
    let st = initInterpState();
    st = runProgram('grafcet', g, {}, st, ctx).state;
    const before = JSON.stringify(st);
    runProgram('grafcet', g, { X: true }, st, ctx);
    expect(JSON.stringify(st)).toBe(before);
  });
});

describe('Grafcet : tempo d’etape propre a chaque branche parallele', () => {
  //   0 --fork--> 1 (A, franchit sur X) ; 2 (B, tempo 0,5 s)
  const p: GrafcetProgram = {
    nodes: [
      { actions: [], transition: [v('go')], afterSeconds: null, alt: [], forks: [2], waitsFor: [] },
      { actions: [lvl('A')], transition: [v('X')], afterSeconds: null, alt: [], forks: [], waitsFor: [] },
      { actions: [lvl('B')], transition: [], afterSeconds: 0.5, alt: [], forks: [], waitsFor: [] },
      { actions: [lvl('D')], transition: [v('never')], afterSeconds: null, alt: [], forks: [], waitsFor: [] },
      { actions: [lvl('E')], transition: [v('never')], afterSeconds: null, alt: [], forks: [], waitsFor: [] },
    ],
    loopTo: 0,
  };

  it('l’evolution de la branche 1 ne re-arme pas la tempo de la branche 2', () => {
    let st: InterpState = runProgram('grafcet', p, { go: true }, initInterpState(), ctx).state;
    expect([...st.active].sort()).toEqual([1, 2]);
    expect(st.stepAge[2]).toBe(0);
    // 2 scans, puis la branche 1 franchit (1 -> 2 deja actif)... on la fait evoluer
    st = runProgram('grafcet', p, {}, st, ctx).state; // age 2 = 100
    st = runProgram('grafcet', p, {}, st, ctx).state; // age 2 = 200
    st = runProgram('grafcet', p, { X: true }, st, ctx).state; // 1 franchit ; age 2 = 300 (pas remis a 0)
    expect(st.stepAge[2]).toBe(300);
    st = runProgram('grafcet', p, {}, st, ctx).state; // 400
    st = runProgram('grafcet', p, {}, st, ctx).state; // 500
    expect(st.active).toContain(2);
    const r = runProgram('grafcet', p, {}, st, ctx); // tempo echue : 2 -> 3
    expect(r.state.active).toContain(3);
    expect(r.state.active).not.toContain(2);
  });

  it('chaque etape active a son age, les etapes inactives n’en ont pas', () => {
    const st = runProgram('grafcet', p, { go: true }, initInterpState(), ctx).state;
    expect(Object.keys(st.stepAge).map(Number).sort()).toEqual([1, 2]);
  });
});

describe('Grafcet : cas limites', () => {
  it('programme vide : aucune sortie inventee', () => {
    const r = runProgram('grafcet', { nodes: [], loopTo: 0 }, { X: true }, initInterpState(), ctx);
    expect(r.outputs).toEqual({});
  });

  it('etat actif hors bornes (programme raccourci) : redemarre a l’etape 0', () => {
    const p: GrafcetProgram = {
      nodes: [{ actions: [lvl('A')], transition: [v('never')], afterSeconds: null, alt: [], forks: [], waitsFor: [] }],
      loopTo: 0,
    };
    const st: InterpState = { ...initInterpState(), active: [7] };
    const r = runProgram('grafcet', p, {}, st, ctx);
    expect(r.state.active).toEqual([0]);
    expect(r.outputs.A).toBe(true);
  });

  it('Set a l’activation, Reset a la desactivation, memorise entre les deux', () => {
    const p: GrafcetProgram = {
      nodes: [
        { actions: [{ varId: 'M', mode: 'set' }], transition: [v('X')], afterSeconds: null, alt: [], forks: [], waitsFor: [] },
        { actions: [], transition: [v('Y')], afterSeconds: null, alt: [], forks: [], waitsFor: [] },
        { actions: [{ varId: 'M', mode: 'reset' }], transition: [v('Z')], afterSeconds: null, alt: [], forks: [], waitsFor: [] },
      ],
      loopTo: 1,
    };
    let r = runProgram('grafcet', p, {}, initInterpState(), ctx);
    expect(r.outputs.M).toBe(true);
    r = runProgram('grafcet', p, { X: true }, r.state, ctx);
    expect(r.outputs.M).toBe(true); // memorise a l'etape 1
    r = runProgram('grafcet', p, { Y: true }, r.state, ctx);
    expect(r.outputs.M).toBe(true); // etape 2 active, reset a sa desactivation
    r = runProgram('grafcet', p, { Z: true }, r.state, ctx);
    expect(r.outputs.M).toBe(false);
  });

  it('seuil de niveau (condition level) dans une transition', () => {
    const p: GrafcetProgram = {
      nodes: [
        { actions: [lvl('A')], transition: [{ type: 'level', op: '>=', value: 50 }], afterSeconds: null, alt: [], forks: [], waitsFor: [] },
        { actions: [lvl('B')], transition: [{ type: 'level', op: '<=', value: 5 }], afterSeconds: null, alt: [], forks: [], waitsFor: [] },
      ],
      loopTo: 0,
    };
    let r = runProgram('grafcet', p, {}, initInterpState(), { level: 49 });
    expect(r.state.active).toEqual([0]);
    r = runProgram('grafcet', p, {}, r.state, { level: 50 });
    expect(r.state.active).toEqual([1]);
    r = runProgram('grafcet', p, {}, r.state, { level: 6 });
    expect(r.state.active).toEqual([1]);
    r = runProgram('grafcet', p, {}, r.state, { level: 5 });
    expect(r.state.active).toEqual([0]);
  });

  it('alt vers une etape inexistante : l’etape est quittee sans activer de cible invalide', () => {
    const p: GrafcetProgram = {
      nodes: [{ actions: [lvl('A')], transition: [v('never')], afterSeconds: null, alt: [{ condition: [v('S')], goto: 9 }], forks: [], waitsFor: [] }],
      loopTo: 0,
    };
    const r = runProgram('grafcet', p, { S: true }, initInterpState(), ctx);
    expect(r.state.active.every((i) => i >= 0 && i < p.nodes.length)).toBe(true);
  });
});

describe('Ladder : semantique des rangs', () => {
  const run = (rungs: LadderRung[], vars: Record<string, boolean>, st = initInterpState()) =>
    runProgram('ladder', { rungs, timers: [], counters: [] }, vars, st, ctx);

  it('jonctions ET / OU evaluees de gauche a droite', () => {
    const r: LadderRung = { output: 'Y', coilType: 'coil', terms: [v('A'), v('B'), v('C')], junctions: ['OR', 'AND'] };
    // (A OU B) ET C
    expect(run([r], { A: true, C: false }).outputs.Y).toBe(false);
    expect(run([r], { A: true, C: true }).outputs.Y).toBe(true);
    expect(run([r], { B: true, C: true }).outputs.Y).toBe(true);
    expect(run([r], { C: true }).outputs.Y).toBe(false);
  });

  it('contact inverse (NON)', () => {
    const r: LadderRung = { output: 'Y', coilType: 'coil', terms: [v('A', true)], junctions: [] };
    expect(run([r], { A: false }).outputs.Y).toBe(true);
    expect(run([r], { A: true }).outputs.Y).toBe(false);
  });

  it('rang vide : bobine simple a 0, Set/Reset sans effet', () => {
    const rungs: LadderRung[] = [
      { output: 'Y', coilType: 'coil', terms: [], junctions: [] },
      { output: 'M', coilType: 'set', terms: [v('S')], junctions: [] },
      { output: 'M', coilType: 'reset', terms: [], junctions: [] },
    ];
    const r = run(rungs, { S: true });
    expect(r.outputs.Y).toBe(false);
    expect(r.outputs.M).toBe(true);
  });

  it('Set memorise, Reset prioritaire quand les deux sont vrais', () => {
    const rungs: LadderRung[] = [
      { output: 'M', coilType: 'set', terms: [v('S')], junctions: [] },
      { output: 'M', coilType: 'reset', terms: [v('R')], junctions: [] },
    ];
    let r = run(rungs, { S: true });
    expect(r.outputs.M).toBe(true);
    r = run(rungs, {}, r.state);
    expect(r.outputs.M).toBe(true); // memorise
    r = run(rungs, { S: true, R: true }, r.state);
    expect(r.outputs.M).toBe(false); // reset (ecrit apres set)
  });

  it('auto-maintien : la bobine du scan precedent est vue comme contact', () => {
    const rung: LadderRung = { output: 'K', coilType: 'coil', terms: [v('M'), v('K'), v('A', true)], junctions: ['OR', 'AND'] };
    let r = run([rung], { M: true });
    expect(r.outputs.K).toBe(true);
    r = run([rung], {}, r.state);
    expect(r.outputs.K).toBe(true); // maintenu
    r = run([rung], { A: true }, r.state);
    expect(r.outputs.K).toBe(false); // arret
  });

  it('front montant sur une entree en Ladder : un seul scan', () => {
    const rung: LadderRung = { output: 'Y', coilType: 'coil', terms: [{ type: 'edge', varId: 'X', dir: 'rising' }], junctions: [] };
    let st = initInterpState();
    const trail: boolean[] = [];
    for (const x of [false, true, true, false, true]) {
      const r = run([rung], { X: x }, st);
      st = r.state;
      trail.push(!!r.outputs.Y);
    }
    expect(trail).toEqual([false, true, false, false, true]);
  });
});

describe('Blocs : sans memoire', () => {
  const p: BlocksProgram = {
    rules: [
      { when: [v('A'), v('B', true)], then: ['Y', 'Z'] },
      { when: [], then: ['W'] },
    ],
  };

  it('une regle s’applique si toutes ses conditions sont vraies (ET)', () => {
    const r = runProgram('blocks', p, { A: true }, initInterpState(), ctx);
    expect(r.outputs.Y).toBe(true);
    expect(r.outputs.Z).toBe(true);
    expect(runProgram('blocks', p, { A: true, B: true }, initInterpState(), ctx).outputs.Y).toBeUndefined();
  });

  it('les sorties retombent des que la condition disparait (pas de memoire)', () => {
    let r = runProgram('blocks', p, { A: true }, initInterpState(), ctx);
    r = runProgram('blocks', p, {}, r.state, ctx);
    expect(r.outputs.Y).toBeUndefined();
  });

  it('une regle sans condition est toujours vraie', () => {
    expect(runProgram('blocks', p, {}, initInterpState(), ctx).outputs.W).toBe(true);
  });
});
