// Export SCL / ST et adressage. Le ST généré est réellement exécuté par un mini-interpréteur,
// et ses sorties sont comparées cycle par cycle à celles du moteur du simulateur.
import { exampleLadder } from '../src/programs/examples';
import { addressTable } from '../src/system/addressing';
import { exportLadder } from '../src/system/exportSt';
import { MACHINES, numericOf } from '../src/system/machines';
import { MACHINE_IDS, type LadderProgram, type MachineId } from '../src/types';
import { Sim } from './helpers';

type Env = Record<string, unknown>;

class RTrig { Q = false; m = true; call(p: { CLK: boolean }) { this.Q = p.CLK && !this.m; this.m = p.CLK; } }
class FTrig { Q = false; m = true; call(p: { CLK: boolean }) { this.Q = !p.CLK && !this.m; this.m = !p.CLK; } }
class Timer {
  Q = false; et = 0; last = false; armed = false;
  constructor(private type: string) {}
  call({ IN, PT }: { IN: boolean; PT: number }) {
    if (this.type === 'TON') {
      this.et = IN ? Math.min(this.et + 100, PT) : 0;
      this.Q = this.et >= PT;
    } else if (this.type === 'TOF') {
      // Avant la première activation, un TOF réel reste à 0.
      this.armed ||= IN;
      this.et = IN ? 0 : Math.min(this.et + 100, PT);
      this.Q = IN || (this.armed && this.et < PT);
    } else {
      if (this.Q) { this.et += 100; this.Q = this.et < PT; }
      else if (IN && !this.last) { this.et = 0; this.Q = true; }
      this.last = IN;
    }
  }
}
class Counter {
  Q = false; cv = 0; last = false;
  call({ CU, R, PV }: { CU: boolean; R: boolean; PV: number }) {
    if (R) this.cv = 0;
    else if (CU && !this.last) this.cv += 1;
    this.last = CU;
    this.Q = this.cv >= PV;
  }
}

const make = (type: string) =>
  type === 'R_TRIG' ? new RTrig() : type === 'F_TRIG' ? new FTrig() : type === 'CTU' ? new Counter() : new Timer(type);

