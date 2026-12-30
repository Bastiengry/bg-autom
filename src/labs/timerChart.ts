// Chronogramme TON / TOF / TP : calculé par le vrai moteur Ladder du simulateur.
import { initInterpState, runProgram } from '../engine/interpreters';
import type { LadderProgram, LadderTimer } from '../types';

export interface TimerChart {
  input: boolean[];
  q: boolean[];
}

/** `input` : une valeur par cycle de 100 ms. */
export function timerChart(type: LadderTimer['type'], presetMs: number, input: boolean[]): TimerChart {
  const program: LadderProgram = {
    timers: [{ id: 't1', type, presetMs, input: [{ type: 'var', varId: 'IN', negated: false }] }],
    counters: [],
    rungs: [{ output: 'Q', coilType: 'coil', terms: [{ type: 'timerContact', timerId: 't1' }], junctions: [] }],
  };
  let state = initInterpState();
  const q = input.map((on) => {
    const r = runProgram('ladder', program, { IN: on }, state, { level: 0 });
    state = r.state;
    return !!r.outputs.Q;
  });
  return { input, q };
}

/** Signal d'essai : une impulsion longue puis une courte. */
export function testSignal(longMs: number, shortMs: number, totalMs = 10_000): boolean[] {
  const start = 500;
  const second = start + longMs + 2500;
  return Array.from({ length: totalMs / 100 }, (_, i) => {
    const t = i * 100;
    return (t >= start && t < start + longMs) || (t >= second && t < second + shortMs);
  });
}
