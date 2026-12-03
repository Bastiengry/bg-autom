import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Card, Pill, Screen, SectionTitle } from '../components/ui';
import { C } from '../theme';
import { QUIZZES } from '../content/quiz';

export function QuizHome() {
  return (
    <Screen
      title="Quiz & Réflexes"
      subtitle="Teste tes connaissances : reconnaissance des composants, réflexes de maintenance, vocabulaire et sécurité des procédés."
    >
      <Card style={styles.courseCard}>
        <SectionTitle>📖 Cours : les réflexes à adopter</SectionTitle>
        <Text style={styles.p}>
          Les fiches de référence : cycle de l’automate, mise à jour d’un programme, arrêt
          d’urgence, consignation, forçages… et la liste de ce qu’on ne fait jamais.
        </Text>
        <View style={styles.row}>
          <Pill label="Ouvrir le cours" tone="accent" onPress={() => router.push('/quiz/cours')} />
        </View>
      </Card>

      {QUIZZES.map((quiz) => (
        <Card key={quiz.id} style={styles.quizCard}>
          <Text style={styles.quizTitle}>{`${quiz.icon} ${quiz.title}`}</Text>
          <Text style={styles.p}>{quiz.desc}</Text>
          <Text style={styles.count}>{`${quiz.questions.length} questions`}</Text>
          <View style={styles.row}>
            <Pill
              label="Démarrer"
              tone="accent"
              onPress={() => router.push(`/quiz/${quiz.id}`)}
            />
          </View>
        </Card>
      ))}

      <Card>
        <Text style={styles.p}>
          Les questions et les propositions sont mélangées à chaque partie : le score du premier
          essai est celui qui compte.
        </Text>
      </Card>

      <View style={styles.footer}>
        <Pill label="← Accueil" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  courseCard: { gap: 8 },
  quizCard: { gap: 8 },
  quizTitle: { color: C.text, fontSize: 17, fontWeight: '800' },
  count: { color: C.accent, fontSize: 12, fontWeight: '700' },
  p: { color: C.dim, fontSize: 13, lineHeight: 19, marginTop: 4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 6 },
  footer: { marginTop: 8 },
});
