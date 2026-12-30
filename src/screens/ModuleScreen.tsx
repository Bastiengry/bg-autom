import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { CourseBlocks } from '../components/CourseBlocks';
import { Icon, MACHINE_ICONS } from '../components/Icon';
import { Card, ListRow, Pill, Screen, SectionTitle } from '../components/ui';
import type { CourseFiche } from '../content/course';
import { labById } from '../content/labs';
import type { CourseModule } from '../content/modules';
import { quizById } from '../content/quiz';
import { toggleModule } from '../state/progress';
import { useProgress } from '../state/progressContext';
import { MACHINES } from '../system/machines';
import { C } from '../theme';

function Fiche({ fiche, initiallyOpen }: { fiche: CourseFiche; initiallyOpen: boolean }) {
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <Card>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={styles.head}
      >
        <View style={styles.headText}>
          <Text style={styles.title}>{fiche.title}</Text>
          <Text style={styles.summary}>{fiche.summary}</Text>
        </View>
        <Icon name={open ? 'chevron-down' : 'chevron-right'} size={24} color={C.dim} />
      </Pressable>
      {open ? <CourseBlocks blocks={fiche.blocks} /> : null}
    </Card>
  );
}

export function ModuleScreen({ mod }: { mod: CourseModule }) {
  const { progress, update } = useProgress();
  const done = progress.modules.includes(mod.id);
  const lab = labById(mod.lab);
  const quiz = quizById(mod.quiz);
  return (
    <Screen back title={mod.title} subtitle={mod.summary}>
      {mod.fiches.map((f, i) => (
        <Fiche key={f.id} fiche={f} initiallyOpen={i === 0} />
      ))}
      {lab || quiz || mod.machine ? (
        <Card>
          <SectionTitle>Mettre en pratique</SectionTitle>
          {lab ? (
            <ListRow icon={lab.icon} title={lab.title} detail="Labo interactif" onPress={() => router.push(`/labo/${lab.id}`)} />
          ) : null}
          {mod.machine ? (
            <ListRow
              icon={MACHINE_ICONS[mod.machine]}
              title={MACHINES[mod.machine].name}
              detail="Machine de l’atelier"
              onPress={() => router.push(`/machine/${mod.machine}`)}
            />
          ) : null}
          {quiz ? (
            <ListRow
              icon="clipboard-check-outline"
              title={quiz.title}
              detail={`Quiz · ${quiz.questions.length} questions`}
              onPress={() => router.push(`/quiz/${quiz.id}`)}
            />
          ) : null}
        </Card>
      ) : null}
      <Pill
        label={done ? 'Marquer comme non terminé' : 'Marquer comme terminé'}
        tone={done ? 'neutral' : 'accent'}
        onPress={() => update((p) => toggleModule(p, mod.id))}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  headText: { flex: 1, gap: 2 },
  title: { color: C.text, fontSize: 16, fontWeight: '700' },
  summary: { color: C.dim, fontSize: 13, lineHeight: 18 },
});
