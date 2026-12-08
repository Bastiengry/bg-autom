// Tests unitaires des operations pures des editeurs (src/system/editorOps.ts).
import {
  addCondition,
  addRungTerm,
  conditionFromItemId,
  nextFreeId,
  removeGrafcetStep,
  removeRungTerm,
  sameOperand,
} from '../src/system/editorOps';
import { frontItems, contactItems } from '../src/system/conditions';
import { MACHINES } from '../src/system/machines';
import { MACHINE_IDS, type GrafcetNode, type GrafcetProgram, type LadderRung } from '../src/types';

const v = (varId: string, negated = false) => ({ type: 'var' as const, varId, negated });
const node = (p: Partial<GrafcetNode> = {}): GrafcetNode => ({
  actions: [],
  transition: [],
  afterSeconds: null,
  alt: [],
  forks: [],
  waitsFor: [],
  ...p,
});

describe('conditionFromItemId', () => {
  it('front : garde l’id complet de la variable (regression slice(5) qui tronquait « bMarche » en « Marche »)', () => {
    expect(conditionFromItemId('var:bMarche', 'front')).toEqual({ type: 'edge', varId: 'bMarche', dir: 'rising' });
  });

  it('chaque item « + Front » de chaque machine donne un front sur une entree existante', () => {
    for (const m of MACHINE_IDS) {
      for (const it of frontItems(m)) {
        const c = conditionFromItemId(it.id, 'front');
        expect(c?.type).toBe('edge');
        const varId = (c as { varId: string }).varId;
        expect(MACHINES[m].vars.find((d) => d.id === varId)?.kind).toBe('input');
      }
    }
  });

  it('chaque item « + Contact » donne un contact sur une variable existante', () => {
    for (const m of MACHINE_IDS) {
      for (const it of contactItems(m)) {
        const c = conditionFromItemId(it.id);
        expect(c?.type).toBe('var');
        expect(MACHINES[m].vars.some((d) => d.id === (c as { varId: string }).varId)).toBe(true);
      }
    }
  });

  it('convertit les contacts tempo et compteur', () => {
    expect(conditionFromItemId('timer:t2')).toEqual({ type: 'timerContact', timerId: 't2' });
    expect(conditionFromItemId('counter:c1')).toEqual({ type: 'counterContact', counterId: 'c1' });
  });

  it('rejette un id sans prefixe connu ou vide', () => {
    expect(conditionFromItemId('bMarche')).toBeNull();
    expect(conditionFromItemId('var:')).toBeNull();
    expect(conditionFromItemId('timer:')).toBeNull();
  });
});

describe('sameOperand / addCondition', () => {
  it('un contact et son inverse designent le meme operande ; un front sur la meme variable non', () => {
    expect(sameOperand(v('X'), v('X', true))).toBe(true);
    expect(sameOperand(v('X'), { type: 'edge', varId: 'X', dir: 'rising' })).toBe(false);
    expect(sameOperand(v('X'), v('Y'))).toBe(false);
  });

  it('les seuils de niveau ne sont jamais consideres comme doublons', () => {
    const lvl = { type: 'level' as const, op: '>=' as const, value: 50 };
    expect(addCondition([lvl], lvl)).toHaveLength(2);
  });

  it('addCondition n’ajoute pas un doublon et ne mute pas la liste', () => {
    const list = [v('X')];
    expect(addCondition(list, v('X'))).toBe(list);
    const next = addCondition(list, v('Y'));
    expect(next).toEqual([v('X'), v('Y')]);
    expect(list).toEqual([v('X')]);
  });
});

describe('nextFreeId', () => {
  it('numerote a partir de 1', () => {
    expect(nextFreeId('t', [])).toBe('t1');
    expect(nextFreeId('t', ['t1', 't2'])).toBe('t3');
  });

  it('ne duplique jamais un id restant apres suppression (ancien bug length + 1)', () => {
    // t1, t2 ; on supprime t1 : l'ancien calcul donnait t2 (doublon)
    expect(nextFreeId('t', ['t2'])).toBe('t1');
    expect(nextFreeId('c', ['c1', 'c3'])).toBe('c2');
  });
});

