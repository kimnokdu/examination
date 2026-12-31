import { useState } from 'react';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { axisVolt, solid } from './double-layer.math';

const [CX, CY, SPAN] = [180, 82, 2.5];
const s = makeScale({ x0: 44, x1: 340, y0: 24, y1: 120 }, [-SPAN, SPAN], [-0.6, 0.6]);
const fix = (v: number) => minus((Math.abs(v) < 0.005 ? 0 : v).toFixed(2));
/** 거리와 반지름을 함께 담는 배율. 판이 크면 그림 전체를 줄인다 */
const unit = (a: number) => Math.min(58, 64 / a);

/** 판을 지날 때 전위가 M_s/ε0 만큼 뛰고, 판이 크면 양쪽이 ±M_s/2ε0 로 고르다 */
export default function DoubleLayer() {
  const [x, setX] = useState(0.75);
  const [a, setA] = useState(1);
  const u = unit(a);
  const px = CX + x * u;
  const half = a * u;
  const w = solid(x, a);
  const v = axisVolt(x, a);
  const out = Math.abs(px - CX) > 176;
  const curve = (from: number, to: number) => s.path((t) => axisVolt(t, a), from, to, 120);
  return (
    <FigFrame title="원판 이중층의 축 위 전위">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 166" role="img" aria-label="원판 이중층의 단면과 점 P에서 본 입체각">
            <path d={`M4 ${CY}H356`} stroke="var(--line)" />
            {!out && <path d={`M${px} ${CY}L${CX} ${CY - half}V${CY + half}Z`} fill="var(--accent)" fillOpacity={0.14} stroke="var(--accent)" strokeDasharray="4 3" />}
            <path d={`M${CX - 3} ${CY - half}V${CY + half}`} stroke="var(--pole-s)" strokeWidth={5} />
            <path d={`M${CX + 3} ${CY - half}V${CY + half}`} stroke="var(--pole-n)" strokeWidth={5} />
            {!out && <circle cx={px} cy={CY} r={4.5} fill="var(--text)" />}
            <g fontSize="12">
              <text x={CX - 12} y={14} textAnchor="end" fill="var(--pole-s)">− 면</text>
              <text x={CX + 12} y={14} fill="var(--pole-n)">+ 면</text>
              {!out && <text x={px + (x < 0 ? -8 : 8)} y={CY - 6} textAnchor={x < 0 ? 'end' : 'start'} fill="var(--text)">P</text>}
              <text x={8} y={160} fill="var(--muted)">{`입체각 Ω = ${(w / Math.PI).toFixed(2)}π sr`}</text>
              <text x={352} y={160} textAnchor="end" fill="var(--text)" fontWeight={700}>{svgSub(`V = ${fix(v)} M_s/ε_0`)}</text>
            </g>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 156" role="img" aria-label="축 위 거리에 따른 전위">
            <Axes s={s} xTicks={[-2, -1, 0, 1, 2]} yTicks={[-0.5, 0, 0.5]} yLabel="전위 V (M_s/ε_0 가 1)" xLabel="판에서 잰 거리 x (+ 면 쪽이 +)" />
            <path d={`M${s.x(-SPAN)} ${s.y(0.5)}H${s.x(SPAN)}M${s.x(-SPAN)} ${s.y(-0.5)}H${s.x(SPAN)}`} stroke="var(--muted)" strokeWidth={1} strokeDasharray="5 4" fill="none" />
            <path d={curve(-SPAN, -1e-6)} fill="none" stroke="var(--accent)" strokeWidth={2.6} />
            <path d={curve(1e-6, SPAN)} fill="none" stroke="var(--accent)" strokeWidth={2.6} />
            <path d={`M${s.x(0)} ${s.y(-0.5)}V${s.y(0.5)}`} stroke="var(--accent)" strokeWidth={1.4} strokeDasharray="2 3" />
            <circle cx={s.x(x)} cy={s.y(v)} r={5} fill="var(--accent)" />
          </svg>
          <Slider label="점 P의 자리 x" min={-2.45} max={2.45} step={0.1} value={x} onChange={(n) => setX(Math.round(n * 100) / 100)} format={fix} />
          <Slider label="원판의 반지름 a" min={0.5} max={6} step={0.5} value={a} onChange={setA} format={(n) => n.toFixed(1)} />
          <p className="legend-row">점선은 끝없이 넓은 판의 값이다. 원판이 크면 위 그림 전체를 줄여 그린다.</p>
        </div>
      )}
    </FigFrame>
  );
}
