// Tests unitaires des incidents (src/system/incidents.ts) : forcages d'E/S et validation
// des missions, plus une verification d'integration sur les programmes exemples.
import {
  INCIDENTS,
  applyIncidentInputs,
  applyIncidentOutputs,
  incidentOk,
} from '../src/system/incidents';
import { initInterpState, runProgram } from '../src/engine/interpreters';
import { MACHINES, initSystem, machineInputs, numericOf, stepSystem } from '../src/system/machines';
import { exampleGrafcet, exampleLadder } from '../src/programs/examples';
import { MACHINE_IDS, type AnyProgram, type MachineId, type ProgramMode } from '../src/types';

describe('catalogue des incidents', () => {
  it('chaque machine a des incidents d’ids uniques, textes non vides, dont la coupure du cable AU', () => {
    for (const m of MACHINE_IDS) {
      const list = INCIDENTS[m];
      expect(new Set(list.map((i) => i.id)).size).toBe(list.length);
      expect(list.some((i) => i.id === 'fCable')).toBe(true);
      for (const i of list) {
        for (const t of [i.label, i.detail, i.hint, i.mission]) expect(t.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('chaque incident a un effet : il force au moins une entree ou une sortie', () => {
    for (const m of MACHINE_IDS) {
      const ins = Object.fromEntries(MACHINES[m].vars.filter((v) => v.kind === 'input').map((v) => [v.id, v.id === 'bAru']));
      const outs = Object.fromEntries(MACHINES[m].vars.filter((v) => v.kind === 'output').map((v) => [v.id, false]));
      for (const inc of INCIDENTS[m]) {
        const changed =
          JSON.stringify(applyIncidentInputs(m, inc.id, ins)) !== JSON.stringify(ins) ||
          JSON.stringify(applyIncidentOutputs(m, inc.id, outs)) !== JSON.stringify(outs) ||
          // sortie forcee a 0 : verifier avec la sortie commandee a 1
          JSON.stringify(applyIncidentOutputs(m, inc.id, Object.fromEntries(Object.keys(outs).map((k) => [k, true])))) !==
            JSON.stringify(Object.fromEntries(Object.keys(outs).map((k) => [k, true])));
        expect({ machine: m, incident: inc.id, changed }).toEqual({ machine: m, incident: inc.id, changed: true });
      }
    }
  });

  it('les variables forcees existent dans la machine', () => {
    for (const m of MACHINE_IDS) {
      const ids = new Set(MACHINES[m].vars.map((v) => v.id));
      for (const inc of INCIDENTS[m]) {
        for (const k of Object.keys(applyIncidentInputs(m, inc.id, {}))) expect(ids.has(k)).toBe(true);
        for (const k of Object.keys(applyIncidentOutputs(m, inc.id, {}))) expect(ids.has(k)).toBe(true);
      }
    }
  });
});

describe('applyIncidentInputs / applyIncidentOutputs', () => {
  it('sans incident : copie identique, sans mutation', () => {
    const vars = { bAru: true, sHaut: false };
    const out = applyIncidentInputs('cuve', null, vars);
    expect(out).toEqual(vars);
    expect(out).not.toBe(vars);
    expect(applyIncidentOutputs('cuve', null, { vanneR: true })).toEqual({ vanneR: true });
  });

  it('coupure cable AU : bAru lu a false, quelle que soit la machine', () => {
    for (const m of MACHINE_IDS) expect(applyIncidentInputs(m, 'fCable', { bAru: true }).bAru).toBe(false);
  });

  it('les forcages ne s’appliquent qu’a leur machine (fCapteur robot ≠ pniveau)', () => {
    expect(applyIncidentInputs('robot', 'fCapteur', {})).toEqual({ pDroite: true });
    expect(applyIncidentInputs('pniveau', 'fCapteur', {})).toEqual({ dEntree: true });
    expect(applyIncidentInputs('feux', 'fHaut', {})).toEqual({});
    expect(applyIncidentOutputs('cuve', 'fBombe', {})).toEqual({});
  });

  it('ne mute pas les sorties commandees', () => {
    const cmd = { bombe: false };
    const actual = applyIncidentOutputs('robot', 'fBombe', cmd);
    expect(actual.bombe).toBe(true);
    expect(cmd.bombe).toBe(false);
  });
});

describe('incidentOk : jugement sur les sorties COMMANDEES', () => {
  it('bombe forcee ouverte : validable si le programme coupe la commande (regression : impossible avant)', () => {
    const commanded = { bombe: false, avancer: false, reculer: false, voyRouge: true };
    expect(incidentOk('robot', 'fBombe', commanded, {})).toBe(true);
    // les sorties reelles ont la bombe forcee : les juger rendait la mission impossible
    expect(incidentOk('robot', 'fBombe', applyIncidentOutputs('robot', 'fBombe', commanded), {})).toBe(false);
  });

  it('feu R2 mort : validable si R1 et R2 sont commandes (regression : impossible avant)', () => {
    const commanded = { r1: true, r2: true };
    expect(incidentOk('feux', 'fR2Dead', commanded, {})).toBe(true);
    expect(applyIncidentOutputs('feux', 'fR2Dead', commanded).r2).toBe(false);
  });

  it('robot AU : chariot a l’arret exige (pas seulement la bombe)', () => {
    expect(incidentOk('robot', 'fCable', { voyRouge: true, avancer: true }, {})).toBe(false);
    expect(incidentOk('robot', 'fCable', { voyRouge: true }, {})).toBe(true);
    expect(incidentOk('robot', 'fCapteur', { voyRouge: true, avancer: true }, {})).toBe(true);
  });

  it('convoyeur AU : poussoir coupe exige', () => {
    expect(incidentOk('convoyeur', 'fCable', { voyRouge: true, poussoir: true }, {})).toBe(false);
    expect(incidentOk('convoyeur', 'fCable', { voyRouge: true }, {})).toBe(true);
    expect(incidentOk('convoyeur', 'fMoteur', { voyRouge: true, poussoir: true }, {})).toBe(true);
  });

  it('feux AU : deux rouges et aucun vert/orange', () => {
    expect(incidentOk('feux', 'fCable', { r1: true, r2: true }, {})).toBe(true);
    expect(incidentOk('feux', 'fCable', { r1: true, r2: true, o1: true }, {})).toBe(false);
  });

  it('cuve BH force : il faut le voyant ET l’incoherence lue (BH sans BM)', () => {
    expect(incidentOk('cuve', 'fHaut', { voyRouge: true }, { sHaut: true, sMoyen: false })).toBe(true);
    expect(incidentOk('cuve', 'fHaut', { voyRouge: true }, { sHaut: true, sMoyen: true })).toBe(false);
    expect(incidentOk('cuve', 'fVanne', { voyRouge: true, vanneR: true }, {})).toBe(false);
  });

  it('passage a niveau AU : barriere maintenue fermee + feux', () => {
    expect(incidentOk('pniveau', 'fCable', { barriere: true, feux: true }, {})).toBe(true);
    expect(incidentOk('pniveau', 'fCable', { feux: true }, {})).toBe(false);
    expect(incidentOk('pniveau', 'fBarriere', { alarme: true }, {})).toBe(true);
  });

  it('ecluse N-AM colle : portes ET vannes coupees, alarme', () => {
    expect(incidentOk('ecluse', 'fNiveau', { alarme: true }, {})).toBe(true);
    expect(incidentOk('ecluse', 'fNiveau', { alarme: true, vRem: true }, {})).toBe(false);
    expect(incidentOk('ecluse', 'fCable', { vVid: true }, {})).toBe(false);
    expect(incidentOk('ecluse', 'fPorte', { alarme: true }, {})).toBe(true);
  });
});

// Integration : boucle de simulation identique a SimulationScreen (forcages, sorties commandees).
function simulateIncident(machine: MachineId, mode: ProgramMode, program: AnyProgram, incident: string): boolean {
  let sys = initSystem(machine);
  let interp = initInterpState();
  let actual: Record<string, boolean> = {};
  let okTicks = 0;
  for (let i = 0; i < 300; i++) {
    const base: Record<string, boolean> = {};
    for (const v of MACHINES[machine].vars) if (v.kind === 'input') base[v.id] = false;
    Object.assign(base, machineInputs(machine, sys, actual), { bMarche: i < 6 });
    // le defaut survient a 15 s, machine en marche
    const vars = i >= 150 ? applyIncidentInputs(machine, incident, base) : base;
    const r = runProgram(mode, program, vars, interp, { level: numericOf(machine, sys) });
    interp = r.state;
    actual = i >= 150 ? applyIncidentOutputs(machine, incident, r.outputs) : r.outputs;
    sys = stepSystem(machine, sys, actual, vars);
    if (i >= 155 && incidentOk(machine, incident, r.outputs, vars)) okTicks++;
  }
  return okTicks > 0;
}

describe('programmes exemples : la coupure du cable AU est traitee en etat sur', () => {
  for (const m of MACHINE_IDS) {
    for (const mode of ['grafcet', 'ladder'] as const) {
      it(`${m} / ${mode}`, () => {
        const program = mode === 'grafcet' ? exampleGrafcet(m) : exampleLadder(m);
        expect(simulateIncident(m, mode, program, 'fCable')).toBe(true);
      });
    }
  }
});
