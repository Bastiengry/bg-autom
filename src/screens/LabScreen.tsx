import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Line, Path, Rect, Text as T } from 'react-native-svg';
import { BrandPicker } from '../components/BrandPicker';
import { Card, Chip, Pill, Screen, SectionTitle } from '../components/ui';
import type { LabDef, LabId } from '../content/labs';
import {
  ALARM_LABELS,
  BRAND_LABELS,
  GATES,
  alarmEvent,
  currentStatus,
  evalGate,
  isActive,
  nextAlarm,
  rawFromMilliamps,
  scaleRaw,
  simulatePid,
  toggleBit,
  truthTable,
  wordView,
  type AlarmDef,
  type AlarmState,
  type Gate,
} from '../labs/logic';
import { testSignal, timerChart } from '../labs/timerChart';
import { useProgress } from '../state/progressContext';
import { C } from '../theme';

const nf = (x: number, digits = 1) => x.toFixed(digits).replace('.', ',');

function Value({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.between}>
      <Text style={styles.dim}>{label}</Text>
      <Text style={styles.value} selectable>
        {value}
      </Text>
    </View>
  );
}

function Stepper({
  label,
  value,
  onChange,
  step,
  min,
  max,
  format = String,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step: number;
  min: number;
  max: number;
  format?: (v: number) => string;
}) {
  // Arrondi : les pas décimaux ne doivent pas accumuler d'erreur binaire.
  const move = (d: number) => onChange(Math.round(Math.max(min, Math.min(max, value + d)) * 100) / 100);
  return (
    <View style={styles.between}>
      <View style={styles.flex}>
        <Text style={styles.dim}>{label}</Text>
        <Text style={styles.value}>{format(value)}</Text>
      </View>
      <View style={styles.row}>
        <Pill label="−" disabled={value <= min} onPress={() => move(-step)} />
        <Pill label="+" disabled={value >= max} onPress={() => move(step)} />
      </View>
    </View>
  );
}

function LogicLab() {
  const [gate, setGate] = useState<Gate>('ET');
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  const single = gate === 'NON';
  const out = evalGate(gate, a, b);
  return (
    <>
      <View style={styles.row}>
        {GATES.map((g) => (
          <Chip key={g} label={g} selected={g === gate} onPress={() => setGate(g)} />
        ))}
      </View>
      <Card>
        <View style={styles.row}>
          <Chip label={`A = ${a ? 1 : 0}`} selected={a} onPress={() => setA(!a)} />
          {single ? null : <Chip label={`B = ${b ? 1 : 0}`} selected={b} onPress={() => setB(!b)} />}
        </View>
        <Text style={[styles.big, { color: out ? C.ok : C.dim }]}>{`Sortie = ${out ? 1 : 0}`}</Text>
      </Card>
      <Card>
        <SectionTitle>Table de vérité</SectionTitle>
        <View style={styles.tr}>
          {(single ? ['A', 'S'] : ['A', 'B', 'S']).map((h) => (
            <Text key={h} style={[styles.td, styles.dim]}>
              {h}
            </Text>
          ))}
        </View>
        {truthTable(gate).map((r, i) => {
          const current = r[0] === a && (single || r[1] === b);
          return (
            <View key={i} style={[styles.tr, current && styles.trOn]}>
              {r.map((x, j) => (
                <Text key={j} style={styles.td}>
                  {x ? '1' : '0'}
                </Text>
              ))}
            </View>
          );
        })}
      </Card>
    </>
  );
}

