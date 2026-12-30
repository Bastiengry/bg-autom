// Tests unitaires de la physique des machines (src/system/machines.ts) : un appel a
// stepSystem = un cycle de 100 ms. On pilote directement les sorties, sans programme.
import {
  BELT_END,
  D_ENTEREE_END,
  ECL_SPAWN_MS,
  MACHINES,
  PN_SPAWN_MS,
  TRI_SPAWN_MS,
  TRI_START,
  initSystem,
  machineInputs,
  numericOf,
  objectives,
  stepSystem,
  varsOf,
  type ConvoyeurState,
  type CuveState,
  type EcluseState,
  type FeuxState,
  type MachineState,
  type PNiveauState,
  type RobotState,
} from '../src/system/machines';
import { MACHINE_IDS, type MachineId } from '../src/types';

const steps = <S extends MachineState>(m: MachineId, s: S, out: Record<string, boolean>, n: number): S => {
  let cur: MachineState = s;
  for (let i = 0; i < n; i++) cur = stepSystem(m, cur, out, { bAru: true });
  return cur as S;
};

describe('definitions des machines', () => {
  it('toutes les machines ont un etat initial du bon type', () => {
    for (const m of MACHINE_IDS) {
      const s = initSystem(m);
      expect(s.kind).toBe(m);
      expect(MACHINES[m].id).toBe(m);
      expect(varsOf(m)).toBe(MACHINES[m].vars);
    }
  });

  it('identifiants de variables uniques et AU (NF) present partout', () => {
    for (const m of MACHINE_IDS) {
      const ids = MACHINES[m].vars.map((v) => v.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(MACHINES[m].vars.find((v) => v.id === 'bAru')?.kind).toBe('input');
    }
  });

  it('machineInputs ne renvoie que des entrees declarees, AU sain par defaut', () => {
    for (const m of MACHINE_IDS) {
      const inputs = machineInputs(m, initSystem(m), {});
      expect(inputs.bAru).toBe(true);
      for (const id of Object.keys(inputs)) {
        expect(MACHINES[m].vars.find((v) => v.id === id)?.kind).toBe('input');
      }
    }
  });

  it('describe produit un texte pour sa machine, vide pour une autre', () => {
    for (const m of MACHINE_IDS) {
      expect(MACHINES[m].describe(initSystem(m)).length).toBeGreaterThan(0);
      const other = MACHINE_IDS.find((x) => x !== m)!;
      expect(MACHINES[m].describe(initSystem(other))).toBe('');
    }
  });

  it('aucune mission n’est validee a l’etat initial', () => {
    for (const m of MACHINE_IDS) {
      const objs = objectives(m, initSystem(m));
      expect(objs.length).toBeGreaterThan(0);
      for (const o of objs) expect(o.done).toBe(false);
    }
  });

  it('numericOf expose la valeur numerique des machines qui en ont une', () => {
    for (const m of MACHINE_IDS) {
      expect(numericOf(m, initSystem(m))).toBe(0);
      if (MACHINES[m].numericLabel === null) {
        expect(['feux', 'convoyeur', 'pniveau', 'portail', 'conditionnement']).toContain(m);
      }
    }
  });
});

describe('cuve', () => {
  it('le niveau monte avec VANNE R, descend avec POMPE V, borne a [0, 100]', () => {
    let s = initSystem('cuve') as CuveState;
    s = steps('cuve', s, { vanneR: true }, 150);
    expect(s.level).toBe(100);
    s = steps('cuve', s, { pompeV: true }, 150);
    expect(s.level).toBe(0);
    s = steps('cuve', s, { vanneR: true, pompeV: true }, 10);
    expect(s.level).toBe(0);
  });

  it('un cycle complet = monter a BH puis redescendre a BS', () => {
    let s = initSystem('cuve') as CuveState;
    s = steps('cuve', s, { vanneR: true }, 95);
    expect(s.phase).toBe('top');
    expect(s.cycles).toBe(0);
    s = steps('cuve', s, { pompeV: true }, 90);
    expect(s.cycles).toBe(1);
    expect(s.phase).toBe('idle');
  });

  it('capteurs BS / BM / BH aux seuils 5 / 50 / 95 %', () => {
    const at = (level: number) => machineInputs('cuve', { ...(initSystem('cuve') as CuveState), level }, {});
    expect(at(5)).toMatchObject({ sBas: true, sMoyen: false, sHaut: false });
    expect(at(6)).toMatchObject({ sBas: false });
    expect(at(50)).toMatchObject({ sMoyen: true, sHaut: false });
    expect(at(95)).toMatchObject({ sMoyen: true, sHaut: true });
    expect(numericOf('cuve', { ...(initSystem('cuve') as CuveState), level: 42 })).toBe(42);
  });

  it('missions AU : coupure en marche puis redemarrage sur MARCHE', () => {
    let s = initSystem('cuve') as CuveState;
    s = stepSystem('cuve', s, { vanneR: true }, { bAru: true }) as CuveState;
    s = stepSystem('cuve', s, {}, { bAru: false }) as CuveState;
    expect(s.aruSeen && s.aruStopped).toBe(true);
    expect(s.restartSeen).toBe(false);
    s = stepSystem('cuve', s, {}, { bAru: true, bMarche: true }) as CuveState;
    expect(s.restartSeen).toBe(true);
  });

  it('AU sans couper la vanne : mission non validee', () => {
    let s = initSystem('cuve') as CuveState;
    s = stepSystem('cuve', s, { vanneR: true }, { bAru: true }) as CuveState;
    s = stepSystem('cuve', s, { vanneR: true }, { bAru: false }) as CuveState;
    expect(s.aruSeen).toBe(true);
    expect(s.aruStopped).toBe(false);
  });
});

describe('feux', () => {
  const phases = [
    { r1: true, v2: true },
    { r1: true, o2: true },
    { v1: true, r2: true },
    { o1: true, r2: true },
  ];

  it('compte un cycle complet A → B → C → D → A', () => {
    let s = initSystem('feux') as FeuxState;
    for (const o of [...phases, phases[0]]) s = stepSystem('feux', s, o) as FeuxState;
    expect(s.cycles).toBe(1);
    expect(s.conflicts).toBe(0);
    expect(s.seenV).toBe(true);
  });

  it('un retour en arriere (A → C → A) ne compte pas de cycle', () => {
    let s = initSystem('feux') as FeuxState;
    for (const o of [phases[0], phases[2], phases[0]]) s = stepSystem('feux', s, o) as FeuxState;
    expect(s.cycles).toBe(0);
  });

  it('mission « jamais de vert simultane » : pas validee avant un cycle complet', () => {
    const jamais = (s: FeuxState) => objectives('feux', s).find((o) => o.label.startsWith('Jamais'))?.done;
    let s = initSystem('feux') as FeuxState;
    expect(jamais(s)).toBe(false);
    for (const o of [...phases, phases[0]]) s = stepSystem('feux', s, o) as FeuxState;
    expect(jamais(s)).toBe(true);
  });

  it('vert (ou orange) sur les deux voies = conflit, chaque cycle', () => {
    let s = initSystem('feux') as FeuxState;
    s = stepSystem('feux', s, { v1: true, v2: true }) as FeuxState;
    s = stepSystem('feux', s, { o1: true, v2: true }) as FeuxState;
    s = stepSystem('feux', s, { r1: true, r2: true }) as FeuxState;
    expect(s.conflicts).toBe(2);
    expect(objectives('feux', s).find((o) => o.label.startsWith('Jamais'))?.done).toBe(false);
  });

  it('retours lampes L1 / L2 suivent les sorties reellement appliquees', () => {
    const s = initSystem('feux');
    expect(machineInputs('feux', s, { r1: true })).toMatchObject({ l1: true, l2: false });
    expect(machineInputs('feux', s, { o2: true })).toMatchObject({ l1: false, l2: true });
  });
});

describe('convoyeur', () => {
  const part = (pos: number, type: 'A' | 'B') => ({ pos, type });
  const base = (parts: ConvoyeurState['parts']): ConvoyeurState => ({ ...(initSystem('convoyeur') as ConvoyeurState), parts, tSpawn: 0 });

  it('le tapis n’avance que moteur commande', () => {
    let s = base([part(10, 'A')]);
    s = stepSystem('convoyeur', s, {}) as ConvoyeurState;
    expect(s.parts[0].pos).toBe(10);
    expect(s.moveActual).toBe(false);
    s = stepSystem('convoyeur', s, { moteur: true }) as ConvoyeurState;
    expect(s.parts[0].pos).toBe(12);
    expect(s.moveActual).toBe(true);
  });

  it('sortie en bout de tapis : normal = okB, fragile = manque', () => {
    let s = base([part(BELT_END, 'B'), part(BELT_END - 1, 'A')]);
    s = stepSystem('convoyeur', s, { moteur: true }) as ConvoyeurState;
    expect(s.okB).toBe(1);
    expect(s.misses).toBe(1);
    expect(s.parts).toHaveLength(0);
  });

  it('un nouveau colis apparait toutes les TRI_SPAWN_MS, types alternes A puis B', () => {
    let s: ConvoyeurState = { ...base([]), tSpawn: TRI_SPAWN_MS - 100 };
    s = stepSystem('convoyeur', s, {}) as ConvoyeurState;
    expect(s.parts).toEqual([{ pos: 0, type: 'A' }]);
    s = steps('convoyeur', s, {}, TRI_SPAWN_MS / 100);
    expect(s.parts.map((p) => p.type)).toEqual(['A', 'B']);
  });

  it('capteurs : D-ENTREE, D-TRI et FRAGILE sur le colis le plus avance de la zone', () => {
    const s = base([part(D_ENTEREE_END, 'B'), part(TRI_START, 'B'), part(TRI_START + 5, 'A')]);
    const inp = machineInputs('convoyeur', s, { poussoir: true });
    expect(inp).toMatchObject({ dEntree: true, dTri: true, tTag: true, pRet: true });
    const vide = machineInputs('convoyeur', base([part(D_ENTEREE_END + 1, 'A')]), {});
    expect(vide).toMatchObject({ dEntree: false, dTri: false, tTag: false, pRet: false });
  });
});

describe('robot', () => {
  const at = (x: number, extra: Partial<RobotState> = {}): RobotState => ({ ...(initSystem('robot') as RobotState), x, ...extra });

  it('AVANCER / RECULER deplacent le chariot, les deux ensemble l’immobilisent, borne [0, 100]', () => {
    expect((stepSystem('robot', at(10), { avancer: true }) as RobotState).x).toBe(12);
    expect((stepSystem('robot', at(10), { reculer: true }) as RobotState).x).toBe(8);
    expect((stepSystem('robot', at(10), { avancer: true, reculer: true }) as RobotState).x).toBe(10);
    expect((stepSystem('robot', at(0), { reculer: true }) as RobotState).x).toBe(0);
    expect((stepSystem('robot', at(100), { avancer: true }) as RobotState).x).toBe(100);
  });

  it('BOMBE sur la piece peint, hors piece eclabousse', () => {
    const on = stepSystem('robot', at(50), { bombe: true }) as RobotState;
    expect(on.painted).toBeGreaterThan(0);
    expect(on.spills).toBe(0);
    const off = stepSystem('robot', at(10), { bombe: true }) as RobotState;
    expect(off.painted).toBe(0);
    expect(off.spills).toBe(1);
  });

  it('piece finie puis retour a l’origine = 1 cycle, peinture remise a zero', () => {
    let s = at(60);
    s = steps('robot', s, { bombe: true }, 20);
    expect(s.done).toBe(true);
    expect(s.painted).toBe(100);
    s = steps('robot', s, { reculer: true }, 40);
    expect(s.cycles).toBe(1);
    expect(s.painted).toBe(0);
    expect(numericOf('robot', at(0, { painted: 37 }))).toBe(37);
  });

  it('capteurs P-G / P-M / P-D et retour pistolet', () => {
    expect(machineInputs('robot', at(0), {})).toMatchObject({ pGauche: true, pMilieu: false, pDroite: false, rp: false });
    expect(machineInputs('robot', at(40), { bombe: true })).toMatchObject({ pGauche: false, pMilieu: true, rp: true });
    expect(machineInputs('robot', at(95), {})).toMatchObject({ pDroite: true });
  });
});

describe('passage a niveau', () => {
  it('la barriere descend / remonte progressivement, bornee', () => {
    let s = initSystem('pniveau') as PNiveauState;
    s = stepSystem('pniveau', s, { barriere: true }) as PNiveauState;
    expect(s.barPos).toBe(10);
    s = steps('pniveau', s, { barriere: true }, 20);
    expect(s.barPos).toBe(100);
    expect(machineInputs('pniveau', s, {}).rB).toBe(true);
    s = steps('pniveau', s, {}, 20);
    expect(s.barPos).toBe(0);
  });

  it('un train apparait apres PN_SPAWN_MS', () => {
    let s: PNiveauState = { ...(initSystem('pniveau') as PNiveauState), tSpawn: PN_SPAWN_MS - 100 };
    s = stepSystem('pniveau', s, {}) as PNiveauState;
    expect(s.train).not.toBeNull();
  });

  it('train sur le passage barriere ouverte = danger ; fermee = passage sur', () => {
    const base = initSystem('pniveau') as PNiveauState;
    const open = steps('pniveau', { ...base, train: 0, tSpawn: 0 }, {}, 40);
    expect(open.danger).toBeGreaterThan(0);
    expect(open.trains).toBe(1);
    const closed = steps('pniveau', { ...base, train: 0, tSpawn: 0, barPos: 100 }, { barriere: true }, 40);
    expect(closed.danger).toBe(0);
    expect(closed.seenClosed).toBe(true);
    expect(closed.trains).toBe(1);
  });

  it('D-1 amont et D-2 aval selon la position du train', () => {
    const base = initSystem('pniveau') as PNiveauState;
    expect(machineInputs('pniveau', { ...base, train: 20 }, {})).toMatchObject({ dEntree: true, dSortie: false });
    expect(machineInputs('pniveau', { ...base, train: 80 }, {})).toMatchObject({ dEntree: false, dSortie: true });
    expect(machineInputs('pniveau', { ...base, train: null }, {})).toMatchObject({ dEntree: false, dSortie: false });
  });
});

describe('ecluse', () => {
  const base = (p: Partial<EcluseState> = {}): EcluseState => ({ ...(initSystem('ecluse') as EcluseState), tSpawn: 0, ...p });

  it('porte commandee hors egalisation : refusee et comptee en DANGER', () => {
    const s = stepSystem('ecluse', base({ lvl: 50 }), { mPmon: true, mPval: true }) as EcluseState;
    expect(s.pAm).toBe(0);
    expect(s.pAv).toBe(0);
    expect(s.danger).toBe(2);
  });

  it('porte commandee niveau egalise : s’ouvre sans danger, se referme seule', () => {
    let s = steps('ecluse', base({ lvl: 100 }), { mPmon: true }, 10);
    expect(s.pAm).toBe(100);
    expect(s.danger).toBe(0);
    s = steps('ecluse', s, {}, 10);
    expect(s.pAm).toBe(0);
  });

  it('vannes efficaces seulement portes fermees (etancheite), et pas les deux a la fois', () => {
    expect((stepSystem('ecluse', base({ lvl: 50 }), { vRem: true }) as EcluseState).lvl).toBe(52);
    expect((stepSystem('ecluse', base({ lvl: 50 }), { vVid: true }) as EcluseState).lvl).toBe(48);
    expect((stepSystem('ecluse', base({ lvl: 50 }), { vRem: true, vVid: true }) as EcluseState).lvl).toBe(50);
    expect((stepSystem('ecluse', base({ lvl: 50, pAv: 50 }), { vRem: true }) as EcluseState).lvl).toBe(50);
  });

  it('transit descendant complet : entree amont, sortie aval', () => {
    // tSpawn tres negatif : pas de nouveau bateau pendant le test
    let s = base({ lvl: 100, boat: 'amont', sens: 'desc', tSpawn: -100000 });
    s = steps('ecluse', s, { mPmon: true }, 10);
    expect(s.boat).toBe('sas');
    s = steps('ecluse', s, {}, 10); // porte amont se referme
    s = steps('ecluse', s, { vVid: true }, 50);
    expect(s.lvl).toBe(0);
    s = steps('ecluse', s, { mPval: true }, 10);
    expect(s.boat).toBeNull();
    expect(s.transits).toBe(1);
    expect(s.danger).toBe(0);
  });

  it('les bateaux alternent : descendant (amont) puis montant (aval)', () => {
    let s = base({ tSpawn: ECL_SPAWN_MS - 100 });
    s = stepSystem('ecluse', s, {}) as EcluseState;
    expect(s).toMatchObject({ boat: 'amont', sens: 'desc', nSpawn: 1 });
    s = { ...s, boat: null, tSpawn: ECL_SPAWN_MS - 100 };
    s = stepSystem('ecluse', s, {}) as EcluseState;
    expect(s).toMatchObject({ boat: 'aval', sens: 'mont', nSpawn: 2 });
  });

  it('capteurs de portes, de niveau et de bateau', () => {
    const inp = machineInputs('ecluse', base({ lvl: 100, pAm: 100, boat: 'sas' }), {});
    expect(inp).toMatchObject({
      pAmOuv: true, pAmFerm: false, pAvOuv: false, pAvFerm: true,
      nAm: true, nAv: false, dSas: true, dAm: false, dAv: false,
    });
    expect(numericOf('ecluse', base({ lvl: 33 }))).toBe(33);
  });

  it('mission « tout ferme et au repos » apres 3 transits', () => {
    const done = objectives('ecluse', base({ transits: 3 }));
    expect(done.every((o) => o.done)).toBe(true);
    const ouvert = objectives('ecluse', base({ transits: 3, pAm: 50 }));
    expect(ouvert.find((o) => o.label.startsWith('Tout'))?.done).toBe(false);
  });
});
