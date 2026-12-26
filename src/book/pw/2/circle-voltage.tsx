import { useId, useState } from 'react';
import { minus } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { complex } from '../../cc/1/complex.math';
import { compensator, receivingCircle, receivingPoint } from './power-circle.math';

const X = complex(0, 50);
const BASE = receivingCircle(154, 154, X);
const [LOAD, PF] = [200, 0.9];
const K = 0.4;
const [OX, OY] = [44, 112];
const px = (p: number) => OX + p * K;
const py = (q: number) => OY - q * K;
const num = (v: number) => (Math.round(v) === 0 ? '0' : minus(Math.round(v)));

/** 송전단 전압은 원의 반지름을, 수전단 전압은 중심과 반지름을 함께 바꾸어 같은 부하의 조상용량이 달라진다 */
export default function CircleVoltage() {
  const [vs, setVs] = useState(154);
  const [vr, setVr] = useState(154);
  const clip = useId();
  const c = receivingCircle(vs, vr, X);
  const qc = compensator(c, LOAD, PF);
  const path = (of: typeof c) => Array.from({ length: 101 }, (_, i) => { const s = receivingPoint(of, X, i - 10); return `${i ? 'L' : 'M'}${px(s.re).toFixed(1)} ${py(s.im).toFixed(1)}`; }).join('');
  const q = c.center.im + Math.sqrt(c.radius ** 2 - LOAD ** 2);
  const need = q + qc;
  return (
    <FigFrame title="전압이 바뀌면 원도 바뀐다">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 254" role="img" aria-label="송전단과 수전단 전압에 따라 달라지는 수전단 원">
            <clipPath id={clip}><rect x={OX} y={py(250)} width={px(600) - OX} height={py(-300) - py(250)} /></clipPath>
            <line x1={OX} y1={OY} x2={px(600)} y2={OY} stroke="var(--muted)" />
            <line x1={OX} y1={py(250)} x2={OX} y2={py(-300)} stroke="var(--muted)" />
            {[200, 400, 600].map((v) => <line key={v} x1={px(v)} y1={OY - 3} x2={px(v)} y2={OY + 3} stroke="var(--muted)" />)}
            <g clipPath={`url(#${clip})`}>
              <path d={path(BASE)} fill="none" stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="5 4" />
              <path d={path(c)} fill="none" stroke="var(--text)" strokeWidth={2.4} />
            </g>
            <line x1={px(LOAD)} y1={py(q)} x2={px(LOAD)} y2={py(need)} stroke="var(--ph-c)" strokeWidth={4} />
            <circle cx={px(LOAD)} cy={py(q)} r={5} fill="var(--text)" />
            <circle cx={px(LOAD)} cy={py(need)} r={4.5} fill="var(--surface)" stroke="var(--text)" strokeWidth={2} />
            {[200, 400, 600].map((v) => <text key={v} x={px(v)} y={py(-300) + 15} fontSize="11" textAnchor={v === 600 ? 'end' : 'middle'} fill="var(--muted)">{v}</text>)}
            {[-200, 0, 200].map((v) => <text key={v} x={OX - 5} y={py(v) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{minus(v)}</text>)}
            <text x={px(600)} y={OY - 6} fontSize="12" textAnchor="end" fill="var(--ph-a)">P [MW]</text>
            <text x={OX + 6} y={14} fontSize="12" fill="var(--ph-b)">Q [Mvar]</text>
            <text x={px(LOAD) + 10} y={py(need) - 4} fontSize="12" fill="var(--ph-c)">{`${qc >= 0 ? '콘덴서' : '리액터'} ${num(Math.abs(qc))} Mvar`}</text>
          </svg>
          <div className="fig-body">
            <p className="legend-row">
              <span>{`반지름 ${num(c.radius)}`}</span>
              <span>{`중심 Q ${num(c.center.im)}`}</span>
            </p>
            <Slider label="송전단 V_s" min={140} max={168} step={2} value={vs} onChange={setVs} format={(v) => `${v} kV`} />
            <Slider label="수전단 V_r" min={140} max={168} step={2} value={vr} onChange={setVr} format={(v) => `${v} kV`} />
            <p className="fig-note">점선은 양 끝 154 kV의 원이다. 부하는 200 MW, 지상 역률 0.9로 두었고 X = 50 Ω, 저항은 무시한다. 속이 빈 점이 부하다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