describe('termes d’un rang Ladder', () => {
  const empty = (): LadderRung => ({ output: 'Y', coilType: 'coil', terms: [], junctions: [] });
  const build = (...ids: string[]) => ids.reduce((r, id) => addRungTerm(r, v(id)), empty());

  it('invariant : junctions.length = terms.length - 1', () => {
    for (let n = 1; n <= 4; n++) {
      const r = build(...['A', 'B', 'C', 'D'].slice(0, n));
      expect(r.terms).toHaveLength(n);
      expect(r.junctions).toHaveLength(n - 1);
    }
  });

  it('addRungTerm ignore un doublon', () => {
    const r = build('A');
    expect(addRungTerm(r, v('A', true))).toBe(r);
  });

  it('retirer le PREMIER terme retire la premiere jonction (regression : aucune n’etait retiree)', () => {
    // A OU B ET C  →  retirer A  →  B ET C
    const r = { ...build('A', 'B', 'C'), junctions: ['OR', 'AND'] as LadderRung['junctions'] };
    const out = removeRungTerm(r, 0);
    expect(out.terms.map((t) => (t as { varId: string }).varId)).toEqual(['B', 'C']);
    expect(out.junctions).toEqual(['AND']);
  });

  it('retirer un terme du milieu ou de la fin retire la jonction qui le precede', () => {
    const r = { ...build('A', 'B', 'C'), junctions: ['OR', 'AND'] as LadderRung['junctions'] };
    expect(removeRungTerm(r, 1).junctions).toEqual(['AND']);
    expect(removeRungTerm(r, 2).junctions).toEqual(['OR']);
  });

  it('normalise un rang herite avec une jonction en trop (ancien format)', () => {
    const legacy: LadderRung = { output: 'Y', coilType: 'coil', terms: [v('A'), v('B')], junctions: ['AND', 'AND'] };
    expect(removeRungTerm(legacy, 1).junctions).toEqual([]);
  });

  it('index hors bornes : rang inchange', () => {
    const r = build('A');
    expect(removeRungTerm(r, 5)).toBe(r);
    expect(removeRungTerm(r, -1)).toBe(r);
  });
});

describe('removeGrafcetStep', () => {
  // 0 --fork 2, alt→3--> 1 ; 2 attend 1 ; 3 ; loopTo 3
  const prog = (): GrafcetProgram => ({
    nodes: [
      node({ forks: [2], alt: [{ condition: [v('S')], goto: 3 }] }),
      node(),
      node({ waitsFor: [1] }),
      node({ alt: [{ condition: [v('Z')], goto: 1 }] }),
    ],
    loopTo: 3,
  });

  it('decale les references aux etapes suivantes', () => {
    const out = removeGrafcetStep(prog(), 1);
    expect(out.nodes).toHaveLength(3);
    expect(out.nodes[0].forks).toEqual([1]); // ex-etape 2
    expect(out.nodes[0].alt[0].goto).toBe(2); // ex-etape 3
    expect(out.loopTo).toBe(2);
  });

  it('retire les references a l’etape supprimee (waitsFor, alt)', () => {
    const out = removeGrafcetStep(prog(), 1);
    expect(out.nodes[1].waitsFor).toEqual([]); // ex-2 attendait 1
    expect(out.nodes[2].alt).toEqual([]); // ex-3 sautait vers 1
  });

  it('loopTo vers l’etape supprimee retombe sur l’etape initiale', () => {
    expect(removeGrafcetStep(prog(), 3).loopTo).toBe(0);
  });

  it('ne supprime pas la derniere etape, ni un index invalide', () => {
    const solo: GrafcetProgram = { nodes: [node()], loopTo: 0 };
    expect(removeGrafcetStep(solo, 0)).toBe(solo);
    const p = prog();
    expect(removeGrafcetStep(p, 9)).toBe(p);
  });

  it('ne mute pas le programme d’origine', () => {
    const p = prog();
    const before = JSON.stringify(p);
    removeGrafcetStep(p, 1);
    expect(JSON.stringify(p)).toBe(before);
  });

  it('toutes les references restent dans les bornes apres suppression', () => {
    for (let k = 0; k < 4; k++) {
      const out = removeGrafcetStep(prog(), k);
      const n = out.nodes.length;
      expect(out.loopTo).toBeLessThan(n);
      for (const nd of out.nodes) {
        for (const r of [...nd.forks, ...nd.waitsFor, ...nd.alt.map((a) => a.goto)]) {
          expect(r).toBeGreaterThanOrEqual(0);
          expect(r).toBeLessThan(n);
        }
      }
    }
  });
});
