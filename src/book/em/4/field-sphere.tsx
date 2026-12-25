import { useMemo, useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { lineHeight, sphereInField } from './images.math';

export const RATIOS = [0.1, 0.25, 0.5, 1, 2, 4, 10, Infinity];
/** 구의 반지름(px)과 가운데 */
const [A, CX, CY] = [56, 180, 110];
/** 멀리서 축에서 떨어진 거리(반지름을 1 로) */
const SEEDS = [-1.75, -1.45, -1.15, -0.85, -0.55, -0.25, 0.25, 0.55, 0.85, 1.15, 1.45, 1.75];
const END = 3.1;

/** 전속선 하나의 조각들. 도체구에서는 겉면에서 끊긴다 */
export function fluxLine(ratio: number, h: number): [number, number][][] {
  const zs = Array.from({ length: 249 }, (_, i) => -END + (i * 2 * END) / 248);
  const pts = zs.map((z) => [z, Math.sign(h) * lineHeight(ratio, Math.abs(h), z)] as [number, number]);
  if (ratio !== Infinity) return [pts];
  const cut: [number, number][][] = [[]];
  for (const [z, y] of pts) {
    if (Math.hypot(z, y) <= 1.002) { if (cut[cut.length - 1].length) cut.push([]); } else cut[cut.length - 1].push([z, y]);
  }
  return cut.filter((l) => l.length > 1);
}

const sx = (z: number) => CX + A * z;
const sy = (y: number) => CY - A * y;
const times = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2));

/** 구의 유전율을 바꾸면 전속선이 모이거나 비켜 가고, 안의 전계는 거꾸로 약해지거나 세진다 */
export default function FieldSphere() {
  const [at, setAt] = useState(5);
  const ratio = RATIOS[at];
  const metal = ratio === Infinity;
  const { e, d } = sphereInField(ratio);
  const lines = useMemo(() => SEEDS.flatMap((h) => fluxLine(ratio, h)), [ratio]);
  const note = metal ? '도체구: 전속선은 겉면에 직각으로 들어가고 다시 나온다. 안에는 전계가 없다.'
    : ratio > 1 ? '구의 유전율이 크다: 전속선이 구로 모인다. 그런데 안의 전계는 바깥보다 약하다.'
    : ratio < 1 ? '구의 유전율이 작다: 전속선이 구를 비켜 간다. 안의 전계는 바깥보다 세다.'
    : '유전율이 같으면 구는 없는 것과 같다.';
  const bar = (y: number, label: string, v: number, color: string) => (
    <g>
      <text x={104} y={y + 4} fontSize="13" textAnchor="end" fill="var(--text)">{label}</text>
      {v > 0 ? <rect x={112} y={y - 6} width={v * 60} height={12} fill={color} /> : null}
      <text x={118 + v * 60} y={y + 4} fontSize="13" fill="var(--text)">{`${times(v)}배`}</text>
    </g>
  );
  return (
    <FigFrame title="평등 전계 속의 구">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 232" role="img" aria-label="왼쪽에서 오른쪽으로 가는 평등 전계 속에 놓은 구를 지나는 전속선">
            <circle cx={CX} cy={CY} r={A} fill={metal ? 'var(--m-steel)' : 'var(--accent)'} opacity={metal ? 0.6 : Math.min(0.28, 0.05 + 0.025 * ratio)} />
            <circle cx={CX} cy={CY} r={A} fill="none" stroke="var(--muted)" strokeWidth={1.6} />
            {lines.map((l, i) => (
              <g key={i}>
                <polyline points={l.map(([z, y]) => `${sx(z).toFixed(1)},${sy(y).toFixed(1)}`).join(' ')} fill="none" stroke="var(--text)" strokeWidth={1.1} />
              </g>
            ))}
            {SEEDS.map((h) => { const x = sx(-2.6); const y = sy(Math.sign(h) * lineHeight(ratio, Math.abs(h), -2.6)); return <polygon key={h} points={`${x + 4},${y} ${x - 4},${y - 4} ${x - 4},${y + 4}`} fill="var(--text)" />; })}
            <Arrow x1={14} y1={224} x2={62} y2={224} color="var(--text)" width={2.5} />
            <text x={70} y={228} fontSize="13" fill="var(--text)">E₀ 방향</text>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 66" role="img" aria-label="구 안의 전계와 전속밀도를 바깥 멀리의 값과 견준 막대">
            {bar(18, '안의 전계 E', e, 'var(--ph-a)')}
            {bar(46, '안의 전속밀도 D', metal ? 0 : d, 'var(--ph-b)')}
          </svg>
          <Slider label="구 ÷ 둘레" min={0} max={RATIOS.length - 1} step={1} value={at} onChange={setAt} format={(i) => (RATIOS[i] === Infinity ? '도체' : `ε ${RATIOS[i]}배`)} />
          <p className="fig-note">{note}</p>
          <p className="muted small">막대는 멀리 있는 곳의 값을 1로 했다. 선의 굽은 모양은 식 그대로다. 선 사이가 좁을수록 전속밀도가 크지만, 좁아진 비율이 값의 비와 같지는 않다.</p>
        </div>
      )}
    </FigFrame>
  );
}
