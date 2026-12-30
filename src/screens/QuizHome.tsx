import React from 'react';
import { router } from 'expo-router';
import { Icon } from '../components/Icon';
import { Card, ListRow, Screen } from '../components/ui';
import { QUIZZES } from '../content/quiz';
import type { IconName } from '../components/iconPaths';
import { isQuizPassed } from '../state/progress';
import { useProgress } from '../state/progressContext';
import { C } from '../theme';

const ICONS: Record<string, IconName> = {
  fondamentaux: 'school-outline',
  images: 'gate-and',
  vocab: 'book-open-variant',
  constructeurs: 'robot-industrial-outline',
  regulation: 'chart-bell-curve-cumulative',
  supervision: 'monitor-dashboard',
  reflexes: 'clipboard-check-outline',
  process: 'shield-alert-outline',
};

export function QuizHome() {
  const { progress } = useProgress();
  return (
    <Screen title="Quiz" subtitle="Un quiz est réussi à partir de 70 % de bonnes réponses. Les questions sont mélangées à chaque partie.">
      <Card>
        {QUIZZES.map((quiz) => {
          const best = progress.quizzes[quiz.id];
          const score = best ? `Meilleur score : ${best.score}/${best.total}` : `${quiz.questions.length} questions`;
          return (
            <ListRow
              key={quiz.id}
              icon={ICONS[quiz.id] ?? 'clipboard-check-outline'}
              title={quiz.title}
              detail={`${quiz.desc}\n${score}`}
              right={isQuizPassed(best) ? <Icon name="check-circle" size={22} color={C.ok} /> : undefined}
              onPress={() => router.push(`/quiz/${quiz.id}`)}
            />
          );
        })}
      </Card>
    </Screen>
  );
}
