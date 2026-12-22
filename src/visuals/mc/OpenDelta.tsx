import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Seg } from '../common/Seg';
import { HBar } from '../common/HBar';
import { useSyncedState } from '../common/useSyncedState';
import { emph } from '../common/geom';
import { openDeltaPower } from '../math/machine';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { p1?: number; mode?: 'V' | 'delta' | string };
type Pt = [number, number];

const A: Pt = [180, 24];
const B: Pt = [112, 122];
const C: Pt = [248, 122];
const num = (v: number) => String(Math.round(v * 10) / 10);

/** 두 꼭짓점 사이의 선 가운데에 코일(반원 넷) */
function Winding({ from, to, color, width }: { from: Pt; to: Pt; color: string; width: number }) {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [ux, uy] = [(to[0] - from[0]) / len, (to[1] - from[1]) / len];
  const at = (d: number) => `${(from[0] + ux * d).toFixed(1)} ${(from[1] + uy * d).toFixed(1)}`;
  const start = len / 2 - 24;
  const loops = [1, 2, 3, 4].map((k) => `A6 6 0 0 1 ${at(start + 12 * k)}`).join(' ');
  return <path d={`M${at(0)} L${at(start)} ${loops} L${at(len)}`} fill="none" stroke={color} strokeWidth={width} />;
}

export default function OpenDelta({ p1: p1Prop = 100, mode: modeProp = 'V', focus }: Props) {
  const [mode, setMode] = useSyncedState<'V' | 'delta'>(modeProp === 'delta' ? 'delta' : 'V');
  const [p1, setP1] = useSyncedState(p1Prop);
  const v = mode === 'V';
  const sound = emph(focus, 'V', 'currentColor', 1.8);
  const txt = `${num(p1)} kVA`;
  const bars = [
    { key: 'delta', name: 'Δ결선(3대)', value: 3 * p1, color: 'var(--muted)' },
    { key: 'sum2', name: '2대 용량 합', value: 2 * p1, color: 'var(--warn)' },
    { key: 'V', name: 'V결선 출력', value: openDeltaPower(p1), color: 'var(--ok)' },
  ];
  return (
    <Figure
      viewBox="0 0 360 260"
      title="Δ결선과 V결선의 출력"
      caption={v
        ? `V결선 √3 × ${num(p1)} = ${num(openDeltaPower(p1))} kVA · 이용률 ${num(openDeltaPower(p1))}/${num(2 * p1)} = 86.6% · 출력비 ${num(openDeltaPower(p1))}/${num(3 * p1)} = 57.7%`
        : `Δ결선 3 × ${num(p1)} = ${num(3 * p1)} kVA`}
      controls={
        <>
          <Seg label="결선" options={[{ value: 'V', label: 'V결선' }, { value: 'delta', label: 'Δ결선' }]} value={mode} onChange={setMode} />
          <Slider label="1대 용량" min={50} max={200} step={10} value={p1} onChange={setP1} format={(x) => `${x} kVA`} />
        </>
      }
    >
      <Winding from={B} to={A} color={sound.color} width={sound.width} />
      <Winding from={A} to={C} color={sound.color} width={sound.width} />
      {v
        ? <line x1={C[0]} y1={C[1]} x2={B[0]} y2={B[1]} stroke="var(--muted)" strokeWidth={1.6} strokeDasharray="6 5" />
        : <Winding from={C} to={B} color={sound.color} width={sound.width} />}
      {[A, B, C].map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r={3.5} fill="currentColor" stroke="none" />)}
      <text x={130} y={68} fontSize="12" textAnchor="end">{txt}</text>
      <text x={230} y={68} fontSize="12">{txt}</text>
      {v
        ? <text x={180} y={140} fontSize="12" textAnchor="middle" fill="var(--muted)">고장</text>
        : <text x={180} y={146} fontSize="12" textAnchor="middle">{txt}</text>}
      {bars.map((b, i) => {
        const y = 164 + i * 31;
        const w = (b.value / (3 * p1)) * 200;
        const on = isFocus(focus, b.key);
        return (
          <g key={b.key}>
            <HBar x={94} y={y} h={18} name={b.name} value={`${num(b.value)} kVA`} width={w} color={b.color} />
            {on && <rect x={91} y={y - 3} width={w + 6} height={24} rx={3} fill="none" stroke="var(--accent)" strokeWidth={3} />}
          </g>
        );
      })}
    </Figure>
  );
}
