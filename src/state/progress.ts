// Progression de l'apprenant : module pur (sérialisation, calculs). Le contexte React est à part.
import { INCIDENTS } from '../system/incidents';
import { initSystem, objectives } from '../system/machines';
import type { Brand } from '../labs/logic';
import { MACHINE_IDS, type MachineId } from '../types';

export const PROGRESS_KEY = 'bgautom.progress.v1';

export interface QuizBest {
  score: number;
  total: number;
}

export interface Progress {
  brand: Brand;
  modules: string[];
  quizzes: Record<string, QuizBest>;
  /** Missions validées : `cuve:0` (objectif n° 0) ou `cuve:fHaut` (incident). */
  missions: string[];
  lastMachine: MachineId | null;
}

export const emptyProgress = (): Progress => ({
  brand: 'siemens',
  modules: [],
  quizzes: {},
  missions: [],
  lastMachine: null,
});

const strings = (x: unknown): string[] =>
  Array.isArray(x) ? [...new Set(x.filter((v): v is string => typeof v === 'string'))] : [];

/** Relit la progression ; tout contenu inattendu est ignoré sans lever. */
export function parseProgress(raw: string | null): Progress {
  const base = emptyProgress();
  if (!raw) return base;
  let p: Partial<Record<keyof Progress, unknown>>;
  try {
    p = JSON.parse(raw);
  } catch {
    return base;
  }
  if (!p || typeof p !== 'object') return base;
  const quizzes: Record<string, QuizBest> = {};
  if (p.quizzes && typeof p.quizzes === 'object') {
    for (const [id, q] of Object.entries(p.quizzes as Record<string, Partial<QuizBest> | null>)) {
      if (typeof q?.score === 'number' && typeof q.total === 'number') quizzes[id] = { score: q.score, total: q.total };
    }
  }
  return {
    brand: p.brand === 'schneider' ? 'schneider' : 'siemens',
    modules: strings(p.modules),
    quizzes,
    missions: strings(p.missions),
    lastMachine: MACHINE_IDS.includes(p.lastMachine as MachineId) ? (p.lastMachine as MachineId) : null,
  };
}

/** Ne garde que le meilleur score (en proportion, le nombre de questions pouvant évoluer). */
export function withQuiz(p: Progress, id: string, score: number, total: number): Progress {
  const prev = p.quizzes[id];
  if (total <= 0 || (prev && prev.score / prev.total >= score / total)) return p;
  return { ...p, quizzes: { ...p.quizzes, [id]: { score, total } } };
}

export function withMissions(p: Progress, keys: string[]): Progress {
  const fresh = keys.filter((k) => !p.missions.includes(k));
  return fresh.length ? { ...p, missions: [...p.missions, ...fresh] } : p;
}

export function toggleModule(p: Progress, id: string): Progress {
  return {
    ...p,
    modules: p.modules.includes(id) ? p.modules.filter((m) => m !== id) : [...p.modules, id],
  };
}

export function missionKeys(machine: MachineId): string[] {
  return [
    ...objectives(machine, initSystem(machine)).map((_, i) => `${machine}:${i}`),
    ...INCIDENTS[machine].map((i) => `${machine}:${i.id}`),
  ];
}

export function machineProgress(p: Progress, machine: MachineId): { done: number; total: number } {
  const keys = missionKeys(machine);
  return { done: keys.filter((k) => p.missions.includes(k)).length, total: keys.length };
}

export const QUIZ_PASS = 0.7;

export const isQuizPassed = (q: QuizBest | undefined) => !!q && q.score / q.total >= QUIZ_PASS;

export interface Summary {
  modules: { done: number; total: number };
  quizzes: { done: number; total: number };
  missions: { done: number; total: number };
  /** Moyenne des trois volets, en %. */
  percent: number;
}

export function summarize(p: Progress, moduleIds: string[], quizIds: string[]): Summary {
  const modules = { done: moduleIds.filter((id) => p.modules.includes(id)).length, total: moduleIds.length };
  const quizzes = { done: quizIds.filter((id) => isQuizPassed(p.quizzes[id])).length, total: quizIds.length };
  const missions = MACHINE_IDS.reduce(
    (acc, m) => {
      const x = machineProgress(p, m);
      return { done: acc.done + x.done, total: acc.total + x.total };
    },
    { done: 0, total: 0 },
  );
  const ratio = (x: { done: number; total: number }) => (x.total ? x.done / x.total : 0);
  return {
    modules,
    quizzes,
    missions,
    percent: Math.round(((ratio(modules) + ratio(quizzes) + ratio(missions)) / 3) * 100),
  };
}
