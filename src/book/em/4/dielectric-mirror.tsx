import { useMemo, useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { dielectricImages } from './images.math';

export const RATIOS = [0.1, 0.25, 0.5, 1, 2, 4, 10, Infinity];
/** 화면: 경계는 y = BY, 실전하는 그 위 D 에 */
const [CX, BY, D, H] = [180, 146, 62, 284];
const R = 11;
type Spot = [number, number];

/** 실전하에서 각 a(위가 0, 시계 방향)로 나간 전기력선. 화면 좌표. 도체면에서 끝난다 */
export function fieldLine(ratio: number, a: number): Spot[] {
  const { q1 } = dielectricImages(ratio);
  let [x, y] = [R * Math.sin(a), D + R * Math.cos(a)]; // x 오른쪽, y 위(경계가 0)
  const out: Spot[] = [[CX + x, BY - y]];
  const field = (px: number, py: number): Spot => {
    // 위쪽: 실전하와 거울 자리의 q1. 아래쪽: 실전하 자리의 q2 하나라 곧은 선이다
    const list: [number, number][] = py >= 0 ? [[1, D], [q1, -D]] : [[1, D]];
    let [ex, ey] = [0, 0];
    for (const [q, at] of list) { const k = q / Math.hypot(px, py - at) ** 3; ex += k * px; ey += k * (py - at); }
    const n = Math.hypot(ex, ey) || 1;
    return [ex / n, ey / n];
  };
  for (let i = 0; i < 400; i++) {
    const [ex, ey] = field(x, y);
    const [mx, my] = field(x + 1.5 * ex, y + 1.5 * ey);
    const [nx, ny] = [x + 3 * mx, y + 3 * my];
    if (ratio === Infinity && ny <= 0) { out.push([CX + x + ((nx - x) * y) / (y - ny), BY]); break; }
    [x, y] = [nx, ny];
    out.push([CX + x, BY - y]);
    if (Math.abs(x) > 176 || BY - y < 6 || BY - y > H - 6) break;
  }
  return out;
}

function Line({ pts }: { pts: Spot[] }) {
  const i = Math.min(pts.length - 2, 16);
  const [a, b] = [pts[i], pts[i + 1]];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head = [0, 2.5, -2.5].map((da) => `${(b[0] + 5 * Math.cos(ang + da)).toFixed(1)},${(b[1] + 5 * Math.sin(ang + da)).toFixed(1)}`).join(' ');
  return (
    <g>
      <polyline points={pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} fill="none" stroke="var(--text)" strokeWidth={1} />
      {i > 2 && <polygon points={head} fill="var(--text)" />}
    </g>
  );
}

/** 전하를 Q 의 몇 배로 적는다 */
const times = (v: number) => (Math.abs(v) < 0.005 ? '0' : `${minus(v.toFixed(2))}Q`);

/** 유전율의 비를 바꾸면 영상전하의 부호와 선이 꺾이는 모양이 함께 바뀐다 */
export default function DielectricMirror() {
  const [at, setAt] = useState(5);
  const ratio = RATIOS[at];
  const metal = ratio === Infinity;
  const { q1, q2 } = dielectricImages(ratio);
  // 위(a=0)를 비켜 놓아 힘 화살표와 겹치지 않게 한다
  const lines = useMemo(() => Array.from({ length: 16 }, (_, i) => fieldLine(ratio, ((i + 0.5) * Math.PI) / 8)), [ratio]);
  const push = 46 * q1; // +면 위(밀림), −면 아래(끌림)
  const pull = q1 < -0.005 ? 'Q를 끌어당긴다(흡인력)' : q1 > 0.005 ? 'Q를 밀어낸다(반발력)' : 'Q가 받는 힘이 없다';
  const note = metal
    ? '아래가 도체면 Q′ = −Q다. 선은 면에 직각으로 닿아 끝나고, 도체 속에는 전계가 없다.'
    : ratio === 1 ? '두 유전율이 같으면 경계가 없는 것과 같다. 선은 모두 곧다.'
    : ratio > 1 ? '아래의 유전율이 크면 선이 아래로 끌려 휜다. 아래쪽 선은 Q 자리에서 곧게 뻗은 것처럼 보인다.'
    : '아래의 유전율이 작으면 선이 경계를 피해 휜다. Q′는 Q와 같은 부호라 밀어낸다.';
  return (
    <FigFrame title="유전체 앞의 점전하">
      {() => (
        <div className="fig-body">
          <p className="legend-row"><span><bdi>{htmlSub('경계 위: ε_1')}</bdi></span><span><bdi>{htmlSub(metal ? '경계 아래: 도체' : '경계 아래(칠한 쪽): ε_2')}</bdi></span></p>
          <svg className="viz-svg" viewBox={`0 0 360 ${H}`} role="img" aria-label="평평한 유전체 경계 위의 점전하에서 나온 전기력선과 거울 자리의 영상전하">
            <rect x={4} y={BY} width={352} height={H - BY - 2} fill={metal ? 'var(--m-steel)' : 'var(--accent)'} opacity={metal ? 0.45 : Math.min(0.2, 0.04 + 0.016 * ratio)} />
            <line x1={4} y1={BY} x2={356} y2={BY} stroke="var(--muted)" strokeWidth={1.6} />
            {lines.map((pts, i) => <Line key={i} pts={pts} />)}
            {Math.abs(q1) > 0.005 && <Arrow x1={CX} y1={BY - D + (q1 > 0 ? -R - 1 : R + 1)} x2={CX} y2={BY - D + (q1 > 0 ? -R - 1 - push : R + 1 - push)} color="var(--force)" width={3.5} />}
            <circle cx={CX} cy={BY - D} r={R} fill="var(--pole-n)" />
            <text className="on-fill" x={CX} y={BY - D + 4} fontSize="13" fontWeight={700} textAnchor="middle" fill="#fff">Q</text>
            {Math.abs(q1) > 0.005 && (
              <>
                <circle cx={CX} cy={BY + D} r={R} fill="var(--surface)" stroke={q1 > 0 ? 'var(--pole-n)' : 'var(--pole-s)'} strokeWidth={2} strokeDasharray="4 3" />
                <text x={CX} y={BY + D + 4} fontSize="12" textAnchor="middle" fill="var(--text)">Q′</text>
              </>
            )}
          </svg>
          <Slider label="ε_2 ÷ ε_1" min={0} max={RATIOS.length - 1} step={1} value={at} onChange={setAt} format={(i) => (RATIOS[i] === Infinity ? '도체' : `${RATIOS[i]}배`)} />
          <p className="fig-note">{`Q′ = ${times(q1)}${metal ? '' : `, Q″ = ${times(q2)}`}. ${pull}. ${note}`}</p>
          <p className="muted small">점선 원은 위쪽을 셈할 때만 두는 영상전하다. 분홍 화살표는 Q가 받는 힘이고 길이가 크기다.</p>
        </div>
      )}
    </FigFrame>
  );
}
