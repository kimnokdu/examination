import { useState } from 'react';
import { Figure } from './common/Figure';
import { Slider } from './common/Slider';
import { Arrow } from './common/Arrow';
import { useSyncedState } from './common/useSyncedState';
import { emph, f1, f2 } from './common/geom';
import type { VisualBaseProps } from './types';

type Props = VisualBaseProps & { mode?: 'wire' | 'solenoid' | 'parallelWires' | 'movingConductor' | string; r?: number };

const VIEW = '0 0 360 240';

/** 전류 단면 기호: 나오는 방향 ⊙, 들어가는 방향 ⊗ */
function Cur({ cx, cy, out, color = 'currentColor', r = 9 }: { cx: number; cy: number; out: boolean; color?: string; r?: number }) {
  const k = r * 0.6;
  return (
    <g stroke={color} fill="none" strokeWidth={1.8}>
      <circle cx={cx} cy={cy} r={r} />
      {out ? <circle cx={cx} cy={cy} r={2.4} fill={color} stroke="none" /> : (
        <g>
          <line x1={cx - k} y1={cy - k} x2={cx + k} y2={cy + k} />
          <line x1={cx - k} y1={cy + k} x2={cx + k} y2={cy - k} />
        </g>
      )}
    </g>
  );
}

function Tri({ x, y, ang, color, s = 6 }: { x: number; y: number; ang: number; color: string; s?: number }) {
  const p = (da: number) => `${(x + s * Math.cos(ang + da)).toFixed(1)},${(y + s * Math.sin(ang + da)).toFixed(1)}`;
  return <polygon points={`${p(0)} ${p(2.5)} ${p(-2.5)}`} fill={color} stroke="none" />;
}

function Wire({ r: rProp = 1, focus }: Props) {
  const [r, setR] = useSyncedState(rProp);
  const [out, setOut] = useState(true);
  const [cx, cy, U] = [180, 119, 36]; // U: r = 1 의 길이. 원도 U 마다 그려서 점이 r = 1, 2, 3 에서 원 위에 온다
  const F = emph(focus, 'field', 'var(--cc)', 1.6);
  const R = emph(focus, 'r', 'var(--pw)', 1.6);
  const s = out ? 1 : -1; // +1: 반시계(전류가 나올 때)
  const a = Math.PI / 4;
  // r 글자는 원과 원 사이의 가운데에 둔다
  const rx = cx + U * (Math.floor(r / 2) + 0.5);
  return (
    <Figure
      viewBox={VIEW}
      title="직선 전류 둘레의 자계"
      caption={`H = I/(2πr) · r = ${f1(r)} → H는 r = 1일 때의 ${f2(1 / r)}배 · 방향: 앙페르 오른나사`}
      controls={
        <>
          <div className="seg">
            <button type="button" aria-pressed={out} onClick={() => setOut(true)}>⊙ 나오는 전류</button>
            <button type="button" aria-pressed={!out} onClick={() => setOut(false)}>⊗ 들어가는 전류</button>
          </div>
          <Slider label="거리 r" min={0.5} max={3} step={0.1} value={r} onChange={setR} format={f1} />
        </>
      }
    >
      {[1, 2, 3].map((k) => {
        const R0 = k * U;
        const x = cx + R0 * Math.cos(a);
        const y = cy - R0 * Math.sin(a);
        return (
          <g key={k}>
            <circle cx={cx} cy={cy} r={R0} fill="none" stroke={F.color} strokeWidth={F.width} />
            <Tri x={x} y={y} ang={Math.atan2(-Math.cos(a) * s, -Math.sin(a) * s)} color={F.color} />
          </g>
        );
      })}
      <Cur cx={cx} cy={cy} out={out} color="var(--pw)" />
      <line x1={cx} y1={cy} x2={cx + U * r} y2={cy} stroke={R.color} strokeWidth={R.width} strokeDasharray="4 3" />
      <circle cx={cx + U * r} cy={cy} r={4} fill={R.color} stroke="none" />
      <text x={rx} y={cy + 16} fontSize="13" textAnchor="middle" fill={R.color}>r</text>
      <text x={cx} y={cy - 15} fontSize="13" textAnchor="middle" fill="var(--pw)">I</text>
    </Figure>
  );
}

