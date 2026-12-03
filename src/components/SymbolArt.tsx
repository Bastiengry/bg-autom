import React from 'react';
import Svg, { Circle, G, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { C } from '../theme';
import type { ArtId } from '../content/artIds';

const WIRE = C.dim;
const BODY = C.text;
const ACCENT = C.accent;

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <Svg viewBox="0 0 220 140" width="100%" height={150}>
      {children}
    </Svg>
  );
}

function Label({ x, y, text, fill = C.dim, size = 11 }: { x: number; y: number; text: string; fill?: string; size?: number }) {
  return (
    <SvgText x={x} y={y} fill={fill} fontSize={size} fontFamily="monospace" textAnchor="middle">
      {text}
    </SvgText>
  );
}

function Contact({ slash }: { slash?: boolean }) {
  return (
    <Frame>
      <Line x1={16} y1={70} x2={88} y2={70} stroke={WIRE} strokeWidth={2} />
      <Line x1={132} y1={70} x2={204} y2={70} stroke={WIRE} strokeWidth={2} />
      <Line x1={96} y1={48} x2={96} y2={92} stroke={BODY} strokeWidth={3} />
      <Line x1={124} y1={48} x2={124} y2={92} stroke={BODY} strokeWidth={3} />
      {slash ? <Line x1={88} y1={94} x2={132} y2={46} stroke={BODY} strokeWidth={3} /> : null}
    </Frame>
  );
}

function Coil({ mark }: { mark?: string }) {
  return (
    <Frame>
      <Line x1={16} y1={70} x2={88} y2={70} stroke={WIRE} strokeWidth={2} />
      <Line x1={132} y1={70} x2={204} y2={70} stroke={WIRE} strokeWidth={2} />
      <Path d="M 96 44 Q 74 70 96 96" stroke={BODY} strokeWidth={3} fill="none" />
      <Path d="M 124 44 Q 146 70 124 96" stroke={BODY} strokeWidth={3} fill="none" />
      {mark ? <Label x={110} y={76} text={mark} fill={ACCENT} size={16} /> : null}
    </Frame>
  );
}

