import React from 'react';
import { View } from 'react-native';
import { BRAND_LABELS, type Brand } from '../labs/logic';
import { useProgress } from '../state/progressContext';
import { Chip } from './ui';

/** Choix de la marque d'automate, partagé par toute l'application. */
export function BrandPicker() {
  const { progress, update } = useProgress();
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {(Object.keys(BRAND_LABELS) as Brand[]).map((b) => (
        <Chip
          key={b}
          label={BRAND_LABELS[b]}
          selected={progress.brand === b}
          onPress={() => update((p) => ({ ...p, brand: b }))}
        />
      ))}
    </View>
  );
}
