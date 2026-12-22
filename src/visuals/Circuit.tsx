import type { ReactNode } from 'react';
import { Figure } from './common/Figure';
import { Arrow } from './common/Arrow';
import { emph } from './common/geom';
import { svgSub } from './common/sub';
import type { VisualBaseProps } from './types';

export type CircuitTemplate = 'rlcSeries' | 'rlcParallel' | 'transformerEq' | 'wyeDelta' | 'dcShunt' | 'rlStep';
type Props = VisualBaseProps & { template?: CircuitTemplate | string };
type Pt = [number, number];

const WIRE = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5 } as const;

function Wire({ pts, color, width }: { pts: Pt[]; color?: string; width?: number }) {
  return <polyline {...WIRE} stroke={color ?? WIRE.stroke} strokeWidth={width ?? WIRE.strokeWidth} points={pts.map((p) => p.join(',')).join(' ')} />;
}

/** 소자 공통: (x,y)에서 시작해 rot도 방향(0=오른쪽, 90=아래)으로 len 만큼 그린다. */
function Part({ id, focus, x, y, rot = 0, children, label, lx, ly, anchor = 'middle' }: {
  id: string; focus?: string[]; x: number; y: number; rot?: number; children: ReactNode;
  label?: string; lx?: number; ly?: number; anchor?: 'start' | 'middle' | 'end';
}) {
  const e = emph(focus, id, 'currentColor', 1.8);
  return (
    <g>
      <g transform={`translate(${x} ${y}) rotate(${rot})`} fill="none" stroke={e.color} strokeWidth={e.width}>
        {children}
      </g>
      {label && <text x={lx} y={ly} textAnchor={anchor} fill={e.color} stroke="none" fontSize="12">{svgSub(label)}</text>}
    </g>
  );
}

type SymProps = { id: string; focus?: string[]; x: number; y: number; rot?: number; len?: number; label?: string; lx?: number; ly?: number; anchor?: 'start' | 'middle' | 'end' };

function Resistor({ len = 50, ...p }: SymProps) {
  const n = 6;
  const w = (len - 16) / n;
  const pts: Pt[] = [[0, 0], [8, 0]];
  for (let i = 0; i < n; i++) pts.push([8 + w * (i + 0.5), i % 2 === 0 ? -7 : 7]);
  pts.push([len - 8, 0], [len, 0]);
  return <Part {...p}><polyline points={pts.map((q) => q.join(',')).join(' ')} /></Part>;
}

function Inductor({ len = 50, ...p }: SymProps) {
  const w = (len - 16) / 4;
  let d = 'M0 0 L8 0';
  for (let i = 0; i < 4; i++) d += ` a${w / 2} ${w / 2} 0 0 1 ${w} 0`;
  d += ` L${len} 0`;
  return <Part {...p}><path d={d} /></Part>;
}

function Capacitor({ len = 50, ...p }: SymProps) {
  const c = len / 2;
  return (
    <Part {...p}>
      <path d={`M0 0 L${c - 3} 0 M${c - 3} -10 L${c - 3} 10 M${c + 3} -10 L${c + 3} 10 M${c + 3} 0 L${len} 0`} />
    </Part>
  );
}

function Source({ id, focus, x, y, kind = 'ac' }: { id: string; focus?: string[]; x: number; y: number; kind?: 'ac' | 'dc' }) {
  const e = emph(focus, id, 'currentColor', 1.8);
  return (
    <g stroke={e.color} strokeWidth={e.width} fill="none">
      <circle cx={x} cy={y} r={14} />
      <text x={x} y={y + 5} textAnchor="middle" fontSize="15" fill={e.color} stroke="none">{kind === 'ac' ? '~' : '+'}</text>
    </g>
  );
}

