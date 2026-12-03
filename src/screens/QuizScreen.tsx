import React from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Pill, Screen } from '../components/ui';
import { QuizRunner } from '../components/QuizRunner';
import type { QuizDef } from '../content/quiz';

export function QuizScreen({ quiz }: { quiz: QuizDef }) {
  return (
    <Screen
      title={`${quiz.icon} ${quiz.title}`}
      subtitle={quiz.desc}
    >
      <QuizRunner key={quiz.id} quiz={quiz} />
      <View style={styles.footer}>
        <Pill label="← Quiz" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: { marginTop: 8 },
});
