import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { CourseBlock } from '../content/course';
import { C } from '../theme';

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  const cells = (row: string[], header: boolean) =>
    row.map((cell, i) => (
      <Text key={i} style={[styles.cell, i === 0 && styles.cellFirst, header && styles.cellHead]}>
        {cell}
      </Text>
    ));
  return (
    <ScrollView horizontal contentContainerStyle={styles.tableOuter}>
      <View style={styles.table}>
        <View style={[styles.tr, styles.trHead]}>{cells(head, true)}</View>
        {rows.map((r, i) => (
          <View key={i} style={styles.tr}>
            {cells(r, false)}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function Block({ block }: { block: CourseBlock }) {
  switch (block.kind) {
    case 'p':
      return <Text style={styles.p}>{block.text}</Text>;
    case 'code':
      return (
        <ScrollView horizontal style={styles.code}>
          <Text style={styles.codeText} selectable>
            {block.text}
          </Text>
        </ScrollView>
      );
    case 'table':
      return <Table head={block.head} rows={block.rows} />;
    case 'warn':
      return (
        <View style={styles.warn}>
          {block.items.map((t, i) => (
            <Text key={i} style={styles.item}>
              {t}
            </Text>
          ))}
        </View>
      );
    default:
      return (
        <View style={styles.list}>
          {block.items.map((t, i) => (
            <View key={i} style={styles.li}>
              <Text style={styles.bullet}>{block.kind === 'steps' ? `${i + 1}.` : '•'}</Text>
              <Text style={[styles.item, styles.liText]}>{t}</Text>
            </View>
          ))}
        </View>
      );
  }
}

export function CourseBlocks({ blocks }: { blocks: CourseBlock[] }) {
  return (
    <View style={styles.blocks}>
      {blocks.map((b, i) => (
        <Block key={i} block={b} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  blocks: { gap: 12 },
  p: { color: C.text, fontSize: 14, lineHeight: 21 },
  list: { gap: 6 },
  li: { flexDirection: 'row', gap: 8 },
  bullet: { color: C.accent, fontSize: 14, lineHeight: 21, fontWeight: '700', minWidth: 14 },
  liText: { flex: 1 },
  item: { color: C.text, fontSize: 14, lineHeight: 21 },
  warn: { backgroundColor: 'rgba(251,191,36,0.10)', borderRadius: 10, padding: 12, gap: 6 },
  code: { backgroundColor: C.bg, borderRadius: 10, padding: 12 },
  codeText: { color: C.text, fontFamily: 'monospace', fontSize: 12, lineHeight: 18, paddingRight: 24 },
  tableOuter: { flexGrow: 1 },
  table: { flexGrow: 1, borderWidth: 1, borderColor: C.border, borderRadius: 10, overflow: 'hidden' },
  tr: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.border },
  trHead: { borderTopWidth: 0, backgroundColor: C.cardAlt },
  cell: { flex: 1, minWidth: 116, padding: 8, color: C.text, fontSize: 13, lineHeight: 18 },
  cellFirst: { fontWeight: '700' },
  cellHead: { color: C.dim, fontWeight: '700' },
});