function Solenoid({ focus }: Props) {
  const F = emph(focus, 'field', 'var(--cc)', 1.8);
  const xs = Array.from({ length: 6 }, (_, i) => 105 + i * 30);
  return (
    <Figure
      viewBox={VIEW}
      title="솔레노이드의 자계"
      caption="내부 H = nI (n: 1 m당 권수), 외부 ≈ 0"
    >
      <rect x={90} y={65} width={180} height={90} fill="none" stroke="var(--line)" strokeWidth={1} />
      {xs.map((x) => (
        <g key={x}>
          <Cur cx={x} cy={65} out color="var(--pw)" r={7} />
          <Cur cx={x} cy={155} out={false} color="var(--pw)" r={7} />
        </g>
      ))}
      {[95, 110, 125].map((y) => <Arrow key={y} x1={96} y1={y} x2={264} y2={y} color={F.color} width={F.width} head={8} />)}
      <path d="M272 100 C340 10 20 10 88 100" fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="5 4" />
      <path d="M272 120 C340 210 20 210 88 120" fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="5 4" />
      <Arrow x1={196} y1={32.5} x2={176} y2={32.5} color="var(--muted)" width={1.2} head={7} />
      <Arrow x1={196} y1={187.5} x2={176} y2={187.5} color="var(--muted)" width={1.2} head={7} />
      <text x={180} y={146} fontSize="11" textAnchor="middle" fill={F.color}>내부 H = nI</text>
      <text x={180} y={22} fontSize="11" textAnchor="middle" fill="var(--muted)">외부 귀환 자속(약함)</text>
    </Figure>
  );
}

function ParallelWires({ r: rProp = 1, focus }: Props) {
  const [r, setR] = useSyncedState(rProp);
  const [same, setSame] = useState(true);
  const cy = 110;
  const half = 30 * r;
  const [x1, x2] = [180 - half, 180 + half];
  const len = Math.max(8, Math.min(26, half - 5));
  const F = emph(focus, 'force', 'var(--ok)', 2.6);
  return (
    <Figure
      viewBox={VIEW}
      title="평행 도선 사이의 힘"
      caption={`F = 2I₁I₂/r ×10⁻⁷ N/m · ${same ? '같은 방향: 흡인력' : '반대 방향: 반발력'} · r = ${f1(r)}`}
      controls={
        <>
          <div className="seg">
            <button type="button" aria-pressed={same} onClick={() => setSame(true)}>같은 방향</button>
            <button type="button" aria-pressed={!same} onClick={() => setSame(false)}>반대 방향</button>
          </div>
          <Slider label="간격 r" min={0.5} max={3} step={0.1} value={r} onChange={setR} format={f1} />
        </>
      }
    >
      <Cur cx={x1} cy={cy} out color="var(--pw)" />
      <Cur cx={x2} cy={cy} out={same} color="var(--pw)" />
      <text x={x1} y={cy - 16} fontSize="12" textAnchor="middle" fill="var(--pw)">I₁</text>
      <text x={x2} y={cy - 16} fontSize="12" textAnchor="middle" fill="var(--pw)">I₂</text>
      {same ? (
        <g>
          <Arrow x1={x1} y1={cy + 36} x2={x1 + len} y2={cy + 36} color={F.color} width={F.width} head={8} />
          <Arrow x1={x2} y1={cy + 36} x2={x2 - len} y2={cy + 36} color={F.color} width={F.width} head={8} />
        </g>
      ) : (
        <g>
          <Arrow x1={x1} y1={cy + 36} x2={x1 - len} y2={cy + 36} color={F.color} width={F.width} head={8} />
          <Arrow x1={x2} y1={cy + 36} x2={x2 + len} y2={cy + 36} color={F.color} width={F.width} head={8} />
        </g>
      )}
      <text x={180} y={cy + 60} fontSize="12" textAnchor="middle" fill={F.color}>F</text>
      <line x1={x1} y1={cy - 34} x2={x2} y2={cy - 34} stroke="var(--muted)" strokeWidth={1.2} />
      <line x1={x1} y1={cy - 40} x2={x1} y2={cy - 28} stroke="var(--muted)" strokeWidth={1.2} />
      <line x1={x2} y1={cy - 40} x2={x2} y2={cy - 28} stroke="var(--muted)" strokeWidth={1.2} />
      <text x={180} y={cy - 40} fontSize="12" textAnchor="middle" fill="currentColor">r</text>
    </Figure>
  );
}

