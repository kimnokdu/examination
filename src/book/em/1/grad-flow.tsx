import { useRef, useState } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { age, contour, DROPS, grad, height, reach, slide, SPRINGS } from './grad-flow.math';

const [OX, OY, U] = [180, 135, 52];
const px = (x: number) => OX + U * x;
const py = (y: number) => OY - U * y;
/** 기울기 1 을 그리는 길이(픽셀) */
const PUSH = 9;
const TIMES = SPRINGS.map(([x, y]) => reach(x, y));
const SPAN = Math.max(...TIMES);
const PERIOD = 6;

function Drops({ clock }: { clock: Clock }) {
  useTime(clock);
  return (
    <g fill="var(--flow)">
      {SPRINGS.flatMap(([x0, y0], i) => Array.from({ length: DROPS }, (_, k) => {
        const t = age(clock.phase, k, (i % 3) / 12, SPAN, TIMES[i]);
        if (t === null) return null;
        const [x, y] = slide(x0, y0, t);
        return <circle key={`${i}-${k}`} cx={px(x)} cy={py(y)} r={3.2} />;
      }))}
    </g>
  );
}

const num = (v: number) => minus(String(Math.round(v * 100) / 100 || 0));

/** 물은 높이가 같은 선에 직각으로 흘러내린다. 기울기 벡터는 그 반대쪽, 곧 가장 가파른 오르막을 가리킨다 */
export default function GradFlow() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const [x, setX] = useState(1);
  const [y, setY] = useState(0.5);
  const [gx, gy] = grad(x, y);
  const c = x * x + 2 * y * y;
  const len = Math.hypot(gx, gy);
  return (
    <FigFrame title="언덕을 흐르는 물과 기울기" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 270" role="img" aria-label="위에서 본 언덕. 타원 모양의 같은 높이 선과, 선을 직각으로 건너 흘러내리는 물방울">
            {[1, 3, 6, 9].map((v) => { const [a, b] = contour(v); return <ellipse key={v} cx={OX} cy={OY} rx={U * a} ry={U * b} fill="none" stroke="var(--line)" strokeWidth={1.6} />; })}
            <text x={px(-3) - 3} y={OY + 4} fontSize="12" textAnchor="end" fill="var(--muted)">3 m</text>
            <Drops clock={clock} />
            {c > 0 && <ellipse cx={OX} cy={OY} rx={U * Math.sqrt(c)} ry={U * Math.sqrt(c / 2)} fill="none" stroke="var(--text)" strokeWidth={1.2} strokeDasharray="4 3" />}
            {len > 0 && <Arrow x1={px(x)} y1={py(y)} x2={px(x) + PUSH * gx} y2={py(y) - PUSH * gy} color="var(--ph-a)" width={3} />}
            {len > 0 && <Arrow x1={px(x)} y1={py(y)} x2={px(x) - PUSH * gx} y2={py(y) + PUSH * gy} color="var(--ph-c)" width={2} dashed />}
            <circle cx={px(x)} cy={py(y)} r={5} fill="var(--text)" />
          </svg>
          <p className="legend-row">
            <span><i style={{ background: 'var(--ph-a)' }} />grad h(실선, 오르막)</span>
            <span><i className="dash" style={{ background: 'var(--ph-c)' }} />−grad h(점선, 내리막)</span>
          </p>
          <p className="fig-note" style={{ minHeight: '3.2em' }}>
            높이 {num(height(x, y))} m. {len > 0
              ? <>grad h = ({num(gx)}, {num(gy)}), 크기 <strong>{num(len)}</strong>. 두 화살표는 굵은 점이 놓인 같은 높이 선(점선)에 직각이다.</>
              : <>꼭대기다. 어느 쪽으로도 기울지 않아 grad h = <strong>0</strong>이다.</>}
          </p>
          <TimeBar clock={clock} format={(q) => `${(q * PERIOD).toFixed(1)}초`} />
          <Slider label="점의 x [m]" min={-2} max={2} step={0.25} value={x} onChange={setX} format={num} />
          <Slider label="점의 y [m]" min={-1.5} max={1.5} step={0.25} value={y} onChange={setY} format={num} />
        </div>
      )}
    </FigFrame>
  );
}
