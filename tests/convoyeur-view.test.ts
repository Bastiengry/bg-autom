import {
  initSystem,
  stepSystem,
  TRI_END,
  TRI_START,
  type ConvoyeurPart,
  type ConvoyeurState,
} from '../src/system/machines';
import { isInTriZone, PARCEL_COLORS, struckPart } from '../src/system/convoyeur';

const part = (pos: number, type: ConvoyeurPart['type']): ConvoyeurPart => ({ pos, type });

describe('couleurs des colis (cohérence avec la légende ⬜ / 🟧)', () => {
  it('le colis normal est blanc, le fragile est orange', () => {
    expect(PARCEL_COLORS.normal).toBe('#F1F5F9');
    expect(PARCEL_COLORS.fragile).toBe('#F59E0B');
  });

  it('les deux couleurs sont distinctes', () => {
    expect(PARCEL_COLORS.normal).not.toBe(PARCEL_COLORS.fragile);
  });
});

describe('zone de tri', () => {
  it('est incluse aux bornes TRI_START et TRI_END', () => {
    expect(isInTriZone(part(TRI_START, 'A'))).toBe(true);
    expect(isInTriZone(part(TRI_END, 'A'))).toBe(true);
    expect(isInTriZone(part(TRI_START - 1, 'A'))).toBe(false);
    expect(isInTriZone(part(TRI_END + 1, 'A'))).toBe(false);
  });
});

describe('struckPart (détection du colis frappé par le coup de poing)', () => {
  it('ne frappe rien quand le poussoir est rentré', () => {
    expect(struckPart([part(60, 'A')], false)).toBeNull();
  });

  it('renvoie null quand aucun colis n’est en zone de tri', () => {
    expect(struckPart([part(TRI_START - 5, 'A'), part(TRI_END + 5, 'B')], true)).toBeNull();
    expect(struckPart([], true)).toBeNull();
  });

  it('renvoie le premier colis en zone de tri quand le poussoir sort', () => {
    const parts = [part(50, 'B'), part(60, 'A'), part(70, 'B')];
    expect(struckPart(parts, true)).toEqual(part(60, 'A'));
  });

  it('ignore les colis hors zone, même présents sur le tapis', () => {
    expect(struckPart([part(10, 'A'), part(90, 'B')], true)).toBeNull();
  });
});

describe('éjection par le poussoir (modèle)', () => {
  const stateWith = (parts: ConvoyeurPart[]): ConvoyeurState => ({
    ...(initSystem('convoyeur') as ConvoyeurState),
    parts,
    tSpawn: 0,
  });

  it('un colis fragile en zone de tri est éjecté et compté okA', () => {
    const next = stepSystem('convoyeur', stateWith([part(60, 'A')]), { poussoir: true });
    expect(next.kind).toBe('convoyeur');
    if (next.kind !== 'convoyeur') return;
    expect(next.parts).toHaveLength(0);
    expect(next.okA).toBe(1);
    expect(next.errs).toBe(0);
  });

  it('éjecter un colis normal est compté comme erreur', () => {
    const next = stepSystem('convoyeur', stateWith([part(60, 'B')]), { poussoir: true });
    if (next.kind !== 'convoyeur') throw new Error('attendu convoyeur');
    expect(next.parts).toHaveLength(0);
    expect(next.errs).toBe(1);
    expect(next.okA).toBe(0);
  });

  it('poussoir sorti sans colis en zone : rien ne change (pas de spawn au 1er tick)', () => {
    const next = stepSystem('convoyeur', stateWith([part(10, 'B')]), { poussoir: true });
    if (next.kind !== 'convoyeur') throw new Error('attendu convoyeur');
    expect(next.parts).toEqual([part(10, 'B')]);
    expect(next.okA).toBe(0);
    expect(next.errs).toBe(0);
  });

  it('sans poussoir, le colis en zone de tri continue vers la sortie B', () => {
    const next = stepSystem('convoyeur', stateWith([part(TRI_END, 'A')]), { moteur: true });
    if (next.kind !== 'convoyeur') throw new Error('attendu convoyeur');
    expect(next.okA).toBe(0);
    expect(next.parts[0].pos).toBe(TRI_END + 2);
  });
});
