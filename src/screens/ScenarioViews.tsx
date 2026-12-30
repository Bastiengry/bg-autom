// Synoptiques SVG des scénarios v0.5, dans l'esprit d'une vue de supervision :
// fond neutre, couleur réservée à ce qui est actif ou anormal.
import React from 'react';
import Svg, { Circle, G, Line, Path, Rect, Text as T } from 'react-native-svg';
import { C } from '../theme';
import {
  CARTON_SIZE,
  COND_FALL,
  FOUR_BAND_HI,
  FOUR_BAND_LO,
  fourCelsius,
  type ConditionnementState,
  type FourState,
  type MelangeurState,
  type PortailState,
  type ScenarioState,
} from '../system/scenarios';
import type { MachineState } from '../system/machines';

type Outputs = Record<string, boolean>;

const OFF = C.border;
const PRODUCT_A = '#38BDF8';
const PRODUCT_B = '#FBBF24';

export function isScenarioState(s: MachineState): s is ScenarioState {
  return s.kind === 'four' || s.kind === 'portail' || s.kind === 'melangeur' || s.kind === 'conditionnement';
}

function Label({ x, y, children, on = false, color = C.ok }: { x: number; y: number; children: string; on?: boolean; color?: string }) {
  return (
    <T x={x} y={y} fill={on ? color : C.dim} fontSize={10} fontWeight={on ? 'bold' : 'normal'} textAnchor="middle">
      {children}
    </T>
  );
}

function FourView({ sys, outputs }: { sys: FourState; outputs: Outputs }) {
  const y = (pct: number) => 150 - pct * 1.3;
  const inBand = sys.temp >= FOUR_BAND_LO && sys.temp <= FOUR_BAND_HI;
  return (
    <>
      <Rect x={20} y={20} width={180} height={130} rx={6} fill={C.bg} stroke={C.dim} strokeWidth={2} />
      <Rect x={20} y={20} width={180} height={130} rx={6} fill={C.danger} opacity={sys.temp / 300} />
      <Path
        d="M40 130 l12 -14 l12 14 l12 -14 l12 14 l12 -14 l12 14 l12 -14 l12 14 l12 -14 l12 14 l12 -14"
        stroke={outputs.chauffe ? C.danger : OFF}
        strokeWidth={4}
        fill="none"
      />
      <G stroke={outputs.ventil ? C.ok : OFF} strokeWidth={3}>
        <Circle cx={110} cy={55} r={18} fill="none" />
        <Line x1={98} y1={43} x2={122} y2={67} />
        <Line x1={122} y1={43} x2={98} y2={67} />
      </G>
      <Label x={110} y={92} on={outputs.ventil}>VENTIL</Label>
      <Label x={110} y={145} on={outputs.chauffe} color={C.danger}>CHAUFFE</Label>
      <Rect x={240} y={20} width={16} height={130} rx={4} fill={C.bg} stroke={C.dim} />
      <Rect x={258} y={y(FOUR_BAND_HI)} width={4} height={y(FOUR_BAND_LO) - y(FOUR_BAND_HI)} fill={C.ok} />
      <Rect x={241} y={y(sys.temp)} width={14} height={150 - y(sys.temp)} fill={inBand ? C.ok : C.warn} />
      <T x={290} y={y(sys.temp) + 4} fill={C.text} fontSize={13} fontWeight="bold" textAnchor="middle">
        {`${fourCelsius(sys.temp)} °C`}
      </T>
    </>
  );
}

function PortailView({ sys, outputs }: { sys: PortailState; outputs: Outputs }) {
  const x = 60 + sys.pos * 1.3;
  const blocked = sys.blockMs > 0;
  const moving = outputs.ouvrir || outputs.fermer;
  return (
    <>
      <Line x1={20} y1={140} x2={310} y2={140} stroke={C.dim} strokeWidth={2} />
      <Rect x={46} y={50} width={12} height={90} fill={C.dim} />
      <Rect x={192} y={50} width={12} height={90} fill={C.dim} />
      <Circle cx={52} cy={42} r={7} fill={moving ? C.warn : OFF} />
      <G>
        <Rect x={x} y={62} width={130} height={74} fill={C.cardAlt} stroke={C.accent} strokeWidth={2} />
        {[1, 2, 3, 4, 5].map((i) => (
          <Line key={i} x1={x + i * 21} y1={62} x2={x + i * 21} y2={136} stroke={C.accent} strokeWidth={2} />
        ))}
      </G>
      <Line x1={58} y1={120} x2={192} y2={120} stroke={blocked ? C.danger : C.ok} strokeWidth={1.5} strokeDasharray="4 4" />
      {blocked ? <Circle cx={90} cy={118} r={14} fill={C.warn} /> : null}
      <Label x={90} y={24} on={outputs.ouvrir}>◀ OUVRIR ▶</Label>
      <Label x={160} y={24} on={outputs.fermer} color={C.warn}>▶ FERMER ◀</Label>
      <Label x={250} y={24} on={blocked} color={C.danger}>{blocked ? 'OBSTACLE' : 'FAISCEAU LIBRE'}</Label>
    </>
  );
}

