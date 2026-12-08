// Operations pures des editeurs (Grafcet / Ladder / conditions) : sorties des composants
// pour etre testables, et pour que les invariants de structure soient gardes au meme endroit.
import type { Condition, GrafcetProgram, LadderRung } from '../types';

/** Prefixes d'identifiants des listes de selection (ItemPicker). */
export const ITEM_PREFIX = { var: 'var:', timer: 'timer:', counter: 'counter:' } as const;

/**
 * Convertit l'id d'un item de selection en condition.
 * `as` choisit la nature : contact (var) ou front montant (edge) sur une variable.
 * Renvoie null si l'id n'a pas un prefixe connu.
 */
export function conditionFromItemId(id: string, as: 'contact' | 'front' = 'contact'): Condition | null {
  if (id.startsWith(ITEM_PREFIX.var)) {
    const varId = id.slice(ITEM_PREFIX.var.length);
    if (!varId) return null;
    return as === 'front' ? { type: 'edge', varId, dir: 'rising' } : { type: 'var', varId, negated: false };
  }
  if (id.startsWith(ITEM_PREFIX.timer)) {
    const timerId = id.slice(ITEM_PREFIX.timer.length);
    return timerId ? { type: 'timerContact', timerId } : null;
  }
  if (id.startsWith(ITEM_PREFIX.counter)) {
    const counterId = id.slice(ITEM_PREFIX.counter.length);
    return counterId ? { type: 'counterContact', counterId } : null;
  }
  return null;
}

/** Deux conditions designent-elles le meme operande (pour eviter les doublons) ? */
export function sameOperand(a: Condition, b: Condition): boolean {
  if (a.type !== b.type) return false;
  switch (a.type) {
    case 'var':
      return a.varId === (b as typeof a).varId;
    case 'edge':
      return a.varId === (b as typeof a).varId;
    case 'timerContact':
      return a.timerId === (b as typeof a).timerId;
    case 'counterContact':
      return a.counterId === (b as typeof a).counterId;
    case 'level':
      return false;
  }
}

/** Ajoute une condition a une liste si son operande n'y est pas deja. */
export function addCondition(list: Condition[], c: Condition): Condition[] {
  return list.some((x) => sameOperand(x, c)) ? list : [...list, c];
}

/**
 * Premier identifiant libre `<prefix><n>` (n >= 1). Contrairement a `prefix + (length + 1)`,
 * ne reutilise jamais un id encore present apres une suppression (t1, t2 ; supprimer t1 ;
 * ajouter → t1, et non un second t2).
 */
export function nextFreeId(prefix: string, existing: string[]): string {
  const used = new Set(existing);
  let n = 1;
  while (used.has(`${prefix}${n}`)) n++;
  return `${prefix}${n}`;
}

/** Ajoute un terme en fin de rang (jonction ET avec le precedent). Sans doublon. */
export function addRungTerm(rung: LadderRung, c: Condition): LadderRung {
  if (rung.terms.some((t) => sameOperand(t, c))) return rung;
  const terms = [...rung.terms, c];
  const junctions: LadderRung['junctions'] =
    terms.length > 1 ? [...rung.junctions.slice(0, terms.length - 2), 'AND'] : [];
  return { ...rung, terms, junctions };
}

/**
 * Retire le terme i d'un rang en gardant `junctions[k]` = jonction entre terms[k] et terms[k+1].
 * Retirer le premier terme retire la premiere jonction (et non aucune).
 */
export function removeRungTerm(rung: LadderRung, i: number): LadderRung {
  if (i < 0 || i >= rung.terms.length) return rung;
  const terms = rung.terms.filter((_, j) => j !== i);
  const drop = i === 0 ? 0 : i - 1;
  const junctions = rung.junctions.filter((_, j) => j !== drop).slice(0, Math.max(0, terms.length - 1));
  return { ...rung, terms, junctions };
}

/**
 * Supprime l'etape `idx` d'un Grafcet en renumerotant toutes les references :
 * les numeros > idx sont decales de -1, les references a l'etape supprimee sont retirees
 * (forks, waitsFor, branches alt) ; loopTo est recale (vers 0 s'il visait l'etape supprimee).
 * La derniere etape ne peut pas etre supprimee.
 */
export function removeGrafcetStep(program: GrafcetProgram, idx: number): GrafcetProgram {
  const n = program.nodes.length;
  if (n <= 1 || idx < 0 || idx >= n) return program;
  const remap = (k: number) => (k > idx ? k - 1 : k);
  const refs = (list: number[]) => list.filter((k) => k !== idx).map(remap);
  const nodes = program.nodes
    .filter((_, i) => i !== idx)
    .map((node) => ({
      ...node,
      forks: refs(node.forks),
      waitsFor: refs(node.waitsFor),
      alt: node.alt.filter((a) => a.goto !== idx).map((a) => ({ ...a, goto: remap(a.goto) })),
    }));
  const loopTo = program.loopTo === idx ? 0 : Math.min(remap(program.loopTo), nodes.length - 1);
  return { ...program, nodes, loopTo };
}
