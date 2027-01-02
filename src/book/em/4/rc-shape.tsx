import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { capacitance, DIMS, MATERIALS, resistance, type Shape } from './rc-shape.math';

const SHAPES = [{ value: 'plate', label: '평행판' }, { value: 'coax', label: '동축 원통' }, { value: 'ground', label: '반구 접지극' }] as const;
const RHOS = [{ value: 0.5, label: 'ρ 절반' }, { value: 1, label: 'ρ 처음' }, { value: 2, label: 'ρ 두 배' }] as const;
/** 전기력선이자 전류선. 화살촉은 선의 가운데에 */
function Line({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const [mx, my] = [x1 + (x2 - x1) * 0.62, y1 + (y2 - y1) * 0.62];
  const l = Math.hypot(x2 - x1, y2 - y1);
  const [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l];
  // 짧은 선에서도 방향이 읽히게 몸통 없이 촉만 그린다
  const [bx, by] = [mx - ux * 4.5, my - uy * 4.5];
  return (
    <>
      <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke="var(--flow)" strokeWidth={1.4} fill="none" />
      <path d={`M${mx + ux * 4.5} ${my + uy * 4.5}L${bx - uy * 4} ${by + ux * 4}L${bx + uy * 4} ${by - ux * 4}Z`} fill="var(--flow)" />
    </>
  );
}
function Picture({ shape, g }: { shape: Shape; g: number }) {
  if (shape === 'plate') {
    const gap = g * 30;
    const [top, bottom] = [100 - gap / 2, 100 + gap / 2];
    return (
      <>
        <rect x={60} y={top} width={240} height={gap} fill="var(--muted)" fillOpacity={0.14} />
        {Array.from({ length: 9 }, (_, i) => <Line key={i} x1={76 + i * 26} y1={top} x2={76 + i * 26} y2={bottom} />)}
        <path d={`M60 ${top - 3}H300`} stroke="var(--pole-n)" strokeWidth={6} fill="none" />
        <path d={`M60 ${bottom + 3}H300`} stroke="var(--pole-s)" strokeWidth={6} fill="none" />
        <g fontSize="12" fill="var(--text)"><text x={310} y={top + 2}>+ 판</text><text x={310} y={bottom + 8}>− 판</text></g>
      </>
    );
  }
  if (shape === 'coax') {
    const [a, cx, cy] = [17, 150, 112];
    const b = a * g;
    return (
      <>
        <circle cx={cx} cy={cy} r={b} fill="var(--muted)" fillOpacity={0.14} stroke="var(--pole-s)" strokeWidth={4} />
        {Array.from({ length: 16 }, (_, i) => { const f = (i * Math.PI) / 8; return <Line key={i} x1={cx + a * Math.cos(f)} y1={cy + a * Math.sin(f)} x2={cx + (b - 2) * Math.cos(f)} y2={cy + (b - 2) * Math.sin(f)} />; })}
        <circle cx={cx} cy={cy} r={a} fill="var(--pole-n)" />
        <g fontSize="12" fill="var(--text)"><text x={272} y={60}>안 도체 +</text><text x={272} y={80}>바깥 도체 −</text><text x={272} y={100} fill="var(--muted)">단면</text></g>
      </>
    );
  }
  const [cx, cy, far] = [180, 66, 150];
  const a = g * 30;
  return (
    <>
      <rect x={20} y={cy} width={320} height={156} fill="var(--m-copper)" fillOpacity={0.12} />
      <path d={`M20 ${cy}H340`} stroke="var(--muted)" strokeWidth={1.6} fill="none" />
      {[0.5, 1.6, 2.7, 3.8, 4.9, 6, 7.1, 8.2, 9.3].map((n) => { const f = (n / 9.8) * Math.PI; return <Line key={n} x1={cx + a * Math.cos(f)} y1={cy + a * Math.sin(f)} x2={cx + far * Math.cos(f)} y2={cy + far * Math.sin(f)} />; })}
      <path d={`M${cx - a} ${cy}A${a} ${a} 0 0 0 ${cx + a} ${cy}Z`} fill="var(--pole-n)" />
      <g fontSize="12" fill="var(--text)"><text x={24} y={cy - 8}>땅 위(공기)</text><text x={24} y={cy + 150}>땅속</text><text x={cx} y={cy - 10} textAnchor="middle">반구 전극 +</text><text x={336} y={cy + 150} textAnchor="end" fill="var(--muted)">− 전극은 아주 먼 곳</text></g>
    </>
  );
}

/** 모양을 바꾸면 C 와 R 이 거꾸로 바뀌어 곱이 그대로이고, 저항률을 바꿀 때만 곱이 바뀐다 */
export default function RcShape() {
  const [shape, setShape] = useState<Shape>('plate');
  const [dims, setDims] = useState({ plate: DIMS.plate.base, coax: DIMS.coax.base, ground: DIMS.ground.base });
  const [m, setM] = useState(1);
  const d = DIMS[shape];
  const g = dims[shape];
  const [c, r] = [capacitance(shape, g), resistance(shape, g, m)];
  const [c0, r0] = [capacitance(shape, d.base), resistance(shape, d.base, 1)];
  const { ohm, second, note } = MATERIALS[shape];
  const bars = [
    { name: 'C', value: `${(c * 1e9).toPrecision(4)} nF`, k: c / c0 },
    { name: 'R', value: `${(r / ohm.size).toPrecision(4)} ${ohm.unit}`, k: r / r0 },
    { name: 'RC', value: `${((r * c) / second.size).toPrecision(second.digits)} ${second.unit}`, k: (r * c) / (r0 * c0) },
  ];
  return (
    <FigFrame title="같은 모양의 저항과 정전용량">
      {() => (
        <div className="fig-body">
          <Seg label="모양" options={SHAPES} value={shape} onChange={setShape} />
          <svg className="viz-svg" viewBox="0 0 360 228" role="img" aria-label="두 전극 사이의 전기력선이자 전류선">
            <Picture shape={shape} g={g} />
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 100" role="img" aria-label="처음 값에 견준 정전용량, 저항, 둘의 곱">
            <g fontSize="12" fill="var(--muted)"><text x={36} y={12}>처음(ρ와 치수)의 값을 1로</text><text x={36 + 40} y={96} textAnchor="middle">1</text></g>
            {bars.map((b, i) => (
              <g key={b.name} fontSize="14" fill="var(--text)">
                <text x={4} y={34 + i * 22}>{b.name}</text>
                <rect x={36} y={23 + i * 22} width={40 * b.k} height={13} fill={b.name === 'RC' ? 'var(--accent)' : 'var(--muted)'} />
                <text x={354} y={34 + i * 22} textAnchor="end">{b.value}</text>
              </g>
            ))}
            <path d="M76 20V84" stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" fill="none" />
          </svg>
          <Slider label={d.label} min={d.min} max={d.max} step={d.step} value={g} onChange={(v) => setDims({ ...dims, [shape]: v })} format={d.unit} />
          <Seg label="저항률" options={RHOS} value={m} onChange={setM} />
          <p className="fig-note">선은 전기력선이자 전류선이다. {note}</p>
        </div>
      )}
    </FigFrame>
  );
}
