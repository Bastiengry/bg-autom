import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { BrandPicker } from '../components/BrandPicker';
import { Card, Pill, Screen } from '../components/ui';
import { usePrograms } from '../state/programs';
import { useProgress } from '../state/progressContext';
import { exportLadder } from '../system/exportSt';
import { MACHINES } from '../system/machines';
import type { LadderProgram, MachineId } from '../types';
import { C } from '../theme';

export function ExportScreen({ machine }: { machine: MachineId }) {
  const { get } = usePrograms();
  const { progress } = useProgress();
  const [message, setMessage] = useState<{ code: string; text: string } | null>(null);
  const program = get('ladder', machine) as LadderProgram;

  if (program.rungs.length === 0) {
    return (
      <Screen back title="Exporter le Ladder" subtitle={`Aucun programme Ladder pour « ${MACHINES[machine].name} ».`}>
        <Pill label="Ouvrir l’éditeur Ladder" tone="accent" onPress={() => router.push(`/editor/ladder?machine=${machine}`)} />
      </Screen>
    );
  }

  const code = exportLadder(machine, program, progress.brand);
  const copy = () =>
    Clipboard.setStringAsync(code)
      .then(() => setMessage({ code, text: 'Code copié.' }))
      .catch(() => setMessage({ code, text: 'La copie a échoué : sélectionne le texte à la main.' }));

  return (
    <Screen
      back
      title="Exporter le Ladder"
      subtitle="Le code reproduit le comportement du simulateur. Relis-le et teste-le dans PLCSIM ou le simulateur Control Expert avant tout chargement."
    >
      <BrandPicker />
      <Pill label="Copier le code" tone="accent" onPress={copy} />
      {message?.code === code ? <Text style={styles.message}>{message.text}</Text> : null}
      <Card>
        <ScrollView horizontal>
          <Text style={styles.code} selectable>
            {code}
          </Text>
        </ScrollView>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  message: { color: C.text, fontSize: 13 },
  code: { color: C.text, fontFamily: 'monospace', fontSize: 12, lineHeight: 18 },
});
