import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Card, Pill, Screen } from '../components/ui';
import { C } from '../theme';
import { COURSE_FICHES, type CourseFiche } from '../content/course';

function Fiche({ fiche, open, onToggle }: { fiche: CourseFiche; open: boolean; onToggle: () => void }) {
  return (
    <Card>
      <Pressable onPress={onToggle} style={({ pressed }) => [styles.ficheHead, pressed && styles.pressed]}>
        <Text style={styles.ficheTitle}>{`${fiche.icon} ${fiche.title}`}</Text>
        <Text style={styles.chevron}>{open ? '▾' : '▸'}</Text>
      </Pressable>
      <Text style={styles.summary}>{fiche.summary}</Text>
      {open ? (
        <View style={styles.blocks}>
          {fiche.blocks.map((block, bi) => {
            if (block.kind === 'p') {
              return (
                <Text key={bi} style={styles.p}>
                  {block.text}
                </Text>
              );
            }
            if (block.kind === 'list') {
              return (
                <View key={bi} style={styles.list}>
                  {block.items.map((item, ii) => (
                    <Text key={ii} style={styles.item}>{`• ${item}`}</Text>
                  ))}
                </View>
              );
            }
            if (block.kind === 'steps') {
              return (
                <View key={bi} style={styles.list}>
                  {block.items.map((item, ii) => (
                    <Text key={ii} style={styles.item}>{`${ii + 1}. ${item}`}</Text>
                  ))}
                </View>
              );
            }
            return (
              <View key={bi} style={styles.warn}>
                {block.items.map((item, ii) => (
                  <Text key={ii} style={styles.warnItem}>{`⚠️ ${item}`}</Text>
                ))}
              </View>
            );
          })}
        </View>
      ) : null}
    </Card>
  );
}

export function ReflexCourse() {
  const [openIds, setOpenIds] = useState<string[]>([COURSE_FICHES[0]?.id ?? '']);

  const toggle = (id: string) =>
    setOpenIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  return (
    <Screen
      title="📖 Les réflexes à adopter"
      subtitle="Le cours de référence avant les quiz réflexes : méthode de modification, précautions, sécurité."
    >
      {COURSE_FICHES.map((fiche) => (
        <Fiche key={fiche.id} fiche={fiche} open={openIds.includes(fiche.id)} onToggle={() => toggle(fiche.id)} />
      ))}
      <View style={styles.footer}>
        <Pill label="← Quiz" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  ficheHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ficheTitle: { color: C.text, fontSize: 16, fontWeight: '800', flex: 1, paddingRight: 8 },
  chevron: { color: C.accent, fontSize: 16, fontWeight: '800' },
  pressed: { opacity: 0.7 },
  summary: { color: C.dim, fontSize: 13, lineHeight: 19, marginTop: 2 },
  blocks: { marginTop: 10, gap: 10 },
  list: { gap: 6 },
  item: { color: C.text, fontSize: 13, lineHeight: 20 },
  p: { color: C.dim, fontSize: 13, lineHeight: 20 },
  warn: { backgroundColor: C.cardAlt, borderRadius: 10, padding: 10, gap: 6, borderLeftWidth: 3, borderLeftColor: C.warn },
  warnItem: { color: C.warn, fontSize: 13, lineHeight: 19 },
  footer: { marginTop: 8 },
});
