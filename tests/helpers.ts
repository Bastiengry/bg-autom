// Boucle de simulation identique à SimulationScreen : retours d'actionneurs réels,
// forçages d'incidents, impulsions de boutons.
import { initInterpState, runProgram, type InterpState } from '../src/engine/interpreters';
import { exampleBlocks, exampleGrafcet, exampleLadder } from '../src/programs/examples';
import {
  applyIncidentInputs,
  applyIncidentLevel,
  applyIncidentOutputs,
  incidentOk,
} from '../src/system/incidents';
import {
  MACHINES,
  initSystem,
  machineInputs,
  numericOf,
  objectives,
  stepSystem,
  type MachineState,
} from '../src/system/machines';
import type { AnyProgram, MachineId, ProgramMode } from '../src/types';

export type Bits = Record<string, boolean>;

export const exampleOf = (mode: ProgramMode, machine: MachineId): AnyProgram =>
  mode === 'grafcet' ? exampleGrafcet(machine) : mode === 'ladder' ? exampleLadder(machine) : exampleBlocks(machine);

export class Sim {
  sys: MachineState;
  interp: InterpState = initInterpState();
  actual: Bits = {};
  commanded: Bits = {};
  inputs: Bits = {};
  incident: string | null = null;
  aru = true;
  private press: Bits = {};
  private pressTicks = 0;

  constructor(
    readonly machine: MachineId,
    readonly mode: ProgramMode,
    readonly program: AnyProgram = exampleOf(mode, machine),
  ) {
    this.sys = initSystem(machine);
  }

  push(id: 'bMarche' | 'bArret') {
    this.press = { [id]: true };
    this.pressTicks = 6;
    return this;
  }

  tick() {
    const base: Bits = {};
    for (const v of MACHINES[this.machine].vars) if (v.kind === 'input') base[v.id] = false;
    Object.assign(base, machineInputs(this.machine, this.sys, this.actual), { bAru: this.aru });
    if (this.pressTicks > 0) Object.assign(base, this.press);
    this.pressTicks -= 1;
    this.inputs = applyIncidentInputs(this.machine, this.incident, base);
    const level = applyIncidentLevel(this.machine, this.incident, numericOf(this.machine, this.sys));
    const r = runProgram(this.mode, this.program, this.inputs, this.interp, { level });
    this.interp = r.state;
    this.commanded = r.outputs;
    this.actual = applyIncidentOutputs(this.machine, this.incident, r.outputs);
    this.sys = stepSystem(this.machine, this.sys, this.actual, this.inputs);
  }

  /** Avance de `ms` ; `onTick` est appelé après chaque cycle automate. */
  run(ms: number, onTick?: () => void) {
    for (let t = 0; t < ms; t += 100) {
      this.tick();
      onTick?.();
    }
    return this;
  }

  missing(): string[] {
    return objectives(this.machine, this.sys)
      .filter((o) => !o.done)
      .map((o) => o.label);
  }

  incidentHandled(): boolean {
    return !!this.incident && incidentOk(this.machine, this.incident, this.commanded, this.inputs);
  }
}
