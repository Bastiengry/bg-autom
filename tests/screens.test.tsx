// Tests d'interface : les vraies routes de l'application, rendues par Expo Router.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent } from '@testing-library/react-native';
import { renderRouter, screen, testRouter } from 'expo-router/testing-library';
import pkg from '../package.json';
import { QUIZZES } from '../src/content/quiz';
import { exampleLadder } from '../src/programs/examples';
import { PROGRESS_KEY, parseProgress } from '../src/state/progress';
import { STORAGE_KEY, blankMap, serialize } from '../src/state/storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// jest-expo ne charge pas app.json dans expo-constants.
jest.mock('expo-constants', () => {
  const actual = jest.requireActual('expo-constants');
  const { expo } = jest.requireActual('../app.json');
  return { ...actual, __esModule: true, default: { ...actual.default, expoConfig: expo } };
});

const open = async (initialUrl: string) => {
  await renderRouter('./src/app', { initialUrl });
  await act(async () => undefined);
};

const saved = async () => parseProgress(await AsyncStorage.getItem(PROGRESS_KEY));

jest.setTimeout(30_000);

beforeEach(() => AsyncStorage.clear());

describe('onglets', () => {
  it('les cinq onglets sont présents et naviguent', async () => {
    await open('/');
    for (const [label, path] of [
      ['Apprendre', '/apprendre'],
      ['Atelier', '/atelier'],
      ['Quiz', '/quiz'],
      ['Profil', '/profil'],
      ['Accueil', '/'],
    ]) {
      await fireEvent.press(screen.getByLabelText(`${label}, onglet`));
      expect(screen).toHavePathname(path);
    }
  });
});

describe('version', () => {
  it('affiche la version de l’application et les nouveautés, depuis le profil', async () => {
    await open('/profil');
    await fireEvent.press(screen.getByText('Version de l’application'));
    expect(screen).toHavePathname('/version');
    expect(screen.getAllByText(`Version ${pkg.version}`).length).toBeGreaterThan(0);
    expect(screen.getByText('Nouveautés')).toBeTruthy();
  });
});

describe('progression enregistrée', () => {
  it('terminer un cours', async () => {
    await open('/cours/bases');
    await fireEvent.press(screen.getByText('Marquer comme terminé'));
    expect((await saved()).modules).toEqual(['bases']);
  });

  it('finir un quiz enregistre le score', async () => {
    const quiz = QUIZZES.find((q) => q.id === 'regulation')!;
    await open('/quiz/regulation');
    for (let i = 0; i < quiz.questions.length; i++) {
      const q = quiz.questions.find((x) => screen.queryByText(x.prompt))!;
      await fireEvent.press(screen.getByText(q.options[q.correct]));
      await fireEvent.press(screen.getByText(/Question suivante|Voir le résultat/));
    }
    expect((await saved()).quizzes.regulation).toEqual({ score: quiz.questions.length, total: quiz.questions.length });
  });

  it('la simulation valide les missions du portail', async () => {
    const map = blankMap();
    map.ladder.portail = exampleLadder('portail');
    await AsyncStorage.setItem(STORAGE_KEY, serialize(map));
    // renderRouter active déjà les faux timers. Ne pas rétablir les vrais ici : le démontage de
    // l'écran se ferait avec d'autres timers que son rendu, et bloque le test suivant sous Node 22.
    await open('/simulation/ladder?machine=portail');
    await fireEvent.press(screen.getAllByText('MARCHE')[0]);
    await act(async () => jest.advanceTimersByTime(15_000));
    expect((await saved()).missions).toEqual(expect.arrayContaining(['portail:0', 'portail:1']));
  });

  it('effacer demande une confirmation', async () => {
    await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify({ modules: ['bases'], brand: 'schneider' }));
    await open('/profil');
    await fireEvent.press(screen.getByRole('button', { name: 'Effacer la progression' }));
    expect((await saved()).modules).toEqual(['bases']);
    await fireEvent.press(screen.getByText('Effacer définitivement'));
    expect(await saved()).toMatchObject({ modules: [], brand: 'schneider' });
  });
});

describe('marque et export', () => {
  it('changer de marque change les adresses et le code', async () => {
    const map = blankMap();
    map.ladder.cuve = exampleLadder('cuve');
    await AsyncStorage.setItem(STORAGE_KEY, serialize(map));
    await open('/machine/cuve');
    expect(screen.getByText('%I0.0')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Schneider' }));
    expect(screen.getByText('%I0.1.0')).toBeTruthy();
    await testRouter.push('/export/cuve');
    expect(screen.getByText(/Control Expert : créer un DFB/)).toBeTruthy();
  });
});

describe('labos', () => {
  it('alarmes : apparition puis acquittement', async () => {
    await open('/labo/alarmes');
    for (let i = 0; i < 5; i++) await fireEvent.press(screen.getAllByText('+')[0]);
    expect(screen.getByText(/^Active, non acquittée/)).toBeTruthy();
    await fireEvent.press(screen.getByText('Acquitter'));
    expect(screen.getByText(/^Active, acquittée/)).toBeTruthy();
  });

  it('numération : saisir un nombre négatif', async () => {
    await open('/labo/numeration');
    const input = screen.getByLabelText('Valeur décimale');
    await fireEvent.changeText(input, '-');
    await fireEvent.changeText(input, '-2');
    expect(screen.getByText('16#FFFE')).toBeTruthy();
  });
});
