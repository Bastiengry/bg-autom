// Traduction d'un programme Ladder en texte structuré : SCL (Siemens TIA Portal)
// ou ST (Schneider EcoStruxure Control Expert).
//
// Le moteur du simulateur évalue tous les rangs sur la même image, puis écrit les bobines
// simples et enfin les Set / Reset. Le code généré garde exactement cet ordre, pour que le
// programme se comporte comme dans l'application.
import type { Brand } from '../labs/logic';
import type { Condition, LadderProgram, MachineId } from '../types';
import { MACHINES } from './machines';

export type { Brand };

export function exportLadder(machine: MachineId, program: LadderProgram, brand: Brand): string {
  const siemens = brand === 'siemens';
  const ref = (id: string) => (siemens ? `#${id}` : id);
  const vars = MACHINES[machine].vars;
  const edges = new Map<string, Extract<Condition, { type: 'edge' }>>();
  let usesLevel = false;

  const edgeName = (c: Extract<Condition, { type: 'edge' }>) =>
    `${c.dir === 'rising' ? 'fm' : 'fd'}_${c.varId}`;

  const term = (c: Condition): string => {
    switch (c.type) {
      case 'var':
        return c.negated ? `NOT ${ref(c.varId)}` : ref(c.varId);
      case 'edge':
        edges.set(edgeName(c), c);
        return `${ref(edgeName(c))}.Q`;
      case 'level':
        usesLevel = true;
        return `(${ref('niveau')} ${c.op} ${c.value.toFixed(1)})`;
      case 'timerContact':
        return `${ref(c.timerId)}.Q`;
      case 'counterContact':
        return siemens ? ref(`${c.counterId}_Q`) : `${c.counterId}.Q`;
    }
  };

  /** Liste en ET ; une liste vide est vraie, comme dans le moteur. */
  const all = (list: Condition[]) => (list.length ? list.map(term).join(' AND ') : 'TRUE');

  /** Rang évalué de gauche à droite : parenthèses à chaque changement ET/OU. */
  const rungExpr = (terms: Condition[], junctions: ('AND' | 'OR')[]) => {
    if (terms.length === 0) return 'FALSE';
    let acc = term(terms[0]);
    let lastOp: string | null = null;
    for (let i = 1; i < terms.length; i++) {
      const op = junctions[i - 1] === 'AND' ? 'AND' : 'OR';
      if (lastOp && lastOp !== op) acc = `(${acc})`;
      acc = `${acc} ${op} ${term(terms[i])}`;
      lastOp = op;
    }
    return acc;
  };

  const time = (ms: number) => (siemens ? `T#${ms}ms` : `t#${ms}ms`);
  const calls: string[] = [];
  for (const t of program.timers) {
    calls.push(`${ref(t.id)}(IN := ${all(t.input)}, PT := ${time(t.presetMs)});`);
  }
  for (const c of program.counters) {
    let trigger = all(c.trigger);
    if (c.type === 'CTD') {
      // Le « CTD » du simulateur compte les fronts descendants.
      calls.push(`${ref(`fd_${c.id}`)}(CLK := ${trigger});`);
      trigger = `${ref(`fd_${c.id}`)}.Q`;
    }
    calls.push(`${ref(c.id)}(CU := ${trigger}, R := ${all(c.resetCondition)}, PV := ${c.preset}${siemens ? `, Q => ${ref(`${c.id}_Q`)}` : ''});`);
  }

  const evals = program.rungs.map((r, i) => `${ref(`rang${i + 1}`)} := ${rungExpr(r.terms, r.junctions)};`);
  const coils = program.rungs.flatMap((r, i) =>
    r.coilType === 'coil' ? [`${ref(r.output)} := ${ref(`rang${i + 1}`)};`] : [],
  );
  const latches = program.rungs.flatMap((r, i) =>
    r.coilType === 'coil'
      ? []
      : [`IF ${ref(`rang${i + 1}`)} THEN ${ref(r.output)} := ${r.coilType === 'set' ? 'TRUE' : 'FALSE'}; END_IF;`],
  );
  const edgeCalls = [...edges].map(([name, c]) => `${ref(name)}(CLK := ${ref(c.varId)});`);

  const instances: [string, string][] = [
    ...[...edges].map(([name, c]): [string, string] => [name, c.dir === 'rising' ? 'R_TRIG' : 'F_TRIG']),
    ...program.counters.flatMap((c): [string, string][] => (c.type === 'CTD' ? [[`fd_${c.id}`, 'F_TRIG']] : [])),
    ...program.timers.map((t): [string, string] => [t.id, siemens ? `${t.type}_TIME` : t.type]),
    ...program.counters.map((c): [string, string] => [c.id, siemens ? 'CTU_INT' : 'CTU']),
    ...(siemens ? program.counters.map((c): [string, string] => [`${c.id}_Q`, 'Bool']) : []),
  ];

  const body = [
    ...(edgeCalls.length ? ['// Fronts', ...edgeCalls, ''] : []),
    ...(calls.length ? ['// Temporisations et compteurs', ...calls, ''] : []),
    '// Évaluation des rangs (tous sur la même image)',
    ...evals,
    ...(coils.length ? ['', '// Bobines', ...coils] : []),
    ...(latches.length ? ['', '// Set / Reset (prioritaires, dans l’ordre des rangs)', ...latches] : []),
  ];

  const pick = (kind: string) => vars.filter((v) => v.kind === kind);
  const title = `${MACHINES[machine].name} : généré par BG Autom`;
  const warning = 'À relire et à tester en simulation avant tout chargement dans un automate.';

  if (siemens) {
    const decl = (list: { id: string; detail: string }[]) => list.map((v) => `    ${v.id} : Bool;   // ${v.detail}`);
    return [
      `// ${title}`,
      `// ${warning}`,
      '// TIA Portal : enregistrer en .scl puis importer comme source externe.',
      `FUNCTION_BLOCK "FB_${machine}"`,
      "{ S7_Optimized_Access := 'TRUE' }",
      'VERSION : 0.1',
      'VAR_INPUT',
      ...decl(pick('input')),
      ...(usesLevel ? ['    niveau : Real;   // Mesure mise à l’échelle (0.0 à 100.0 %)'] : []),
      'END_VAR',
      'VAR_OUTPUT',
      ...decl(pick('output')),
      'END_VAR',
      'VAR',
      ...decl(pick('internal')),
      ...instances.map(([n, t]) => `    ${n} : ${t};`),
      'END_VAR',
      'VAR_TEMP',
      ...program.rungs.map((_, i) => `    rang${i + 1} : Bool;`),
      'END_VAR',
      'BEGIN',
      ...body.map((l) => (l ? `    ${l}` : '')),
      'END_FUNCTION_BLOCK',
      '',
    ].join('\n');
  }
  const list = (items: { id: string; detail: string }[]) => items.map((v) => `   ${v.id} : BOOL   ${v.detail}`);
  return [
    `(* ${title}`,
    `   ${warning}`,
    '   Control Expert : créer un DFB, déclarer les variables ci-dessous,',
    '   puis coller le code dans une section ST.',
    '',
    '   Entrées',
    ...list(pick('input')),
    ...(usesLevel ? ['   niveau : REAL   Mesure mise à l’échelle (0.0 à 100.0 %)'] : []),
    '   Sorties',
    ...list(pick('output')),
    '   Privées',
    ...list(pick('internal')),
    ...instances.map(([n, t]) => `   ${n} : ${t}`),
    ...program.rungs.map((_, i) => `   rang${i + 1} : BOOL`),
    '*)',
    ...body.map((l) => l.replace(/^\/\/ (.*)$/, '(* $1 *)')),
    '',
  ].join('\n');
}