const B = 0.5;
const L = 0.4;

function MovingConductor({ focus }: Props) {
  const [v, setV] = useState(10);
  const e = B * L * v;
  const E = emph(focus, 'emf', 'var(--ok)', 2.4);
  const F = emph(focus, 'field', 'var(--muted)', 1);
  const [top, bot, bx] = [70, 170, 170];
  const cols = [90, 130, 210, 250, 290];
  return (
    <Figure
      viewBox={VIEW}
      title="자계 속을 움직이는 도체"
      caption={`e = Blv = ${B} × ${L} × ${v} = ${f2(e)} V (B = ${B} T, l = ${L} m 고정)`}
      controls={<Slider label="속도 v" min={0} max={20} step={1} value={v} onChange={setV} format={(x) => `${x} m/s`} />}
    >
      {cols.flatMap((x) => [95, 120, 145]
        .filter((y) => !(v > 0 && (x === 210 || x === 250) && y === 95)) // '유기전류 i' 글자 자리
        .map((y) => (
          <text key={`${x}-${y}`} x={x} y={y + 5} fontSize="14" textAnchor="middle" fill={F.color}>×</text>
        )))}
      <text x={320} y={62} fontSize="11" textAnchor="end" fill={F.color}>B (⊗)</text>
      <path d={`M${bx} ${top} H60 V${bot} H${bx}`} fill="none" stroke="var(--text)" strokeWidth={2} />
      <line x1={bx} y1={top} x2={320} y2={top} stroke="var(--text)" strokeWidth={2} />
      <line x1={bx} y1={bot} x2={320} y2={bot} stroke="var(--text)" strokeWidth={2} />
      <rect x={52} y={110} width={16} height={20} fill="var(--bg)" stroke="var(--text)" strokeWidth={1.5} />
      <text x={44} y={124} fontSize="11" textAnchor="end" fill="currentColor">R</text>
      <line x1={bx} y1={top} x2={bx} y2={bot} stroke="var(--cc)" strokeWidth={5} strokeLinecap="round" />
      <text x={bx + 8} y={bot + 16} fontSize="11" fill="var(--cc)">도체 막대</text>
      {v > 0 && (
        <g>
          <Arrow x1={bx + 6} y1={46} x2={bx + 6 + 4 * v} y2={46} color="var(--pw)" width={2.4} head={9} />
          <text x={bx + 6 + 4 * v + 6} y={50} fontSize="12" fill="var(--pw)">v</text>
          <Arrow x1={bx + 12} y1={bot - 14} x2={bx + 12} y2={top + 14} color={E.color} width={E.width} head={9} />
          <Arrow x1={140} y1={top + 11} x2={100} y2={top + 11} color={E.color} width={E.width} head={9} />
          <Arrow x1={100} y1={bot - 11} x2={140} y2={bot - 11} color={E.color} width={E.width} head={9} />
          <text x={bx + 20} y={top + 34} fontSize="12" fill={E.color}>유기전류 i</text>
        </g>
      )}
    </Figure>
  );
}

export default function MagneticField(props: Props) {
  switch (props.mode) {
    case 'solenoid': return <Solenoid {...props} />;
    case 'parallelWires': return <ParallelWires {...props} />;
    case 'movingConductor': return <MovingConductor {...props} />;
    default: return <Wire {...props} />;
  }
}