function Dot({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r={2.5} />;
}

function Txt({ x, y, children, anchor = 'middle', size = 12 }: { x: number; y: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end'; size?: number }) {
  return <text x={x} y={y} textAnchor={anchor} fontSize={size}>{children}</text>;
}

const VIEW = '0 0 360 200';

function RlcSeries({ focus }: Props) {
  return (
    <Figure viewBox={VIEW} title="RLC 직렬회로" caption="Z = R + j(X_L − X_C), 전류 I는 모든 소자에 공통">
      <Wire pts={[[40, 86], [40, 40], [90, 40]]} />
      <Wire pts={[[140, 40], [170, 40]]} />
      <Wire pts={[[230, 40], [320, 40], [320, 80]]} />
      <Wire pts={[[320, 120], [320, 160], [40, 160], [40, 114]]} />
      <Source id="source" focus={focus} x={40} y={100} />
      <Resistor id="R" focus={focus} x={90} y={40} len={50} label="R" lx={115} ly={28} />
      <Inductor id="L" focus={focus} x={170} y={40} len={60} label="L" lx={200} ly={28} />
      <Capacitor id="C" focus={focus} x={320} y={80} rot={90} len={40} label="C" lx={338} ly={104} />
    </Figure>
  );
}

function RlcParallel({ focus }: Props) {
  return (
    <Figure viewBox={VIEW} title="RLC 병렬회로" caption="Y = 1/R + j(ωC − 1/ωL), 전압 V는 모든 가지에 공통">
      <Wire pts={[[40, 86], [40, 40], [280, 40]]} />
      <Wire pts={[[40, 114], [40, 160], [280, 160]]} />
      {[120, 200, 280].map((x) => (
        <g key={x}>
          <Wire pts={[[x, 40], [x, 75]]} />
          <Wire pts={[[x, 125], [x, 160]]} />
          {x !== 280 && <><Dot x={x} y={40} /><Dot x={x} y={160} /></>}
        </g>
      ))}
      <Source id="source" focus={focus} x={40} y={100} />
      <Resistor id="R" focus={focus} x={120} y={75} rot={90} len={50} label="R" lx={134} ly={104} anchor="start" />
      <Inductor id="L" focus={focus} x={200} y={75} rot={90} len={50} label="L" lx={214} ly={104} anchor="start" />
      <Capacitor id="C" focus={focus} x={280} y={75} rot={90} len={50} label="C" lx={294} ly={104} anchor="start" />
    </Figure>
  );
}

function TransformerEq({ focus }: Props) {
  return (
    <Figure viewBox={VIEW} title="변압기 등가회로" caption="2차 값을 1차로 환산: r₂′ = a²r₂, x₂′ = a²x₂ (a = 권수비)">
      <Wire pts={[[16, 50], [28, 50]]} />
      <Wire pts={[[64, 50], [76, 50]]} />
      <Wire pts={[[112, 50], [168, 50]]} />
      <Wire pts={[[204, 50], [216, 50]]} />
      <Wire pts={[[252, 50], [300, 50], [300, 70]]} />
      <Wire pts={[[300, 130], [300, 150], [16, 150]]} />
      <Wire pts={[[122, 50], [122, 70]]} />
      <Wire pts={[[122, 130], [122, 150]]} />
      <Wire pts={[[156, 50], [156, 70]]} />
      <Wire pts={[[156, 130], [156, 150]]} />
      <Dot x={122} y={50} /><Dot x={156} y={50} /><Dot x={122} y={150} /><Dot x={156} y={150} />
      <circle cx={16} cy={50} r={3} fill="none" stroke="currentColor" />
      <circle cx={16} cy={150} r={3} fill="none" stroke="currentColor" />
      <Txt x={8} y={104} anchor="start" size={11}>V₁</Txt>
      <Resistor id="r1" focus={focus} x={28} y={50} len={36} label="r₁" lx={46} ly={36} />
      <Inductor id="x1" focus={focus} x={76} y={50} len={36} label="x₁" lx={94} ly={36} />
      <Resistor id="g0" focus={focus} x={122} y={70} rot={90} len={60} label="g₀" lx={114} ly={104} anchor="end" />
      <Inductor id="b0" focus={focus} x={156} y={70} rot={90} len={60} label="b₀" lx={164} ly={104} anchor="start" />
      <Resistor id="r2" focus={focus} x={168} y={50} len={36} label="a²r₂" lx={186} ly={36} />
      <Inductor id="x2" focus={focus} x={216} y={50} len={36} label="a²x₂" lx={234} ly={36} />
      <Resistor id="load" focus={focus} x={300} y={70} rot={90} len={60} label="부하" lx={312} ly={104} anchor="start" />
      <Txt x={139} y={176} size={11}>여자 어드미턴스 (g₀, b₀)</Txt>
    </Figure>
  );
}

function WyeDelta({ focus }: Props) {
  const y = emph(focus, 'Y', 'currentColor');
  const d = emph(focus, 'D', 'currentColor');
  const N: Pt = [90, 115];
  const a: Pt = [90, 55];
  const b: Pt = [38, 145];
  const c: Pt = [142, 145];
  const A: Pt = [270, 55];
  const B: Pt = [220, 145];
  const C: Pt = [320, 145];
  return (
    <Figure viewBox={VIEW} title="Y-Δ 결선" caption="Y: V_L = √3·V_p, I_L = I_p  ·  Δ: V_L = V_p, I_L = √3·I_p">
      <g stroke={y.color} strokeWidth={y.width} fill="none">
        <Wire pts={[N, a]} color={y.color} width={y.width} />
        <Wire pts={[N, b]} color={y.color} width={y.width} />
        <Wire pts={[N, c]} color={y.color} width={y.width} />
        <path d="M90 55 L90 38 M38 145 L26 158 M142 145 L154 158" />
      </g>
      <line x1={b[0]} y1={b[1] + 14} x2={c[0]} y2={c[1] + 14} stroke={y.color} strokeWidth={1.5} strokeDasharray="4 3" />
      <text x={90} y={14} textAnchor="middle" fill={y.color}>Y결선</text>
      <text x={98} y={90} fontSize="12" fill={y.color}>{svgSub('V_p')}</text>
      <text x={90} y={186} textAnchor="middle" fontSize="12" fill={y.color}>{svgSub('V_L = √3V_p')}</text>
      <g stroke={d.color} strokeWidth={d.width} fill="none">
        <polygon points={[A, B, C].map((q) => q.join(',')).join(' ')} />
        <path d="M270 55 L270 38 M220 145 L208 158 M320 145 L332 158" />
      </g>
      <text x={270} y={14} textAnchor="middle" fill={d.color}>Δ결선</text>
      <text x={232} y={92} fontSize="12" textAnchor="end" fill={d.color}>{svgSub('I_p')}</text>
      <text x={278} y={40} fontSize="12" fill={d.color}>{svgSub('I_L = √3I_p')}</text>
      <Arrow x1={238} y1={116} x2={252} y2={88} color={d.color} width={1.5} />
      <Txt x={270} y={186}>{svgSub('V_p = V_L')}</Txt>
    </Figure>
  );
}

function DcShunt({ focus }: Props) {
  const arm = emph(focus, 'armature', 'currentColor', 1.8);
  return (
    <Figure viewBox={VIEW} title="직류 분권전동기" caption="I = I_a + I_f, 역기전력 E_a = V − I_a·R_a">
      <Wire pts={[[30, 40], [260, 40]]} />
      <Wire pts={[[30, 160], [260, 160]]} />
      <Wire pts={[[150, 40], [150, 55]]} />
      <Wire pts={[[150, 95], [150, 100]]} />
      <Wire pts={[[150, 136], [150, 160]]} />
      <Wire pts={[[260, 40], [260, 70]]} />
      <Wire pts={[[260, 130], [260, 160]]} />
      <Dot x={150} y={40} /><Dot x={150} y={160} />
      <Arrow x1={30} y1={160} x2={30} y2={44} color="var(--cc)" width={1.8} />
      <Txt x={22} y={104} anchor="end">V</Txt>
      <Resistor id="Ra" focus={focus} x={150} y={55} rot={90} len={40} label="R_a" lx={136} ly={80} anchor="end" />
      <g stroke={arm.color} strokeWidth={arm.width} fill="none">
        <circle cx={150} cy={118} r={18} />
        <text x={150} y={123} textAnchor="middle" fontSize="14" fill={arm.color} stroke="none">A</text>
      </g>
      <Resistor id="Rf" focus={focus} x={260} y={70} rot={90} len={60} label="R_f (분권 계자)" lx={248} ly={104} anchor="end" />
      <Arrow x1={50} y1={40} x2={96} y2={40} color="var(--pw)" width={1.8} />
      <Txt x={72} y={30}>I</Txt>
      <Arrow x1={166} y1={46} x2={166} y2={84} color="var(--pw)" width={1.8} />
      <Txt x={176} y={70} anchor="start">{svgSub('I_a')}</Txt>
      <Arrow x1={278} y1={46} x2={278} y2={84} color="var(--pw)" width={1.8} />
      <Txt x={288} y={70} anchor="start">{svgSub('I_f')}</Txt>
    </Figure>
  );
}

function RlStep({ focus }: Props) {
  const sw = emph(focus, 'switch', 'currentColor', 1.8);
  return (
    <Figure viewBox={VIEW} title="RL 직렬회로" caption="i(t) = (E/R)(1 − e^(−t/τ)), 시정수 τ = L/R">
      <Wire pts={[[40, 86], [40, 40], [80, 40]]} />
      <Wire pts={[[120, 40], [150, 40]]} />
      <Wire pts={[[210, 40], [320, 40], [320, 70]]} />
      <Wire pts={[[320, 130], [320, 160], [40, 160], [40, 114]]} />
      <Source id="source" focus={focus} x={40} y={100} kind="dc" />
      <Txt x={22} y={104} anchor="end">E</Txt>
      <g fill="none" stroke={sw.color} strokeWidth={sw.width}>
        <path d="M80 40 L118 22" />
        <circle cx={80} cy={40} r={2.5} />
        <circle cx={120} cy={40} r={2.5} />
      </g>
      <Txt x={100} y={14}>S</Txt>
      <Resistor id="R" focus={focus} x={150} y={40} len={60} label="R" lx={180} ly={28} />
      <Inductor id="L" focus={focus} x={320} y={70} rot={90} len={60} label="L" lx={306} ly={104} anchor="end" />
      <Txt x={180} y={108} size={15}>τ = L/R</Txt>
    </Figure>
  );
}

export default function Circuit({ template, ...rest }: Props) {
  switch (template) {
    case 'rlcParallel': return <RlcParallel {...rest} />;
    case 'transformerEq': return <TransformerEq {...rest} />;
    case 'wyeDelta': return <WyeDelta {...rest} />;
    case 'dcShunt': return <DcShunt {...rest} />;
    case 'rlStep': return <RlStep {...rest} />;
    default: return <RlcSeries {...rest} />;
  }
}
