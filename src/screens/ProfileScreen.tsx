import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { BrandPicker } from '../components/BrandPicker';
import { Card, ListRow, Pill, ProgressBar, Screen, SectionTitle } from '../components/ui';
import { MODULES } from '../content/modules';
import { QUIZZES } from '../content/quiz';
import { emptyProgress, summarize } from '../state/progress';
import { useProgress } from '../state/progressContext';
import { appInfo } from '../system/appInfo';
import { C } from '../theme';

export function ProfileScreen() {
  const { progress, update } = useProgress();
  const [confirm, setConfirm] = useState(false);
  const sum = summarize(progress, MODULES.map((m) => m.id), QUIZZES.map((q) => q.id));
  const rows = [
    { label: 'Cours terminés', ...sum.modules },
    { label: 'Quiz réussis', ...sum.quizzes },
    { label: 'Missions validées', ...sum.missions },
  ];
  return (
    <Screen title="Profil">
      <Card>
        <SectionTitle>Progression</SectionTitle>
        {rows.map((r) => (
          <View key={r.label} style={styles.stat}>
            <View style={styles.between}>
              <Text style={styles.text}>{r.label}</Text>
              <Text style={styles.text}>{`${r.done}/${r.total}`}</Text>
            </View>
            <ProgressBar ratio={r.done / r.total} />
          </View>
        ))}
      </Card>

      <Card>
        <SectionTitle>Automate de référence</SectionTitle>
        <Text style={styles.dim}>Utilisé pour les adresses, les échelles analogiques et l’export de code.</Text>
        <BrandPicker />
      </Card>

      <Card>
        <ListRow
          icon="cellphone-information"
          title="Version de l’application"
          detail={`Version ${appInfo().version}`}
          onPress={() => router.push('/version')}
        />
      </Card>

      <Card>
        <SectionTitle>Effacer la progression</SectionTitle>
        <Text style={styles.dim}>Cours, scores et missions repartent de zéro. Tes programmes sont conservés.</Text>
        {confirm ? (
          <View style={styles.row}>
            <Pill
              label="Effacer définitivement"
              tone="danger"
              onPress={() => {
                update((p) => ({ ...emptyProgress(), brand: p.brand }));
                setConfirm(false);
              }}
            />
            <Pill label="Annuler" onPress={() => setConfirm(false)} />
          </View>
        ) : (
          <Pill label="Effacer la progression" onPress={() => setConfirm(true)} />
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stat: { gap: 6 },
  between: { flexDirection: 'row', justifyContent: 'space-between' },
  text: { color: C.text, fontSize: 14 },
  dim: { color: C.dim, fontSize: 13, lineHeight: 18 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
