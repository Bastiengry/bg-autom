import React from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { QuizScreen } from '../../screens/QuizScreen';
import { quizById } from '../../content/quiz';

export default function QuizPlayRoute() {
  const params = useLocalSearchParams<{ quizId: string }>();
  const quiz = quizById(params.quizId);
  if (!quiz) {
    return <Text style={{ color: '#8CA0BF', padding: 16 }}>Quiz introuvable.</Text>;
  }
  return <QuizScreen quiz={quiz} />;
}
