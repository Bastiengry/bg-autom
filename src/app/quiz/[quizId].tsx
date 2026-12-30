import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { NotFound } from '../../components/NotFound';
import { QuizScreen } from '../../screens/QuizScreen';
import { quizById } from '../../content/quiz';

export default function QuizPlayRoute() {
  const { quizId } = useLocalSearchParams<{ quizId: string }>();
  const quiz = quizById(quizId);
  return quiz ? <QuizScreen quiz={quiz} /> : <NotFound what="Ce quiz" />;
}
