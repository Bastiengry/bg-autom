import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { NotFound } from '../../components/NotFound';
import { MachineScreen } from '../../screens/MachineScreen';
import { MACHINE_IDS, type MachineId } from '../../types';

export default function MachineRoute() {
  const { machine } = useLocalSearchParams<{ machine: string }>();
  return MACHINE_IDS.includes(machine as MachineId) ? (
    <MachineScreen machine={machine as MachineId} />
  ) : (
    <NotFound what="Cette machine" />
  );
}
