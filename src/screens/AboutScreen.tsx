import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Card, Pill, Screen, SectionTitle } from '../components/ui';
import { CHANGELOG } from '../content/changelog';
import { appInfo } from '../system/appInfo';
import { C } from '../theme';

export function AboutScreen() {
  const [message, setMessage] = useState('');
  const info = appInfo();
  const rows: [string, string][] = [
    ['Version', info.version],
    ['Build', info.build ?? 'non disponible'],
    ['Plateforme', info.platform],
    ['Expo SDK', info.sdk],
    ['React Native', info.reactNative],
  ];
  const copy = () =>
    Clipboard.setStringAsync(['BG Autom', ...rows.map(([k, v]) => `${k} : ${v}`)].join('\n'))
      .then(() => setMessage('Informations copiées.'))
      .catch(() => setMessage('La copie a échoué.'));

  return (
    <Screen back title="Version de l’application">
      <View style={styles.hero}>
        <Image source={require('../../assets/icon.png')} style={styles.logo} accessibilityLabel="Logo BG Autom" />
        <Text style={styles.name}>BG Autom</Text>
        <Text style={styles.dim}>{`Version ${info.version}`}</Text>
      </View>

      <Card>
        {rows.map(([k, v]) => (
          <View key={k} style={styles.row}>
            <Text style={styles.dim}>{k}</Text>
            <Text style={styles.value} selectable>
              {v}
            </Text>
          </View>
        ))}
        <Pill label="Copier ces informations" onPress={copy} />
        {message ? <Text style={styles.dim}>{message}</Text> : null}
      </Card>

      <Card>
        <SectionTitle>Nouveautés</SectionTitle>
        {CHANGELOG.map((r) => (
          <View key={r.version} style={styles.release}>
            <Text style={styles.value}>{r.date ? `${r.version} · ${r.date}` : r.version}</Text>
            {r.notes.map((n) => (
              <Text key={n} style={styles.note}>{`• ${n}`}</Text>
            ))}
          </View>
        ))}
      </Card>

      <Card>
        <SectionTitle>Mentions</SectionTitle>
        <Text style={styles.dim}>
          Application pédagogique : le code exporté et les exercices de sécurité ne remplacent ni une étude ni une
          validation sur site.
        </Text>
        <Text style={styles.dim}>
          Siemens, TIA Portal, Schneider Electric, Modicon, EcoStruxure, Panorama, ICONICS et CIMPLICITY sont des marques de
          leurs propriétaires. BG Autom n’est affiliée à aucun d’eux.
        </Text>
        <Text style={styles.dim}>Icônes : Material Design Icons (Pictogrammers), licence Apache 2.0.</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 4, paddingVertical: 12 },
  logo: { width: 80, height: 80, borderRadius: 18, marginBottom: 8 },
  name: { color: C.text, fontSize: 20, fontWeight: '700' },
  dim: { color: C.dim, fontSize: 13, lineHeight: 19 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  value: { color: C.text, fontSize: 14, fontWeight: '700' },
  release: { gap: 4 },
  note: { color: C.text, fontSize: 13, lineHeight: 19 },
});
