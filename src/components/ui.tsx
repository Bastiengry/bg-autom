import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../theme';
import { Icon, type IconName } from './Icon';

/** Retour, avec repli sur l'accueil si l'écran a été ouvert directement par un lien. */
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function BackButton() {
  return (
    <Pressable
      onPress={goBack}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="Retour"
      style={({ pressed }) => [styles.back, pressed && styles.pressed]}
    >
      <Icon name="chevron-left" size={26} color={C.text} />
    </Pressable>
  );
}

export function Screen({
  title,
  subtitle,
  back = false,
  children,
}: {
  title: string;
  subtitle?: string;
  /** Écran empilé au-dessus des onglets : affiche le bouton retour. */
  back?: boolean;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.scroll}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        {back ? <BackButton /> : null}
        <Text style={styles.title} accessibilityRole="header" numberOfLines={2}>
          {title}
        </Text>
      </View>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 32 + (back ? insets.bottom : 0) }]}
        keyboardShouldPersistTaps="handled"
      >
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        {children}
      </ScrollView>
    </View>
  );
}

export function ProgressBar({ ratio, color = C.accent }: { ratio: number; color?: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, ratio)) * 100);
  return (
    <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: pct }}>
      <View style={[styles.trackFill, { width: `${pct}%`, backgroundColor: color }]} />
    </View>
  );
}

/** Ligne cliquable : pastille d'icône, titre, détail, puis contenu à droite. */
export function ListRow({
  icon,
  title,
  detail,
  right,
  onPress,
  tint = C.accent,
}: {
  icon: IconName;
  title: string;
  detail?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  tint?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [styles.listRow, pressed && styles.pressed]}
    >
      <View style={styles.listIcon}>
        <Icon name={icon} size={22} color={tint} />
      </View>
      <View style={styles.listBody}>
        <Text style={styles.listTitle}>{title}</Text>
        {detail ? <Text style={styles.listDetail}>{detail}</Text> : null}
      </View>
      {right ?? (onPress ? <Icon name="chevron-right" size={22} color={C.dim} /> : null)}
    </Pressable>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

export function Pill({
  label,
  onPress,
  tone = 'neutral',
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  tone?: 'neutral' | 'accent' | 'ok' | 'danger';
  disabled?: boolean;
  style?: object;
}) {
  const bg =
    tone === 'accent' ? C.accent : tone === 'ok' ? C.ok : tone === 'danger' ? C.danger : C.cardAlt;
  const fg = tone === 'neutral' ? C.text : '#0B1220';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor: bg },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text style={[styles.pillText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        selected && { backgroundColor: C.accent, borderColor: C.accent },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.chipText, selected && { color: '#0B1220', fontWeight: '700' }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export interface PickerItem {
  id: string;
  label: string;
  detail?: string;
}

export function ItemPicker({
  visible,
  title,
  items,
  onSelect,
  onClose,
}: {
  visible: boolean;
  title: string;
  items: PickerItem[];
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={styles.modalSheet}>
          <Text style={styles.modalTitle}>{title}</Text>
          <ScrollView>
            {items.map((v) => (
              <Pressable
                key={v.id}
                onPress={() => {
                  onSelect(v.id);
                  onClose();
                }}
                style={({ pressed }) => [styles.modalRow, pressed && { backgroundColor: C.cardAlt }]}
              >
                <Text style={styles.modalVarLabel}>{v.label}</Text>
                {v.detail ? <Text style={styles.modalVarDetail}>{v.detail}</Text> : null}
              </Pressable>
            ))}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, gap: 12, width: '100%', maxWidth: 760, alignSelf: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: C.card,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  back: { marginLeft: -6, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, color: C.text, fontSize: 20, fontWeight: '700' },
  subtitle: { color: C.dim, fontSize: 14, lineHeight: 20 },
  track: { height: 6, borderRadius: 3, backgroundColor: C.cardAlt, overflow: 'hidden' },
  trackFill: { height: '100%', borderRadius: 3 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  listIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.cardAlt,
  },
  listBody: { flex: 1, gap: 2 },
  listTitle: { color: C.text, fontSize: 15, fontWeight: '700' },
  listDetail: { color: C.dim, fontSize: 13, lineHeight: 18 },
  card: {
    backgroundColor: C.card,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  sectionTitle: { color: C.text, fontSize: 16, fontWeight: '700', marginTop: 4 },
  pill: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  pillText: { fontSize: 15, fontWeight: '700' },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
  chip: {
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: C.cardAlt,
  },
  chipText: { color: C.text, fontSize: 13, fontWeight: '600' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: C.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    padding: 16,
    gap: 6,
  },
  modalTitle: { color: C.text, fontSize: 17, fontWeight: '800', marginBottom: 8 },
  modalRow: { paddingVertical: 10, paddingHorizontal: 8, borderRadius: 10, gap: 2 },
  modalVarLabel: { color: C.accent, fontSize: 15, fontWeight: '700', fontFamily: 'monospace' },
  modalVarDetail: { color: C.dim, fontSize: 13 },
});
