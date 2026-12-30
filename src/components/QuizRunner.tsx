import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, Pill, SectionTitle } from './ui';
import { C } from '../theme';
import { prepareRun, type QuizDef } from '../content/quiz';
import { SymbolArt } from './SymbolArt';
import { withQuiz } from '../state/progress';
import { useProgress } from '../state/progressContext';

const OK_MESSAGE = ['Parfait !', 'Exact !', 'Bien vu !', 'C’est ça !'];
const KO_MESSAGE = ['Raté…', 'Presque…', 'Ce n’est pas ça…'];

function verdictMessage(correct: boolean): string {
  const pool = correct ? OK_MESSAGE : KO_MESSAGE;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function QuizRunner({ quiz }: { quiz: QuizDef }) {
  const [questions, setQuestions] = useState(() => prepareRun(quiz.questions));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const { update } = useProgress();

  const q = questions[index];
  const total = questions.length;

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.correct) setScore((s) => s + 1);
  };

  const next = () => {
    if (index + 1 >= total) {
      setDone(true);
      update((p) => withQuiz(p, quiz.id, score, total));
      return;
    }
    setIndex((i) => i + 1);
    setPicked(null);
  };

  const restart = () => {
    setQuestions(prepareRun(quiz.questions));
    setIndex(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  if (done) {
    const ratio = total > 0 ? score / total : 0;
    const comment =
      ratio === 1
        ? 'Sans faute : les réflexes sont là.'
        : ratio >= 0.7
          ? 'Bien. Relis l’explication des questions ratées.'
          : 'Fais un tour par les fiches du cours, puis retente : c’est en répétant que ça rentre.';
    return (
      <Card style={styles.result}>
        <SectionTitle>Score : {score} / {total}</SectionTitle>
        <Text style={styles.comment}>{comment}</Text>
        <View style={styles.row}>
          <Pill label="↻ Recommencer" tone="accent" onPress={restart} />
        </View>
      </Card>
    );
  }

  return (
    <View>
      <View style={styles.headRow}>
        <Text style={styles.progress}>
          Question {index + 1} / {total}
        </Text>
        <Text style={styles.score}>Score : {score}</Text>
      </View>

      <Card>
        <Text style={styles.prompt}>{q.prompt}</Text>
        {q.art ? (
          <View style={styles.artBox}>
            <SymbolArt id={q.art} />
          </View>
        ) : null}
      </Card>

      <View style={styles.options}>
        {q.options.map((opt, i) => {
          const isCorrect = i === q.correct;
          const isPicked = i === picked;
          const answered = picked !== null;
          const tone = !answered ? C.cardAlt : isCorrect ? C.ok : isPicked ? C.danger : C.cardAlt;
          return (
            <Pressable
              key={opt}
              onPress={() => !answered && pick(i)}
              disabled={answered}
              style={({ pressed }) => [
                styles.option,
                pressed && !answered && styles.pressed,
                answered && { borderColor: tone },
                answered && !isCorrect && !isPicked && styles.optionDim,
              ]}
            >
              <Text style={styles.optionText}>{opt}</Text>
            </Pressable>
          );
        })}
      </View>

      {picked !== null ? (
        <Card>
          <Text
            style={[
              styles.verdict,
              { color: picked === q.correct ? C.ok : C.danger },
            ]}
          >
            {verdictMessage(picked === q.correct)}
          </Text>
          <Text style={styles.explain}>{q.explain}</Text>
          <View style={styles.row}>
            <Pill
              label={index + 1 >= total ? 'Voir le résultat' : 'Question suivante →'}
              tone="accent"
              onPress={next}
            />
          </View>
        </Card>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  headRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  progress: { color: C.dim, fontSize: 13, fontWeight: '700' },
  score: { color: C.accent, fontSize: 13, fontWeight: '700' },
  prompt: { color: C.text, fontSize: 15, lineHeight: 21, fontWeight: '600' },
  artBox: { marginTop: 4, borderRadius: 10, overflow: 'hidden', backgroundColor: C.bg },
  options: { gap: 8, marginTop: 2 },
  option: {
    backgroundColor: C.card,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  pressed: { opacity: 0.7 },
  optionDim: { opacity: 0.45 },
  optionText: { color: C.text, fontSize: 14, lineHeight: 20 },
  verdict: { fontSize: 15, fontWeight: '800' },
  explain: { color: C.dim, fontSize: 13, lineHeight: 19, marginTop: 4 },
  comment: { color: C.dim, fontSize: 14, lineHeight: 20 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  result: { gap: 8 },
});
