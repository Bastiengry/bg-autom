import { TRI_END, TRI_START, type ConvoyeurPart } from './machines';

export const PARCEL_COLORS = {
  normal: '#F1F5F9',
  fragile: '#F59E0B',
} as const;

export function isInTriZone(p: ConvoyeurPart): boolean {
  return p.pos >= TRI_START && p.pos <= TRI_END;
}

export function struckPart(prev: ConvoyeurPart[], poussoirOn: boolean): ConvoyeurPart | null {
  if (!poussoirOn) return null;
  return prev.find(isInTriZone) ?? null;
}