function MelangeurView({ sys, outputs }: { sys: MelangeurState; outputs: Outputs }) {
  const hA = sys.a;
  const hB = sys.b;
  return (
    <>
      {outputs.vA ? <Rect x={117} y={18} width={6} height={122 - hA - hB} fill={PRODUCT_A} /> : null}
      {outputs.vB ? <Rect x={197} y={18} width={6} height={122 - hA - hB} fill={PRODUCT_B} /> : null}
      <Rect x={101} y={140 - hA} width={118} height={hA} fill={PRODUCT_A} opacity={0.75} />
      <Rect x={101} y={140 - hA - hB} width={118} height={hB} fill={PRODUCT_B} opacity={0.75} />
      <Path d="M100 36 V140 H220 V36" stroke={C.dim} strokeWidth={3} fill="none" />
      <Line x1={160} y1={20} x2={160} y2={118} stroke={outputs.agit ? C.ok : C.dim} strokeWidth={3} />
      <Line x1={138} y1={118} x2={182} y2={118} stroke={outputs.agit ? C.ok : C.dim} strokeWidth={5} />
      <Rect x={152} y={141} width={16} height={12} fill={outputs.vVid ? C.accent : OFF} />
      <Label x={62} y={26} on={outputs.vA} color={PRODUCT_A}>VANNE A</Label>
      <Label x={260} y={26} on={outputs.vB} color={PRODUCT_B}>VANNE B</Label>
      <Label x={160} y={14} on={outputs.agit}>AGITATEUR</Label>
      <Label x={212} y={156} on={outputs.vVid} color={C.accent}>VIDANGE</Label>
      <Label x={56} y={104}>{`A ${Math.round(sys.a)} %`}</Label>
      <Label x={56} y={120}>{`B ${Math.round(sys.b)} %`}</Label>
      <Label x={264} y={112} on={sys.mixMs >= 5000}>{`${(sys.mixMs / 1000).toFixed(1)} s`}</Label>
    </>
  );
}

function ConditionnementView({ sys, outputs }: { sys: ConditionnementState; outputs: Outputs }) {
  const present = sys.cartonMs <= 0;
  return (
    <>
      <Rect x={16} y={70} width={190} height={8} rx={4} fill={outputs.tapis ? C.ok : OFF} />
      {sys.bottles.map((p, i) => (
        <G key={i}>
          <Rect x={16 + (p / COND_FALL) * 184} y={48} width={10} height={22} rx={3} fill={C.accent} />
          <Rect x={19 + (p / COND_FALL) * 184} y={40} width={4} height={9} fill={C.accent} />
        </G>
      ))}
      <Circle cx={232} cy={78} r={6} fill={sys.pulse > 0 ? C.warn : OFF} />
      <Label x={264} y={82} on={sys.pulse > 0} color={C.warn}>D-BOUT</Label>
      {present ? (
        <>
          <Path d="M196 94 V148 H268 V94" stroke={C.warn} strokeWidth={3} fill="none" />
          {Array.from({ length: Math.min(sys.inCarton, CARTON_SIZE) }, (_, i) => (
            <Rect key={i} x={203 + (i % 3) * 21} y={i < 3 ? 123 : 98} width={15} height={21} rx={3} fill={C.accent} />
          ))}
        </>
      ) : (
        <Label x={232} y={124}>carton en approche</Label>
      )}
      <Label x={110} y={96} on={outputs.tapis}>TAPIS</Label>
      <Label x={110} y={136} on={outputs.evac} color={C.warn}>ÉVACUER ▶</Label>
    </>
  );
}

export function ScenarioView({ sys, outputs }: { sys: ScenarioState; outputs: Outputs }) {
  return (
    <Svg viewBox="0 0 320 164" width="100%" height={200}>
      {sys.kind === 'four' ? <FourView sys={sys} outputs={outputs} /> : null}
      {sys.kind === 'portail' ? <PortailView sys={sys} outputs={outputs} /> : null}
      {sys.kind === 'melangeur' ? <MelangeurView sys={sys} outputs={outputs} /> : null}
      {sys.kind === 'conditionnement' ? <ConditionnementView sys={sys} outputs={outputs} /> : null}
    </Svg>
  );
}
