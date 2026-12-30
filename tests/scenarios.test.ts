// Scénarios v0.5 : four, portail, mélangeur, mise en carton.
import { INCIDENTS, applyIncidentLevel } from '../src/system/incidents';
import { initSystem, machineInputs, stepSystem } from '../src/system/machines';
import type {
  ConditionnementState,
  FourState,
  MelangeurState,
  PortailState,
  ScenarioId,
} from '../src/system/scenarios';
import { Sim, type Bits } from './helpers';

const SCENARIOS: ScenarioId[] = ['four', 'portail', 'melangeur', 'conditionnement'];
const MODES = ['grafcet', 'ladder'] as const;

const steps = <S,>(m: ScenarioId, s: S, o: Bits, n: number): S => {
  let cur = s as never;
  for (let i = 0; i < n; i++) cur = stepSystem(m, cur, o) as never;
  return cur;
};

/** Déroule l'exemple jusqu'au bout ; portail et mélangeur demandent un MARCHE par cycle. */
const complete = (m: ScenarioId, mode: (typeof MODES)[number]) => {
  const sim = new Sim(m, mode);
  const rounds = m === 'portail' || m === 'melangeur' ? 4 : 1;
  for (let i = 0; i < rounds; i++) sim.push('bMarche').run(rounds > 1 ? 30_000 : 70_000);
  return sim;
};

describe('les programmes exemples remplissent toutes les missions', () => {
  for (const m of SCENARIOS) for (const mode of MODES) {
    it(`${m} / ${mode}`, () => expect(complete(m, mode).missing()).toEqual([]));
  }
});

describe('arrêt d’urgence', () => {
  const MOVING: Record<ScenarioId, string[]> = {
    four: ['chauffe'],
    portail: ['ouvrir', 'fermer'],
    melangeur: ['vA', 'vB', 'agit', 'vVid'],
    conditionnement: ['tapis', 'evac'],
  };
  for (const m of SCENARIOS) for (const mode of MODES) {
    it(`${m} / ${mode} : coupure dès le scan suivant, verrouillée jusqu’à MARCHE`, () => {
      // On coupe à plusieurs instants pour couvrir chaque phase du cycle.
      for (let at = 1000; at <= 21_000; at += 1000) {
        const sim = new Sim(m, mode);
        sim.push('bMarche').run(at);
        const wasRunning = MOVING[m].some((id) => sim.commanded[id]);
        sim.aru = false;
        sim.run(200);
        for (const id of MOVING[m]) expect({ at, id, on: !!sim.commanded[id] }).toEqual({ at, id, on: false });
        sim.aru = true;
        sim.run(5000, () => {
          for (const id of MOVING[m]) expect({ at, id, on: !!sim.commanded[id] }).toEqual({ at, id, on: false });
        });
        if (wasRunning) {
          let restarted = false;
          sim.push('bMarche').run(10_000, () => {
            restarted ||= MOVING[m].some((id) => sim.commanded[id]);
          });
          expect({ at, restarted }).toEqual({ at, restarted: true });
        }
      }
    });
  }
});

describe('incidents : l’exemple Ladder les traite tous', () => {
  for (const m of SCENARIOS) for (const inc of INCIDENTS[m]) {
    it(`${m} / ${inc.id}`, () => {
      const sim = new Sim(m, 'ladder');
      sim.incident = inc.id;
      sim.push('bMarche').run(20_000);
      expect(sim.incidentHandled()).toBe(true);
    });
  }

  it('la sonde coupée fait lire 0 %, uniquement sur le four', () => {
    expect(applyIncidentLevel('four', 'fSonde', 80)).toBe(0);
    expect(applyIncidentLevel('four', null, 80)).toBe(80);
    expect(applyIncidentLevel('cuve', 'fSonde', 80)).toBe(80);
  });
});

