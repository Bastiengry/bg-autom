import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { NotFound } from '../../components/NotFound';
import { moduleById } from '../../content/modules';
import { ModuleScreen } from '../../screens/ModuleScreen';

export default function ModuleRoute() {
  const { moduleId } = useLocalSearchParams<{ moduleId: string }>();
  const mod = moduleById(moduleId);
  return mod ? <ModuleScreen mod={mod} /> : <NotFound what="Ce cours" />;
}
