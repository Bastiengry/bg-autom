import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { BrandPicker } from '../components/BrandPicker';
import { Icon } from '../components/Icon';
import { Card, ListRow, Pill, Screen, SectionTitle } from '../components/ui';
import { missionKeys } from '../state/progress';
import { useProgress } from '../state/progressContext';
import { addressTable } from '../system/addressing';
import { INCIDENTS } from '../system/incidents';
import { MACHINES, initSystem, objectives } from '../system/machines';
import { MODE_LABELS, type MachineId, type ProgramMode } from '../types';
import { C } from '../theme';

const LANGUAGES: { mode: ProgramMode; desc: string }[] = [
  { mode: 'grafcet', desc: 'Étapes et transitions : idéal pour dérouler un cycle.' },
  { mode: 'ladder', desc: 'Contacts, bobines, temporisations et compteurs.' },
  { mode: 'blocks', desc: 'Règles SI / ALORS sans mémoire, pour débuter.' },
];

export function MachineScreen({ machine }: { machine: MachineId }) {
  const { progress, update } = useProgress();
  const def = MACHINES[machine];
  const labels = [
    ...objectives(machine, initSystem(machine)).map((o) => o.label),
    ...INCIDENTS[machine].map((i) => `Incident : ${i.label}`),
  ];

  useEffect(() => {
    update((p) => (p.lastMachine === machine ? p : { ...p, lastMachine: machine }));
  }, [machine, update]);

  return (
    <Screen back title={def.name}>
      <Card>
        <Text style={styles.p}>{def.intro}</Text>
      </Card>

      {LANGUAGES.map((l) => (
        <Card key={l.mode}>
          <SectionTitle>{MODE_LABELS[l.mode]}</SectionTitle>
          <Text style={styles.dim}>{l.desc}</Text>
          <View style={styles.row}>
            <Pill label="Programmer" tone="accent" onPress={() => router.push(`/editor/${l.mode}?machine=${machine}`)} />
            <Pill label="Simuler" onPress={() => router.push(`/simulation/${l.mode}?machine=${machine}`)} />
          </View>
        </Card>
      ))}

      <Card>
        <SectionTitle>Missions</SectionTitle>
        {missionKeys(machine).map((key, i) => {
          const done = progress.missions.includes(key);
          return (
            <View key={key} style={styles.mission}>
              <Icon name={done ? 'check-circle' : 'circle-outline'} size={18} color={done ? C.ok : C.dim} />
              <Text style={[styles.p, styles.flex]}>{labels[i]}</Text>
            </View>
          );
        })}
      </Card>

      <Card>
        <SectionTitle>Table des variables</SectionTitle>
        <BrandPicker />
        <Text style={styles.dim}>Adresses indicatives, à adapter à ta configuration matérielle.</Text>
        {addressTable(machine, progress.brand).map((v) => (
          <View key={v.id} style={styles.io}>
            <Text style={styles.addr}>{v.address}</Text>
            <View style={styles.flex}>
              <Text style={styles.ioLabel}>{v.label}</Text>
              <Text style={styles.dim}>{v.detail}</Text>
            </View>
          </View>
        ))}
        <ListRow
          icon="file-code-outline"
          title="Exporter le Ladder"
          detail="SCL pour TIA Portal ou ST pour Control Expert"
          onPress={() => router.push(`/export/${machine}`)}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  p: { color: C.text, fontSize: 14, lineHeight: 21 },
  dim: { color: C.dim, fontSize: 13, lineHeight: 18 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  flex: { flex: 1 },
  mission: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  io: { flexDirection: 'row', gap: 12, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 8 },
  addr: { width: 76, color: C.accent, fontSize: 13, fontFamily: 'monospace', fontWeight: '700' },
  ioLabel: { color: C.text, fontSize: 13, fontWeight: '700' },
});
