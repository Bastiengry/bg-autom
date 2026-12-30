import {
  GATES,
  alarmEvent,
  currentStatus,
  evalGate,
  nextAlarm,
  rawFromMilliamps,
  scaleRaw,
  simulatePid,
  toggleBit,
  truthTable,
  wordView,
} from '../src/labs/logic';
import { testSignal, timerChart } from '../src/labs/timerChart';

describe('portes logiques', () => {
  it('tables de vérité', () => {
    const out = (g: (typeof GATES)[number]) => truthTable(g).map((r) => Number(r[r.length - 1])).join('');
    expect(GATES.map(out)).toEqual(['0001', '0111', '10', '1110', '1000', '0110']);
  });

  it('lois de De Morgan', () => {
    for (const a of [false, true]) for (const b of [false, true]) {
      expect(evalGate('NON-ET', a, b)).toBe(evalGate('OU', !a, !b));
      expect(evalGate('NON-OU', a, b)).toBe(evalGate('ET', !a, !b));
    }
  });
});

describe('numération', () => {
  it('signé, hexadécimal, octets inversés', () => {
    expect(wordView(1)).toMatchObject({ unsigned: 1, signed: 1, hex: '0001', swapped: 256 });
    expect(wordView(-1)).toMatchObject({ unsigned: 65535, signed: -1, hex: 'FFFF' });
    expect(wordView(32768).signed).toBe(-32768);
  });

  it('BCD valide seulement si chaque chiffre est ≤ 9', () => {
    expect(wordView(0x1234).bcd).toBe(1234);
    expect(wordView(0x12a4).bcd).toBeNull();
  });

  it('les bits sont rendus du poids fort au poids faible', () => {
    expect(wordView(0x8001).bits.map(Number).join('')).toBe('1000000000000001');
    expect(toggleBit(0, 15)).toBe(32768);
    expect(toggleBit(toggleBit(-5, 3), 3)).toBe(65531);
  });
});

describe('boucle 4–20 mA', () => {
  it('pleine échelle Siemens et Schneider', () => {
    expect([4, 12, 20].map((x) => rawFromMilliamps(x, 'siemens'))).toEqual([0, 13824, 27648]);
    expect([4, 12, 20].map((x) => rawFromMilliamps(x, 'schneider'))).toEqual([0, 5000, 10000]);
  });

  it('même grandeur physique quelle que soit la marque', () => {
    for (const b of ['siemens', 'schneider'] as const) {
      expect(scaleRaw(rawFromMilliamps(8, b), b, 20, 220)).toBeCloseTo(70, 1);
    }
  });

  it('diagnostic de boucle', () => {
    expect([0, 3.7, 4, 20, 20.8, 22].map(currentStatus)).toEqual(['défaut', 'hors plage', 'ok', 'ok', 'hors plage', 'défaut']);
  });
});

describe('PID', () => {
  it('P seul laisse un écart, l’intégrale l’annule', () => {
    expect(simulatePid({ kp: 2, ti: 0, td: 0 }).finalError).toBeGreaterThan(10);
    const pi = simulatePid({ kp: 2, ti: 6, td: 0 });
    expect(pi.finalError).toBeLessThan(0.5);
    expect(pi.settling).not.toBeNull();
  });

  it('un réglage nerveux dépasse davantage ; la sortie reste bornée', () => {
    const hard = simulatePid({ kp: 7, ti: 2, td: 0 });
    expect(hard.overshoot).toBeGreaterThan(simulatePid({ kp: 2, ti: 6, td: 0 }).overshoot);
    expect(Math.min(...hard.out)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...hard.out)).toBeLessThanOrEqual(100);
  });
});

describe('temporisations', () => {
  const width = (bits: boolean[]) => bits.filter(Boolean).length;
  const one = [...Array(5).fill(false), ...Array(30).fill(true), ...Array(65).fill(false)] as boolean[];

  it('TON raccourcit, TOF allonge, TP fixe la durée (à un cycle près)', () => {
    expect(Math.abs(width(timerChart('TON', 1000, one).q) - 20)).toBeLessThanOrEqual(1);
    expect(Math.abs(width(timerChart('TOF', 1000, one).q) - 40)).toBeLessThanOrEqual(1);
    expect(Math.abs(width(timerChart('TP', 1000, one).q) - 10)).toBeLessThanOrEqual(1);
  });

  it('signal d’essai : deux impulsions dans la fenêtre', () => {
    const s = testSignal(4000, 700);
    expect(s).toHaveLength(100);
    expect(s.filter((x, i) => x && !s[i - 1])).toHaveLength(2);
  });
});

describe('alarmes', () => {
  it('cycle normal : apparition, acquittement, disparition', () => {
    let s = nextAlarm('normale', 'apparition');
    expect(s).toBe('active-non-acquittée');
    s = nextAlarm(s, 'acquittement');
    expect(s).toBe('active-acquittée');
    expect(nextAlarm(s, 'disparition')).toBe('normale');
  });

  it('une alarme disparue reste visible jusqu’à l’acquittement', () => {
    const s = nextAlarm('active-non-acquittée', 'disparition');
    expect(s).toBe('disparue-non-acquittée');
    expect(nextAlarm(s, 'apparition')).toBe('active-non-acquittée');
    expect(nextAlarm(s, 'acquittement')).toBe('normale');
  });

  it('la bande morte retarde la disparition', () => {
    const def = { id: 'x', label: '', hi: 80, deadband: 5 };
    expect(alarmEvent(80, false, def)).toBe('apparition');
    expect(alarmEvent(76, true, def)).toBeNull();
    expect(alarmEvent(74, true, def)).toBe('disparition');
  });
});
