import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Icon, MACHINE_ICONS } from '../components/Icon';
import { Card, ListRow, Pill, ProgressBar, Screen, SectionTitle } from '../components/ui';
import { LABS } from '../content/labs';
import { MODULES } from '../content/modules';
import { QUIZZES } from '../content/quiz';
import { machineProgress, summarize } from '../state/progress';
import { useProgress } from '../state/progressContext';
import { MACHINES } from '../system/machines';
import { MACHINE_IDS } from '../types';
import { C } from '../theme';

const MODULE_IDS = MODULES.map((m) => m.id);
const QUIZ_IDS = QUIZZES.map((q) => q.id);

export function HomeScreen() {
  const { progress } = useProgress();
  const sum = summarize(progress, MODULE_IDS, QUIZ_IDS);
  const nextModule = MODULES.find((m) => !progress.modules.includes(m.id));
  const unfinished = (id: (typeof MACHINE_IDS)[number]) => {
    const p = machineProgress(progress, id);
    return p.done < p.total;
  };
  const machine =
    progress.lastMachine && unfinished(progress.lastMachine)
      ? progress.lastMachine
      : (MACHINE_IDS.find(unfinished) ?? MACHINE_IDS[0]);
  const mp = machineProgress(progress, machine);

  return (
    <Screen title="BG Autom">
      <Card>
        <View style={styles.between}>
          <SectionTitle>Ta progression</SectionTitle>
          <Text style={styles.percent}>{sum.percent} %</Text>
        </View>
        <ProgressBar ratio={sum.percent / 100} />
        <Text style={styles.dim}>
          {`${sum.modules.done}/${sum.modules.total} cours · ${sum.quizzes.done}/${sum.quizzes.total} quiz réussis · ${sum.missions.done}/${sum.missions.total} missions`}
        </Text>
      </Card>

      <Card>
        <SectionTitle>Continuer</SectionTitle>
        {nextModule ? (
          <ListRow
            icon={nextModule.icon}
            title={nextModule.title}
            detail={`Cours · ${nextModule.minutes} min`}
            onPress={() => router.push(`/cours/${nextModule.id}`)}
          />
        ) : null}
        <ListRow
          icon={MACHINE_ICONS[machine]}
          title={MACHINES[machine].name}
          detail={`Atelier · ${mp.done}/${mp.total} missions`}
          onPress={() => router.push(`/machine/${machine}`)}
        />
      </Card>

      <SectionTitle>Labos interactifs</SectionTitle>
      <View style={styles.grid}>
        {LABS.map((lab) => (
          <Card key={lab.id} style={styles.tile}>
            <Icon name={lab.icon} size={26} color={C.accent} />
            <Text style={styles.tileTitle}>{lab.title}</Text>
            <Text style={[styles.dim, styles.grow]}>{lab.desc}</Text>
            <Pill label="Ouvrir" onPress={() => router.push(`/labo/${lab.id}`)} />
          </Card>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  percent: { color: C.text, fontSize: 20, fontWeight: '700' },
  dim: { color: C.dim, fontSize: 13, lineHeight: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { flexGrow: 1, flexBasis: '45%', minWidth: 150 },
  tileTitle: { color: C.text, fontSize: 15, fontWeight: '700' },
  grow: { flexGrow: 1 },
});
