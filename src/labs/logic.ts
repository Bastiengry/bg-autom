// Logique pure des labos interactifs (testable sans interface).

/* ---------------------------------------------------- Portes logiques */

export const GATES = ['ET', 'OU', 'NON', 'NON-ET', 'NON-OU', 'OU EXCLUSIF'] as const;
export type Gate = (typeof GATES)[number];

export function evalGate(gate: Gate, a: boolean, b: boolean): boolean {
  switch (gate) {
    case 'ET':
      return a && b;
    case 'OU':
      return a || b;
    case 'NON':
      return !a;
    case 'NON-ET':
      return !(a && b);
    case 'NON-OU':
      return !(a || b);
    case 'OU EXCLUSIF':
      return a !== b;
  }
}

/** Table de vérité : lignes [a, b, sortie] (b absent pour NON). */
export function truthTable(gate: Gate): boolean[][] {
  if (gate === 'NON') return [false, true].map((a) => [a, evalGate(gate, a, false)]);
  return [false, true].flatMap((a) => [false, true].map((b) => [a, b, evalGate(gate, a, b)]));
}

/* --------------------------------------------------------- Numération */

export interface WordView {
  unsigned: number;
  signed: number;
  hex: string;
  bits: boolean[];
  /** Le même mot, octets permutés (échange Siemens ↔ Schneider mal réglé). */
  swapped: number;
  bcd: number | null;
}

export function wordView(value: number): WordView {
  const u = ((Math.trunc(value) % 65536) + 65536) % 65536;
  const digits = [12, 8, 4, 0].map((s) => (u >> s) & 0xf);
  return {
    unsigned: u,
    signed: u >= 32768 ? u - 65536 : u,
    hex: u.toString(16).toUpperCase().padStart(4, '0'),
    bits: Array.from({ length: 16 }, (_, i) => ((u >> (15 - i)) & 1) === 1),
    swapped: ((u & 0xff) << 8) | (u >> 8),
    bcd: digits.every((d) => d <= 9) ? Number(digits.join('')) : null,
  };
}

export const toggleBit = (value: number, bit: number) => wordView(value).unsigned ^ (1 << bit);

/* --------------------------------------------- Mise à l'échelle 4–20 mA */

export type Brand = 'siemens' | 'schneider';

export const BRAND_LABELS: Record<Brand, string> = { siemens: 'Siemens', schneider: 'Schneider' };

/** Pleine échelle brute d'une entrée 4–20 mA : S7 = 27648, Modicon = 10000. */
export const RAW_FULL_SCALE: Record<Brand, number> = { siemens: 27648, schneider: 10000 };

export function rawFromMilliamps(mA: number, brand: Brand): number {
  return Math.round(((mA - 4) / 16) * RAW_FULL_SCALE[brand]);
}

export function scaleRaw(raw: number, brand: Brand, lo: number, hi: number): number {
  return lo + (raw / RAW_FULL_SCALE[brand]) * (hi - lo);
}

/** Seuils NAMUR NE 43 : mesure valide de 3,8 à 20,5 mA, défaut sous 3,6 ou au-dessus de 21 mA. */
export function currentStatus(mA: number): 'ok' | 'hors plage' | 'défaut' {
  if (mA <= 3.6 || mA >= 21) return 'défaut';
  if (mA < 3.8 || mA > 20.5) return 'hors plage';
  return 'ok';
}

/* ---------------------------------------------------------------- PID */

export interface PidGains {
  kp: number;
  /** Temps intégral en s (0 = action I désactivée). */
  ti: number;
  /** Temps dérivé en s. */
  td: number;
}

export interface PidResult {
  pv: number[];
  out: number[];
  overshoot: number;
  /** Écart moyen à la consigne sur les 10 dernières secondes. */
  finalError: number;
  /** Premier instant (s) après lequel la mesure reste à ±2 % de la consigne, ou null. */
  settling: number | null;
}

export const PID_DT = 0.1;

/**
 * Boucle fermée : PID (forme standard, dérivée sur la mesure, anti-saturation de l'intégrale)
 * sur un procédé du premier ordre avec retard. Sortie bornée à 0–100 %.
 */
export function simulatePid(g: PidGains, setpoint = 60, seconds = 60): PidResult {
  const GAIN = 1;
  const TAU = 6;
  const delay = Array<number>(Math.round(1 / PID_DT)).fill(0);
  const pv: number[] = [];
  const out: number[] = [];
  let y = 0;
  let integral = 0;
  let prevY = 0;
  for (let i = 0; i < seconds / PID_DT; i++) {
    const e = setpoint - y;
    const candidate = g.ti > 0 ? integral + (g.kp * e * PID_DT) / g.ti : 0;
    const raw = g.kp * e + candidate - (g.kp * g.td * (y - prevY)) / PID_DT;
    const u = Math.max(0, Math.min(100, raw));
    // Anti-saturation : l'intégrale n'avance pas si elle pousse la sortie plus loin dans sa butée.
    if (u === raw || (raw > 100 && e < 0) || (raw < 0 && e > 0)) integral = candidate;
    prevY = y;
    delay.push(u);
    y += ((GAIN * (delay.shift() ?? 0) - y) * PID_DT) / TAU;
    pv.push(y);
    out.push(u);
  }
  const tail = pv.slice(-Math.round(10 / PID_DT));
  const finalError = tail.reduce((s, x) => s + Math.abs(setpoint - x), 0) / tail.length;
  let last = -1;
  pv.forEach((x, i) => {
    if (Math.abs(x - setpoint) > setpoint * 0.02) last = i;
  });
  return {
    pv,
    out,
    overshoot: Math.max(0, ((Math.max(...pv) - setpoint) / setpoint) * 100),
    finalError,
    settling: last + 1 < pv.length ? (last + 1) * PID_DT : null,
  };
}

/* ------------------------------------------------ Alarmes (supervision) */

export type AlarmState = 'normale' | 'active-non-acquittée' | 'active-acquittée' | 'disparue-non-acquittée';
export type AlarmEvent = 'apparition' | 'disparition' | 'acquittement';

export const ALARM_LABELS: Record<AlarmState, string> = {
  normale: 'Normale',
  'active-non-acquittée': 'Active, non acquittée',
  'active-acquittée': 'Active, acquittée',
  'disparue-non-acquittée': 'Disparue, non acquittée',
};

/** Automate d'états d'une alarme avec acquittement (principe ISA-18.2 / IEC 62682). */
export function nextAlarm(s: AlarmState, e: AlarmEvent): AlarmState {
  if (e === 'apparition') return s === 'active-acquittée' ? s : 'active-non-acquittée';
  if (e === 'disparition') {
    if (s === 'active-non-acquittée') return 'disparue-non-acquittée';
    return s === 'active-acquittée' ? 'normale' : s;
  }
  if (s === 'active-non-acquittée') return 'active-acquittée';
  return s === 'disparue-non-acquittée' ? 'normale' : s;
}

export interface AlarmDef {
  id: string;
  label: string;
  hi: number;
  /** Bande morte : l'alarme ne disparaît que sous hi − deadband. */
  deadband: number;
}

export function alarmEvent(value: number, wasActive: boolean, def: AlarmDef): AlarmEvent | null {
  if (!wasActive && value >= def.hi) return 'apparition';
  if (wasActive && value < def.hi - def.deadband) return 'disparition';
  return null;
}

export const isActive = (s: AlarmState) => s === 'active-non-acquittée' || s === 'active-acquittée';
