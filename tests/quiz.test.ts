import { ART_IDS, type ArtId } from '../src/content/artIds';
import { QUIZZES, prepareRun } from '../src/content/quiz';
import { COURSE_FICHES } from '../src/content/course';

describe('banques de quiz', () => {
  it('expose des identifiants uniques de quiz', () => {
    const ids = QUIZZES.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('chaque question a 4 options uniques, une bonne réponse valide et une explication', () => {
    for (const quiz of QUIZZES) {
      for (const q of quiz.questions) {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.correct).toBeGreaterThanOrEqual(0);
        expect(q.correct).toBeLessThan(4);
        expect(q.explain.length).toBeGreaterThan(0);
        expect(q.prompt.length).toBeGreaterThan(0);
      }
    }
  });

  it('les identifiants de questions sont uniques sur tous les quiz', () => {
    const ids = QUIZZES.flatMap((q) => q.questions.map((x) => x.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('les quiz image référencent des dessins existants et en ont un chacun', () => {
    const imageQuiz = QUIZZES.find((q) => q.id === 'images');
    expect(imageQuiz).toBeDefined();
    for (const q of imageQuiz!.questions) {
      expect(ART_IDS).toContain(q.art as ArtId);
    }
  });

  it('prepareRun garde la bonne réponse, mélange les options et les questions', () => {
    const source = QUIZZES[0].questions;
    const run = prepareRun(source);
    expect(run).toHaveLength(source.length);
    for (const q of run) {
      const original = source.find((s) => s.id === q.id)!;
      expect([...q.options].sort()).toEqual([...original.options].sort());
      expect(q.options[q.correct]).toBe(original.options[original.correct]);
    }
  });
});

describe('fiches de cours', () => {
  it('ont des identifiants uniques et un contenu non vide', () => {
    const ids = COURSE_FICHES.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const fiche of COURSE_FICHES) {
      expect(fiche.blocks.length).toBeGreaterThan(0);
      for (const block of fiche.blocks) {
        if (block.kind === 'p') {
          expect(block.text.length).toBeGreaterThan(0);
        } else {
          expect(block.items.length).toBeGreaterThan(0);
          for (const item of block.items) {
            expect(item.length).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it('couvrent les thèmes réflexes attendus', () => {
    const ids = COURSE_FICHES.map((f) => f.id);
    for (const expected of ['cycle', 'modifier', 'telechargement', 'aru', 'consignation', 'jamais']) {
      expect(ids).toContain(expected);
    }
  });
});
