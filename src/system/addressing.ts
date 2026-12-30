// Adressage indicatif des variables d'une machine sur un automate réel.
import type { Brand } from '../labs/logic';
import type { MachineId, VarDef } from '../types';
import { MACHINES } from './machines';

export interface AddressedVar extends VarDef {
  address: string;
}

/**
 * Siemens S7 : %I0.0 … %I0.7, %I1.0 (octet.bit).
 * Schneider Modicon M340 / M580 : %I0.1.n (rack.module.voie), entrées en module 1, sorties en module 2.
 */
export function addressOf(kind: VarDef['kind'], index: number, brand: Brand): string {
  if (brand === 'siemens') {
    const area = kind === 'input' ? 'I' : kind === 'output' ? 'Q' : 'M';
    return `%${area}${Math.floor(index / 8)}.${index % 8}`;
  }
  if (kind === 'internal') return `%M${index}`;
  return kind === 'input' ? `%I0.1.${index}` : `%Q0.2.${index}`;
}

export function addressTable(machine: MachineId, brand: Brand): AddressedVar[] {
  const next = { input: 0, output: 0, internal: 0 };
  return MACHINES[machine].vars.map((v) => ({ ...v, address: addressOf(v.kind, next[v.kind]++, brand) }));
}
