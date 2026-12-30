import app from '../app.json';
import pkg from '../package.json';
import { CHANGELOG } from '../src/content/changelog';
import { LABS } from '../src/content/labs';
import { MODULE_GROUPS, MODULES } from '../src/content/modules';
import { QUIZZES } from '../src/content/quiz';
import { LEVELS } from '../src/content/levels';
import {
  emptyProgress,
  isQuizPassed,
  machineProgress,
  missionKeys,
  parseProgress,
  summarize,
  toggleModule,
  withMissions,
  withQuiz,
} from '../src/state/progress';
import { MACHINE_IDS } from '../src/types';

const MODULE_IDS = MODULES.map((m) => m.id);
const QUIZ_IDS = QUIZZES.map((q) => q.id);

describe('progression', () => {
  it('aller-retour de sérialisation', () => {
    let p = withQuiz(emptyProgress(), 'vocab', 7, 10);
    p = { ...withMissions(toggleModule(p, 'bases'), ['cuve:0', 'cuve:fHaut']), brand: 'schneider', lastMachine: 'four' };
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
  });

  it('contenu absent, corrompu ou inattendu : ne lève jamais', () => {
    for (const raw of [null, '', '{{{', 'null', '42', '[]']) expect(parseProgress(raw)).toEqual(emptyProgress());
    const odd = { modules: ['a', 3, 'a'], missions: 'x', quizzes: { q: null, r: { score: '1' } }, brand: 'abb', lastMachine: 'zzz' };
    expect(parseProgress(JSON.stringify(odd))).toEqual({ ...emptyProgress(), modules: ['a'] });
  });

  it('seul le meilleur score est gardé, même si le quiz grossit', () => {
    let p = withQuiz(emptyProgress(), 'q', 8, 10);
    expect(withQuiz(p, 'q', 5, 10)).toBe(p);
    p = withQuiz(p, 'q', 18, 20);
    expect(p.quizzes.q).toEqual({ score: 18, total: 20 });
    expect(isQuizPassed(p.quizzes.q)).toBe(true);
    expect(isQuizPassed({ score: 6, total: 10 })).toBe(false);
    expect(isQuizPassed(undefined)).toBe(false);
  });

  it('une mission déjà validée ne recrée pas l’état', () => {
    const p = withMissions(emptyProgress(), ['cuve:0']);
    expect(withMissions(p, ['cuve:0'])).toBe(p);
    expect(machineProgress(p, 'cuve')).toEqual({ done: 1, total: missionKeys('cuve').length });
  });

  it('0 % au départ, 100 % quand tout est fait', () => {
    expect(summarize(emptyProgress(), MODULE_IDS, QUIZ_IDS).percent).toBe(0);
    let p = withMissions(emptyProgress(), MACHINE_IDS.flatMap(missionKeys));
    for (const id of MODULE_IDS) p = toggleModule(p, id);
    for (const q of QUIZZES) p = withQuiz(p, q.id, q.questions.length, q.questions.length);
    expect(summarize(p, MODULE_IDS, QUIZ_IDS).percent).toBe(100);
  });
});

describe('contenu', () => {
  it('modules : identifiants uniques, groupes et liens valides', () => {
    expect(new Set(MODULE_IDS).size).toBe(MODULE_IDS.length);
    for (const m of MODULES) {
      expect(MODULE_GROUPS).toContain(m.group);
      expect(m.fiches.length).toBeGreaterThan(0);
      if (m.quiz) expect(QUIZ_IDS).toContain(m.quiz);
      if (m.lab) expect(LABS.map((l) => l.id)).toContain(m.lab);
      if (m.machine) expect(MACHINE_IDS).toContain(m.machine);
    }
  });

  it('tableaux : autant de cellules que d’en-têtes', () => {
    const ids = MODULES.flatMap((m) => m.fiches.map((f) => f.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const f of MODULES.flatMap((m) => m.fiches)) for (const b of f.blocks) {
      if (b.kind === 'table') for (const r of b.rows) expect(r).toHaveLength(b.head.length);
    }
  });

  it('chaque machine apparaît une fois dans l’atelier', () => {
    expect(LEVELS.flatMap((l) => l.machines.map((m) => m.id)).sort()).toEqual([...MACHINE_IDS].sort());
  });

  it('version identique dans app.json, package.json et les nouveautés', () => {
    expect(app.expo.version).toBe(pkg.version);
    expect(CHANGELOG[0].version).toBe(pkg.version);
  });
});
