import React from 'react';
import { router } from 'expo-router';
import { Icon } from '../components/Icon';
import { Card, ListRow, Screen, SectionTitle } from '../components/ui';
import { MODULE_GROUPS, MODULES } from '../content/modules';
import { useProgress } from '../state/progressContext';
import { C } from '../theme';

export function LearnScreen() {
  const { progress } = useProgress();
  return (
    <Screen title="Apprendre" subtitle="Un parcours à suivre dans l’ordre, ou à la carte. Les exemples sont donnés pour Siemens et Schneider.">
      {MODULE_GROUPS.map((group) => (
        <Card key={group}>
          <SectionTitle>{group}</SectionTitle>
          {MODULES.filter((m) => m.group === group).map((m) => {
            const done = progress.modules.includes(m.id);
            return (
              <ListRow
                key={m.id}
                icon={m.icon}
                title={m.title}
                detail={`${m.summary}\n${m.minutes} min${done ? ' · terminé' : ''}`}
                right={done ? <Icon name="check-circle" size={22} color={C.ok} /> : undefined}
                onPress={() => router.push(`/cours/${m.id}`)}
              />
            );
          })}
        </Card>
      ))}
    </Screen>
  );
}
