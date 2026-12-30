// Chaque route de l'application s'affiche sans erreur (quiz, machines, éditeurs, simulations).
import { act } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { QUIZZES } from '../src/content/quiz';
import { MACHINES } from '../src/system/machines';
import { MACHINE_IDS } from '../src/types';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.setTimeout(30_000);

const routes: [string, string][] = [
  ...QUIZZES.map((q): [string, string] => [`/quiz/${q.id}`, q.title]),
  ...MACHINE_IDS.map((m): [string, string] => [`/machine/${m}`, MACHINES[m].name]),
  ...MACHINE_IDS.map((m): [string, string] => [`/simulation/ladder?machine=${m}`, `${MACHINES[m].name} · Ladder (LD)`]),
  ['/editor/grafcet?machine=four', 'Charger un exemple'],
  ['/editor/ladder?machine=portail', 'Charger un exemple'],
  ['/editor/blocks?machine=melangeur', 'Exemple'],
  ['/export/cuve', 'Exporter le Ladder'],
  ['/machine/nimporte-quoi', 'Introuvable'],
];

it.each(routes)('%s', async (url, title) => {
  await renderRouter('./src/app', { initialUrl: url });
  await act(async () => undefined);
  expect(screen.getAllByText(title).length).toBeGreaterThan(0);
});