/** Compile le ST Schneider généré en fonction JavaScript. */
function compile(st: string) {
  const [header, ...rest] = st.split('\n*)\n');
  const env: Env = {};
  for (const m of header.matchAll(/^ {3}(\w+) : (\w+)/gm)) env[m[1]] = m[2] === 'BOOL' ? false : m[2] === 'REAL' ? 0 : make(m[2]);
  const expr = (e: string) =>
    e
      .replace(/t#(\d+)ms/g, '$1')
      .replace(/\bTRUE\b/g, 'true').replace(/\bFALSE\b/g, 'false')
      .replace(/\bAND\b/g, '&&').replace(/\bOR\b/g, '||').replace(/\bNOT\b/g, '!')
      .replace(/\b(?!true\b|false\b|Q\b)([A-Za-z_]\w*)\b/g, 'env.$1');
  const js = rest.join('').split('\n').filter((l) => l && !l.startsWith('(*')).map((l) => {
    const latch = l.match(/^IF (\w+) THEN (\w+) := (TRUE|FALSE); END_IF;$/);
    if (latch) return `if (env.${latch[1]}) env.${latch[2]} = ${latch[3].toLowerCase()};`;
    const call = l.match(/^(\w+)\((.*)\);$/);
    if (call) {
      const args = call[2].split(', ').map((a) => { const [k, v] = a.split(' := '); return `${k}: ${expr(v)}`; });
      return `env.${call[1]}.call({ ${args.join(', ')} });`;
    }
    const assign = l.match(/^(\w+) := (.*);$/);
    if (!assign) throw new Error(`ligne non reconnue : ${l}`);
    return `env.${assign[1]} = ${expr(assign[2])};`;
  });
  // eslint-disable-next-line no-new-func
  return { env, run: new Function('env', js.join('\n')) as (e: Env) => void };
}

function compare(machine: MachineId, program: LadderProgram) {
  const { env, run } = compile(exportLadder(machine, program, 'schneider'));
  const sim = new Sim(machine, 'ladder', program);
  const outs = MACHINES[machine].vars.filter((v) => v.kind !== 'input').map((v) => v.id);
  for (let i = 0; i < 400; i++) {
    if (i === 5 || i === 250) sim.push('bMarche');
    if (i === 200) sim.push('bArret');
    sim.aru = !(i >= 300 && i < 310);
    const niveau = numericOf(machine, sim.sys);
    sim.tick();
    Object.assign(env, sim.inputs, { niveau });
    run(env);
    for (const id of outs) expect({ i, id, v: env[id] }).toEqual({ i, id, v: !!sim.commanded[id] });
  }
}

describe('export ST : même comportement que le simulateur', () => {
  for (const m of MACHINE_IDS) it(m, () => compare(m, exampleLadder(m)));

  it('compteurs CTU et CTD, tempo TOF, rang vide', () => {
    const X = { type: 'var', varId: 'dBout', negated: false } as const;
    const none = { type: 'var', varId: 'bArret', negated: false } as const;
    compare('conditionnement', {
      timers: [{ id: 't1', type: 'TOF', presetMs: 700, input: [X] }],
      counters: [
        { id: 'c1', type: 'CTU', preset: 3, trigger: [X], resetCondition: [none] },
        { id: 'c2', type: 'CTD', preset: 3, trigger: [X], resetCondition: [none] },
      ],
      rungs: [
        { output: 'tapis', coilType: 'coil', terms: [{ type: 'var', varId: 'cPres', negated: false }], junctions: [] },
        { output: 'voyVert', coilType: 'coil', terms: [{ type: 'counterContact', counterId: 'c1' }], junctions: [] },
        { output: 'voyRouge', coilType: 'coil', terms: [{ type: 'counterContact', counterId: 'c2' }], junctions: [] },
        { output: 'M1', coilType: 'coil', terms: [{ type: 'timerContact', timerId: 't1' }], junctions: [] },
        { output: 'M2', coilType: 'coil', terms: [], junctions: [] },
      ],
    });
  });
});

describe('export SCL', () => {
  it('même logique que le ST, syntaxe Siemens', () => {
    for (const m of MACHINE_IDS) {
      const scl = exportLadder(m, exampleLadder(m), 'siemens');
      expect(scl).toContain(`FUNCTION_BLOCK "FB_${m}"`);
      expect(scl.trimEnd().endsWith('END_FUNCTION_BLOCK')).toBe(true);
      const rungs = (code: string) => code.split('\n').filter((l) => /^\s*#?rang\d+ :=/.test(l));
      const st = exportLadder(m, exampleLadder(m), 'schneider').replace(/\b(c\d+)\.Q/g, '$1_Q');
      expect(rungs(scl).map((l) => l.trim().replace(/#/g, ''))).toEqual(rungs(st));
      // Toute variable #locale utilisée est déclarée.
      const [decl, body] = scl.split('\nBEGIN\n');
      for (const [, id] of body.matchAll(/(?<!T)#(\w+)/g)) expect(decl).toMatch(new RegExp(`^ {4}${id} : `, 'm'));
    }
  });

  it('compteur : sortie récupérée par Q =>', () => {
    const scl = exportLadder('conditionnement', exampleLadder('conditionnement'), 'siemens');
    expect(scl).toContain('#c1(CU := #dBout, R := NOT #cPres, PV := 6, Q => #c1_Q);');
  });
});

describe('adressage', () => {
  it('Siemens passe à l’octet suivant après 8 bits, Schneider suit rack.module.voie', () => {
    const inputs = (b: 'siemens' | 'schneider') =>
      addressTable('ecluse', b).filter((v) => v.kind === 'input').map((v) => v.address);
    expect(inputs('siemens').slice(6, 10)).toEqual(['%I0.6', '%I0.7', '%I1.0', '%I1.1']);
    expect(inputs('schneider').slice(7, 9)).toEqual(['%I0.1.7', '%I0.1.8']);
  });

  it('aucune adresse en double', () => {
    for (const m of MACHINE_IDS) for (const b of ['siemens', 'schneider'] as const) {
      const a = addressTable(m, b).map((v) => v.address);
      expect(new Set(a).size).toBe(a.length);
    }
  });
});