function NumberLab() {
  // Le texte saisi est gardé tel quel, sinon « - » serait effacé avant qu'on tape la suite.
  const [text, setText] = useState('1');
  const parsed = parseInt(text, 10);
  const value = Number.isNaN(parsed) ? 0 : Math.max(-32768, Math.min(65535, parsed));
  const w = wordView(value);
  return (
    <>
      <Card>
        <SectionTitle>Mot de 16 bits</SectionTitle>
        <Text style={styles.dim}>Touche un bit pour le basculer (bit 15 à gauche, bit 0 à droite).</Text>
        <View style={styles.bits}>
          {w.bits.map((on, i) => (
            <Pressable
              key={i}
              onPress={() => setText(String(toggleBit(value, 15 - i)))}
              accessibilityRole="switch"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`Bit ${15 - i}`}
              style={[styles.bit, on && styles.bitOn]}
            >
              <Text style={[styles.bitText, on && styles.bitTextOn]}>{on ? 1 : 0}</Text>
              <Text style={[styles.bitIndex, on && styles.bitTextOn]}>{15 - i}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.dim}>Valeur décimale (−32768 à 65535)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numbers-and-punctuation"
          accessibilityLabel="Valeur décimale"
          value={text}
          onChangeText={setText}
        />
      </Card>
      <Card>
        <Value label="WORD / UINT (non signé)" value={String(w.unsigned)} />
        <Value label="INT (signé)" value={String(w.signed)} />
        <Value label="Hexadécimal" value={`16#${w.hex}`} />
        <Value label="BCD" value={w.bcd === null ? 'invalide' : String(w.bcd)} />
        <Value label="Octets inversés" value={String(w.swapped)} />
      </Card>
      <Text style={styles.dim}>
        Essaie 1 : octets inversés, on lit 256. C’est le symptôme classique d’un mauvais ordre des octets entre un automate et
        une supervision.
      </Text>
    </>
  );
}

function AnalogLab() {
  const { progress } = useProgress();
  const [mA, setMa] = useState(12);
  const [lo, setLo] = useState(0);
  const [hi, setHi] = useState(100);
  const raw = rawFromMilliamps(mA, progress.brand);
  const status = currentStatus(mA);
  return (
    <>
      <BrandPicker />
      <Card>
        <Stepper label="Courant de boucle" value={mA} onChange={setMa} step={0.5} min={0} max={22} format={(v) => `${nf(v)} mA`} />
        <View style={styles.row}>
          <Chip label="Fil coupé (0 mA)" selected={mA === 0} onPress={() => setMa(0)} />
          <Chip label="4 mA" selected={mA === 4} onPress={() => setMa(4)} />
          <Chip label="20 mA" selected={mA === 20} onPress={() => setMa(20)} />
        </View>
      </Card>
      <Card>
        <Stepper label="Valeur à 4 mA" value={lo} onChange={setLo} step={10} min={-100} max={hi - 10} />
        <Stepper label="Valeur à 20 mA" value={hi} onChange={setHi} step={10} min={lo + 10} max={1000} />
      </Card>
      <Card>
        <Value label={`Valeur brute ${BRAND_LABELS[progress.brand]}`} value={String(raw)} />
        <Value label="Grandeur physique" value={nf(scaleRaw(raw, progress.brand, lo, hi))} />
        <Text style={[styles.value, { color: status === 'ok' ? C.ok : status === 'défaut' ? C.danger : C.warn }]}>
          {status === 'ok'
            ? 'Mesure valide'
            : status === 'défaut'
              ? 'Défaut de boucle : ne pas utiliser cette mesure'
              : 'Hors plage normale'}
        </Text>
      </Card>
      <Text style={styles.dim}>
        Conversion théorique. Un vrai module borne la valeur et lève un diagnostic en cas de rupture de fil. Seuils de validité
        selon NAMUR NE 43.
      </Text>
    </>
  );
}

const TIMERS = [
  { type: 'TON', desc: 'Retard à la montée : Q attend que IN reste vrai pendant PT.' },
  { type: 'TOF', desc: 'Retard à la retombée : Q reste vrai PT après la fin de IN.' },
  { type: 'TP', desc: 'Impulsion : Q dure PT, quoi que fasse IN.' },
] as const;

function Trace({ label, bits, color }: { label: string; bits: boolean[]; color: string }) {
  const W = 260;
  const dx = W / bits.length;
  const d = bits.map((on, i) => `${i === 0 ? 'M' : 'L'}${40 + i * dx} ${on ? 6 : 26} H${40 + (i + 1) * dx}`).join(' ');
  return (
    <Svg viewBox="0 0 304 32" width="100%" height={34}>
      <T x={0} y={20} fill={C.dim} fontSize={12}>
        {label}
      </T>
      <Path d={d} stroke={color} strokeWidth={2} fill="none" />
    </Svg>
  );
}

function TimerLab() {
  const [preset, setPreset] = useState(1.5);
  const [long, setLong] = useState(3);
  const signal = useMemo(() => testSignal(long * 1000, 700), [long]);
  const seconds = (v: number) => `${nf(v)} s`;
  return (
    <>
      <Card>
        <Stepper label="PT (durée réglée)" value={preset} onChange={setPreset} step={0.5} min={0.5} max={3} format={seconds} />
        <Stepper label="Durée de la première impulsion" value={long} onChange={setLong} step={0.5} min={0.5} max={4} format={seconds} />
        <Trace label="IN" bits={signal} color={C.text} />
      </Card>
      {TIMERS.map(({ type, desc }) => (
        <Card key={type}>
          <SectionTitle>{type}</SectionTitle>
          <Trace label="Q" bits={timerChart(type, preset * 1000, signal).q} color={C.ok} />
          <Text style={styles.dim}>{desc}</Text>
        </Card>
      ))}
      <Text style={styles.dim}>La fenêtre dure 10 s. La deuxième impulsion dure toujours 0,7 s.</Text>
    </>
  );
}

const PID_PRESETS = [
  { label: 'P seul', g: { kp: 2, ti: 0, td: 0 } },
  { label: 'PI réglé', g: { kp: 2, ti: 6, td: 0 } },
  { label: 'Trop nerveux', g: { kp: 7, ti: 2, td: 0 } },
];

function PidLab() {
  const [g, setG] = useState(PID_PRESETS[0].g);
  const SP = 60;
  const r = useMemo(() => simulatePid(g, SP), [g]);
  const path = (data: number[]) =>
    data.flatMap((v, i) => (i % 5 === 0 ? [`${i === 0 ? 'M' : 'L'}${24 + (i / data.length) * 290} ${150 - v * 1.4}`] : [])).join(' ');
  return (
    <>
      <View style={styles.row}>
        {PID_PRESETS.map((p) => (
          <Chip key={p.label} label={p.label} selected={p.g === g} onPress={() => setG(p.g)} />
        ))}
      </View>
      <Card>
        <Svg viewBox="0 0 320 160" width="100%" height={210}>
          <Rect x={24} y={10} width={290} height={140} fill={C.bg} />
          {[0, 50, 100].map((v) => (
            <T key={v} x={20} y={154 - v * 1.4} fill={C.dim} fontSize={9} textAnchor="end">
              {v}
            </T>
          ))}
          <Line x1={24} x2={314} y1={150 - SP * 1.4} y2={150 - SP * 1.4} stroke={C.dim} strokeDasharray="4 4" />
          <Path d={path(r.out)} stroke={C.warn} strokeWidth={1} fill="none" opacity={0.7} />
          <Path d={path(r.pv)} stroke={C.accent} strokeWidth={2} fill="none" />
        </Svg>
        <Text style={styles.dim}>Bleu : mesure. Jaune : sortie. Pointillés : consigne 60 %. Durée : 60 s.</Text>
      </Card>
      <Card>
        <Stepper label="Kp (gain)" value={g.kp} onChange={(kp) => setG({ ...g, kp })} step={0.5} min={0.5} max={10} format={(v) => nf(v)} />
        <Stepper label="Ti (temps intégral)" value={g.ti} onChange={(ti) => setG({ ...g, ti })} step={1} min={0} max={30} format={(v) => (v === 0 ? 'désactivé' : `${v} s`)} />
        <Stepper label="Td (temps dérivé)" value={g.td} onChange={(td) => setG({ ...g, td })} step={0.1} min={0} max={2} format={(v) => `${nf(v)} s`} />
      </Card>
      <Card>
        <Value label="Dépassement" value={`${nf(r.overshoot)} %`} />
        <Value label="Écart final moyen" value={nf(r.finalError)} />
        <Value label="Temps de réponse à 2 %" value={r.settling === null ? 'non stabilisé' : `${nf(r.settling)} s`} />
      </Card>
    </>
  );
}

const LEVEL_ALARM: AlarmDef = { id: 'nh', label: 'CUVE 01 : niveau haut', hi: 80, deadband: 5 };

function AlarmLab() {
  const [level, setLevel] = useState(70);
  const [deadband, setDeadband] = useState(5);
  const [state, setState] = useState<AlarmState>('normale');
  const [log, setLog] = useState<string[]>([]);
  const apply = (e: Parameters<typeof nextAlarm>[1], detail: string) => {
    const next = nextAlarm(state, e);
    if (next === state) return;
    setState(next);
    setLog((l) => [`${detail} → ${ALARM_LABELS[next]}`, ...l].slice(0, 8));
  };
  const change = (v: number) => {
    setLevel(v);
    const e = alarmEvent(v, isActive(state), { ...LEVEL_ALARM, deadband });
    if (e) apply(e, `${v} % : ${e}`);
  };
  const unacked = state === 'active-non-acquittée' || state === 'disparue-non-acquittée';
  const color = state === 'normale' ? C.border : isActive(state) ? C.danger : C.warn;
  return (
    <>
      <Card style={{ borderColor: color }}>
        <Text style={styles.value}>{LEVEL_ALARM.label}</Text>
        <Text style={styles.dim}>{`${ALARM_LABELS[state]} · seuil ${LEVEL_ALARM.hi} %, retour sous ${LEVEL_ALARM.hi - deadband} %`}</Text>
        <Pill label="Acquitter" tone={unacked ? 'accent' : 'neutral'} disabled={!unacked} onPress={() => apply('acquittement', 'Opérateur')} />
      </Card>
      <Card>
        <Stepper label="Niveau de la cuve" value={level} onChange={change} step={2} min={0} max={100} format={(v) => `${v} %`} />
        <Stepper label="Bande morte" value={deadband} onChange={setDeadband} step={1} min={0} max={10} format={(v) => `${v} %`} />
      </Card>
      <Card>
        <SectionTitle>Journal</SectionTitle>
        {log.length === 0 ? <Text style={styles.dim}>Monte le niveau jusqu’à 80 % pour déclencher l’alarme.</Text> : null}
        {log.map((l, i) => (
          <Text key={i} style={styles.text}>
            {l}
          </Text>
        ))}
      </Card>
      <Text style={styles.dim}>
        Mets la bande morte à 0 et fais osciller le niveau entre 78 et 80 % : l’alarme bat et remplit le journal.
      </Text>
    </>
  );
}

const LAB_VIEWS: Record<LabId, () => React.JSX.Element> = {
  logique: LogicLab,
  numeration: NumberLab,
  analogique: AnalogLab,
  tempos: TimerLab,
  pid: PidLab,
  alarmes: AlarmLab,
};

export function LabScreen({ lab }: { lab: LabDef }) {
  const View_ = LAB_VIEWS[lab.id];
  return (
    <Screen back title={lab.title} subtitle={lab.desc}>
      <View_ />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  dim: { color: C.dim, fontSize: 13, lineHeight: 19 },
  text: { color: C.text, fontSize: 13, lineHeight: 19 },
  value: { color: C.text, fontSize: 15, fontWeight: '700' },
  big: { fontSize: 24, fontWeight: '700' },
  tr: { flexDirection: 'row', borderRadius: 6 },
  trOn: { backgroundColor: C.cardAlt },
  td: { flex: 1, textAlign: 'center', paddingVertical: 8, color: C.text, fontSize: 14 },
  bits: { flexDirection: 'row', flexWrap: 'wrap' },
  bit: {
    width: '12.5%',
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.bg,
  },
  bitOn: { backgroundColor: C.accent },
  bitText: { color: C.text, fontSize: 16, fontWeight: '700' },
  bitTextOn: { color: C.bg },
  bitIndex: { color: C.dim, fontSize: 10 },
  input: {
    color: C.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    padding: 12,
    backgroundColor: C.bg,
  },
});
