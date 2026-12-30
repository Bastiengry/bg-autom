import React from 'react';
import { Pill, Screen, goBack } from './ui';

export function NotFound({ what }: { what: string }) {
  return (
    <Screen back title="Introuvable" subtitle={`${what} n’existe pas ou plus.`}>
      <Pill label="Revenir en arrière" tone="accent" onPress={goBack} />
    </Screen>
  );
}
