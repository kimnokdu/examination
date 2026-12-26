import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { bandwidth, gain2, resonance } from './freq.math';
import { overshoot, second } from './response.math';

const fs = makeScale({ x0: 34, x1: 346, y0: 20, y1: 126 }, [0, 6], [0, 2.8]);
const ts = makeScale({ x0: 34, x1: 346, y0: 20, y1: 116 }, [0, 8], [0, 1.7]);

/** ζ 를 줄이면 공진정점과 오버슈트가 함께 커지고, ω_n 을 키우면 대역폭이 넓어지며 응답이 그만큼 빨라진다는 것을 알게 된다 */
export default function Resonance() {
  const [zeta, setZeta] = useState(0.25);
  const [wn, setWn] = useState(2);
  const r = resonance(zeta);
  const wb = bandwidth(zeta) * wn;
  return (
    <FigFrame title="2차계의 주파수응답과 계단 응답">
      {() => (
        <div className="fig-body">
          <p className="legend-row" aria-live="polite">
            <span><em style={{ fontStyle: 'normal' }}>M<sub>p</sub></em><output>{r ? r.peak.toFixed(2) : '꼭대기 없음'}</output></span>
            <span><em style={{ fontStyle: 'normal' }}>ω<sub>p</sub></em><output>{r ? `${(r.u * wn).toFixed(2)} rad/s` : '없음'}</output></span>
            <span><em style={{ fontStyle: 'normal' }}>ω<sub>b</sub></em><output>{`${wb.toFixed(2)} rad/s`}</output></span>
            <span>오버슈트<output>{`${(overshoot(zeta) * 100).toFixed(1)} %`}</output></span>
          </p>
          <svg className="viz-svg" viewBox="0 0 360 158" role="img" aria-label="크기 |G(jω)| 의 곡선. 점은 공진정점, 세로 점선은 대역폭">
            <Axes s={fs} xTicks={[0, 2, 4, 6]} yTicks={[0, 1, 2]} yLabel="|G(jω)|" xLabel="ω (rad/s)" />
            <line x1={34} y1={fs.y(Math.SQRT1_2)} x2={346} y2={fs.y(Math.SQRT1_2)} stroke="var(--muted)" strokeDasharray="3 3" />
            <text x={346} y={fs.y(Math.SQRT1_2) - 5} fontSize="12" textAnchor="end" fill="var(--muted)">0.707</text>
            <line x1={fs.x(wb)} y1={fs.y(Math.SQRT1_2)} x2={fs.x(wb)} y2={126} stroke="var(--ph-b)" strokeWidth={2} strokeDasharray="5 3" />
            <path d={fs.path((w) => gain2(zeta, w / wn), 0, 6, 400)} fill="none" stroke="var(--ph-a)" strokeWidth={2.6} />
            {r && <circle cx={fs.x(r.u * wn)} cy={fs.y(r.peak)} r={4.5} fill="var(--ph-a)" stroke="var(--surface)" strokeWidth={1.5} />}
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 148" role="img" aria-label="같은 계의 단위 계단 응답">
            <Axes s={ts} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 1]} yLabel="계단 응답" xLabel="t (s)" />
            <line x1={34} y1={ts.y(1)} x2={346} y2={ts.y(1)} stroke="var(--muted)" strokeDasharray="5 4" />
            <path d={ts.path((t) => second(zeta, wn * t), 0, 8, 400)} fill="none" stroke="var(--ph-c)" strokeWidth={2.4} />
          </svg>
          <Slider label="감쇠비 ζ" min={0.2} max={1} step={0.05} value={zeta} onChange={setZeta} format={(v) => v.toFixed(2)} />
          <Slider label="ω_n" min={1} max={3} step={0.5} value={wn} onChange={setWn} format={(v) => `${v.toFixed(1)} rad/s`} />
        </div>
      )}
    </FigFrame>
  );
}