describe('four', () => {
  it('chauffer sans ventilation est compté', () => {
    const s = steps('four', initSystem('four') as FourState, { chauffe: true }, 5);
    expect(s.dry).toBe(5);
    expect(s.temp).toBeGreaterThan(0);
  });

  it('chauffe permanente : le thermostat de sécurité se déclenche', () => {
    const s = steps('four', initSystem('four') as FourState, { chauffe: true, ventil: true }, 1200);
    expect(machineInputs('four', s, {}).thSecu).toBe(true);
    expect(s.over).toBeGreaterThan(0);
  });

  it('un seul seuil fait battre le contacteur, l’hystérésis non', () => {
    const tor = new Sim('four', 'blocks').run(70_000).sys as FourState;
    const hyst = complete('four', 'ladder').sys as FourState;
    expect(tor.bestHoldMs).toBeGreaterThanOrEqual(30_000);
    expect(tor.regulated).toBe(false);
    expect(hyst.regulated).toBe(true);
    expect(tor.starts).toBeGreaterThan(hyst.starts * 3);
  });
});

describe('portail', () => {
  it('les deux sens commandés ensemble : conflit et aucun mouvement', () => {
    const s = steps('portail', initSystem('portail') as PortailState, { ouvrir: true, fermer: true }, 4);
    expect(s).toMatchObject({ conflits: 4, pos: 0 });
  });

  it('forcer la fermeture sur un obstacle est un danger', () => {
    let s = initSystem('portail') as PortailState;
    s = steps('portail', s, { ouvrir: true }, 40);
    s = { ...s, blockMs: 2000, carIn: null };
    s = steps('portail', s, { fermer: true }, 10);
    expect(s.danger).toBeGreaterThan(0);
  });

  it('la cellule est en sécurité positive', () => {
    const s = initSystem('portail') as PortailState;
    expect(machineInputs('portail', s, {}).cell).toBe(true);
    expect(machineInputs('portail', { ...s, blockMs: 500 }, {}).cell).toBe(false);
  });
});

describe('mélangeur', () => {
  const batch = (mixTicks: number, aTicks = 40) => {
    let s = initSystem('melangeur') as MelangeurState;
    s = steps('melangeur', s, { vB: true }, 80);
    s = steps('melangeur', s, { vA: true }, aTicks);
    s = steps('melangeur', s, { agit: true }, mixTicks);
    return steps('melangeur', s, { vVid: true }, 80);
  };

  it('lot conforme, lot mal agité, lot surdosé', () => {
    expect(batch(50)).toMatchObject({ ok: 1, ko: 0 });
    expect(batch(30)).toMatchObject({ ok: 0, ko: 1 });
    expect(batch(50, 50)).toMatchObject({ ok: 0, ko: 1 });
  });

  it('le Grafcet active bien les deux branches en parallèle', () => {
    const sim = new Sim('melangeur', 'grafcet');
    sim.push('bMarche').run(1000);
    expect([...sim.interp.active].sort()).toEqual([1, 3]);
  });
});

describe('mise en carton', () => {
  it('une impulsion par bouteille, lisible par un front', () => {
    let s = initSystem('conditionnement') as ConditionnementState;
    let rises = 0;
    let prev = false;
    for (let i = 0; i < 60; i++) {
      s = steps('conditionnement', s, { tapis: s.inCarton < 6 }, 1);
      const now = machineInputs('conditionnement', s, {}).dBout;
      if (now && !prev) rises += 1;
      prev = now;
    }
    expect(rises).toBe(6);
    expect(s.inCarton).toBe(6);
  });

  it('un carton trop plein casse, un carton incomplet est non conforme', () => {
    const over = steps('conditionnement', initSystem('conditionnement') as ConditionnementState, { tapis: true }, 90);
    expect(over.casse).toBeGreaterThan(0);
    let s = steps('conditionnement', initSystem('conditionnement') as ConditionnementState, { tapis: true }, 25);
    s = steps('conditionnement', s, { evac: true }, 1);
    expect(s).toMatchObject({ ko: 1, ok: 0 });
  });

  it('le compteur Ladder conserve le compte après un arrêt', () => {
    const sim = new Sim('conditionnement', 'ladder');
    sim.push('bMarche').run(4000).push('bArret').run(3000);
    expect((sim.sys as ConditionnementState).inCarton).toBeGreaterThan(0);
    sim.push('bMarche').run(20_000);
    expect(sim.sys).toMatchObject({ ko: 0, casse: 0 });
    expect((sim.sys as ConditionnementState).ok).toBeGreaterThan(0);
  });
});
