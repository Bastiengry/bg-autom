import React from 'react';
import { router } from 'expo-router';
import { MACHINE_ICONS } from '../components/Icon';
import { Card, ListRow, ProgressBar, Screen, SectionTitle } from '../components/ui';
import { LEVELS } from '../content/levels';
import { machineProgress } from '../state/progress';
import { useProgress } from '../state/progressContext';
import { MACHINES } from '../system/machines';
import { C } from '../theme';

export function WorkshopScreen() {
  const { progress } = useProgress();
  return (
    <Screen title="Atelier" subtitle="Choisis une machine, programme son automate, puis provoque des pannes.">
      {LEVELS.map((level) => (
        <Card key={level.title}>
          <SectionTitle>{level.title}</SectionTitle>
          {level.machines.map(({ id, skill }) => {
            const p = machineProgress(progress, id);
            return (
              <React.Fragment key={id}>
                <ListRow
                  icon={MACHINE_ICONS[id]}
                  title={MACHINES[id].name}
                  detail={`${skill}\n${p.done}/${p.total} missions`}
                  onPress={() => router.push(`/machine/${id}`)}
                />
                <ProgressBar ratio={p.done / p.total} color={p.done === p.total ? C.ok : C.accent} />
              </React.Fragment>
            );
          })}
        </Card>
      ))}
    </Screen>
  );
}