const ART: Record<ArtId, React.ReactNode> = {
  'contact-no': <Contact />,
  'contact-nf': <Contact slash />,
  coil: <Coil />,
  'coil-set': (
    <Coil mark="S" />
  ),
  ton: (
    <Frame>
      <Line x1={16} y1={70} x2={60} y2={70} stroke={WIRE} strokeWidth={2} />
      <Line x1={160} y1={70} x2={204} y2={70} stroke={WIRE} strokeWidth={2} />
      <Rect x={60} y={36} width={100} height={68} rx={6} stroke={BODY} strokeWidth={2.5} fill={C.cardAlt} />
      <Label x={110} y={62} text="TON" fill={ACCENT} size={16} />
      <Label x={72} y={86} text="PT" fill={C.dim} size={10} />
      <Line x1={88} y1={82} x2={116} y2={82} stroke={C.dim} strokeWidth={1.5} />
    </Frame>
  ),
  inductive: (
    <Frame>
      <Rect x={78} y={18} width={64} height={34} rx={4} stroke={BODY} strokeWidth={2.5} fill={C.cardAlt} />
      <Polygon points="110,24 126,35 110,46 94,35" stroke={ACCENT} strokeWidth={2.5} fill="none" />
      <Path d="M 82 62 Q 110 56 138 62" stroke={ACCENT} strokeWidth={1.5} strokeDasharray="4 4" fill="none" />
      <Path d="M 88 76 Q 110 71 132 76" stroke={ACCENT} strokeWidth={1.5} strokeDasharray="4 4" fill="none" />
      <Rect x={70} y={92} width={80} height={12} rx={2} stroke={WIRE} strokeWidth={2} fill="none" />
      <Label x={110} y={122} text="pièce métallique" />
    </Frame>
  ),
  photoelectric: (
    <Frame>
      <Rect x={30} y={52} width={26} height={36} rx={3} stroke={BODY} strokeWidth={2.5} fill={C.cardAlt} />
      <Rect x={164} y={52} width={26} height={36} rx={3} stroke={BODY} strokeWidth={2.5} fill={C.cardAlt} />
      <Label x={43} y={104} text="É" size={12} />
      <Label x={177} y={104} text="R" size={12} />
      <Line x1={56} y1={70} x2={164} y2={70} stroke={ACCENT} strokeWidth={2} strokeDasharray="5 4" />
    </Frame>
  ),
  pushbutton: (
    <Frame>
      <Circle cx={110} cy={46} r={20} stroke={C.ok} strokeWidth={3} fill={C.cardAlt} />
      <Line x1={110} y1={66} x2={110} y2={86} stroke={BODY} strokeWidth={3} />
      <Rect x={82} y={86} width={56} height={22} rx={3} stroke={BODY} strokeWidth={2.5} fill="none" />
      <Line x1={70} y1={97} x2={82} y2={97} stroke={WIRE} strokeWidth={2} />
      <Line x1={138} y1={97} x2={150} y2={97} stroke={WIRE} strokeWidth={2} />
      <Label x={110} y={128} text="retour auto" />
    </Frame>
  ),
  estop: (
    <Frame>
      <Circle cx={110} cy={64} r={44} stroke={C.warn} strokeWidth={4} fill="rgba(251,191,36,0.12)" />
      <Path d="M 76 74 L 144 74 L 128 50 L 92 50 Z" fill={C.danger} />
      <Circle cx={110} cy={44} r={16} fill={C.danger} />
      <Label x={110} y={124} text="coup de poing" fill={C.warn} />
    </Frame>
  ),
  motor: (
    <Frame>
      <Circle cx={110} cy={66} r={38} stroke={BODY} strokeWidth={3} fill={C.cardAlt} />
      <Label x={110} y={76} text="M" fill={ACCENT} size={30} />
      <Line x1={110} y1={28} x2={110} y2={12} stroke={WIRE} strokeWidth={2} />
      <Line x1={72} y1={66} x2={56} y2={66} stroke={WIRE} strokeWidth={2} />
      <Line x1={148} y1={66} x2={164} y2={66} stroke={WIRE} strokeWidth={2} />
    </Frame>
  ),
  valve: (
    <Frame>
      <Polygon points="60,84 100,64 100,104" fill={BODY} />
      <Polygon points="160,84 120,64 120,104" fill={BODY} />
      <Line x1={110} y1={60} x2={110} y2={40} stroke={BODY} strokeWidth={3} />
      <Rect x={94} y={18} width={32} height={22} rx={3} stroke={ACCENT} strokeWidth={2.5} fill="none" />
      <Line x1={100} y1={24} x2={120} y2={34} stroke={ACCENT} strokeWidth={2} />
      <Line x1={40} y1={84} x2={60} y2={84} stroke={WIRE} strokeWidth={2} />
      <Line x1={160} y1={84} x2={180} y2={84} stroke={WIRE} strokeWidth={2} />
      <Label x={110} y={128} text="solénoïde" />
    </Frame>
  ),
  tank: (
    <Frame>
      <Path d="M 70 20 L 70 112 L 150 112 L 150 20" stroke={BODY} strokeWidth={3} fill="none" />
      <Rect x={72} y={62} width={76} height={48} fill={C.water} opacity={0.55} />
      <Line x1={150} y1={40} x2={186} y2={40} stroke={WIRE} strokeWidth={1.5} strokeDasharray="3 3" />
      <Line x1={150} y1={70} x2={186} y2={70} stroke={WIRE} strokeWidth={1.5} strokeDasharray="3 3" />
      <Line x1={150} y1={98} x2={186} y2={98} stroke={WIRE} strokeWidth={1.5} strokeDasharray="3 3" />
      <Label x={198} y={44} text="BH" size={10} />
      <Label x={198} y={74} text="BM" size={10} />
      <Label x={198} y={102} text="BS" size={10} />
    </Frame>
  ),
  'traffic-light': (
    <Frame>
      <Rect x={84} y={12} width={52} height={116} rx={10} stroke={BODY} strokeWidth={3} fill={C.cardAlt} />
      <Circle cx={110} cy={38} r={13} fill={C.danger} />
      <Circle cx={110} cy={70} r={13} fill={C.warn} />
      <Circle cx={110} cy={102} r={13} fill={C.ok} />
    </Frame>
  ),
  barrier: (
    <Frame>
      <Rect x={100} y={44} width={14} height={82} rx={3} fill={BODY} />
      <Circle cx={107} cy={40} r={9} fill={C.cardAlt} stroke={BODY} strokeWidth={2.5} />
      <G transform="rotate(-22 107 40)">
        <Rect x={107} y={33} width={100} height={14} rx={4} fill={C.text} stroke={C.danger} strokeWidth={2} />
        <Rect x={122} y={33} width={18} height={14} fill={C.danger} />
        <Rect x={158} y={33} width={18} height={14} fill={C.danger} />
        <Rect x={194} y={33} width={13} height={14} fill={C.danger} />
      </G>
      <Label x={40} y={126} text="passage à niveau" />
    </Frame>
  ),
  'grafcet-step': (
    <Frame>
      <Rect x={85} y={10} width={50} height={22} rx={2} stroke={BODY} strokeWidth={2} fill="none" />
      <Label x={110} y={26} text="VANNE R" size={10} />
      <Line x1={110} y1={32} x2={110} y2={48} stroke={WIRE} strokeWidth={1.5} />
      <Rect x={90} y={48} width={40} height={40} rx={2} stroke={BODY} strokeWidth={3} fill={C.cardAlt} />
      <Label x={110} y={74} text="5" fill={ACCENT} size={18} />
      <Line x1={110} y1={88} x2={110} y2={106} stroke={WIRE} strokeWidth={1.5} />
      <Line x1={70} y1={97} x2={150} y2={97} stroke={WIRE} strokeWidth={1.5} />
      <Label x={110} y={92} text="—" size={10} fill={BODY} />
      <Label x={110} y={124} text="BH" fill={ACCENT} size={11} />
    </Frame>
  ),
  'pilot-light': (
    <Frame>
      <Circle cx={110} cy={66} r={36} stroke={BODY} strokeWidth={3} fill={C.cardAlt} />
      <Line x1={85} y1={41} x2={135} y2={91} stroke={ACCENT} strokeWidth={2.5} />
      <Line x1={135} y1={41} x2={85} y2={91} stroke={ACCENT} strokeWidth={2.5} />
      <Line x1={110} y1={102} x2={110} y2={122} stroke={WIRE} strokeWidth={2} />
    </Frame>
  ),
};

export function SymbolArt({ id }: { id: ArtId }) {
  return <>{ART[id]}</>;
}
