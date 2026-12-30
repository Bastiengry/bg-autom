// Chaque route de l'application s'affiche sans erreur (cours et labos).
import { act } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { LABS } from '../src/content/labs';
import { MODULES } from '../src/content/modules';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.setTimeout(30_000);

const routes: [string, string][] = [
  ...MODULES.map((m): [string, string] => [`/cours/${m.id}`, m.title]),
  ...LABS.map((l): [string, string] => [`/labo/${l.id}`, l.title]),
  ['/cours/nimporte-quoi', 'Introuvable'],
];

it.each(routes)('%s', async (url, title) => {
  await renderRouter('./src/app', { initialUrl: url });
  await act(async () => undefined);
  expect(screen.getAllByText(title).length).toBeGreaterThan(0);
});
