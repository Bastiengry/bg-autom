import React from 'react';
import { Screen } from '../components/ui';
import { QuizRunner } from '../components/QuizRunner';
import type { QuizDef } from '../content/quiz';

export function QuizScreen({ quiz }: { quiz: QuizDef }) {
  return (
    <Screen
      back
      title={quiz.title}
      subtitle={quiz.desc}
    >
      <QuizRunner key={quiz.id} quiz={quiz} />
    </Screen>
  );
}
