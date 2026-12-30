import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { NotFound } from '../../components/NotFound';
import { labById } from '../../content/labs';
import { LabScreen } from '../../screens/LabScreen';

export default function LabRoute() {
  const { labId } = useLocalSearchParams<{ labId: string }>();
  const lab = labById(labId);
  return lab ? <LabScreen lab={lab} /> : <NotFound what="Ce labo" />;
}
