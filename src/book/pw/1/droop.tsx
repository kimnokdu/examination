import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { droopOutput } from './turbine.math';

const S = makeScale({ x0: 40, x1: 346, y0: 22, y1: 176 }, [0, 100], [58, 62]);
const A = 0.04;
/** 출력 p [%] 에서의 주파수 */
const freq = (p: number, droop: number) => 60 - 60 * droop * ((p - 50) / 100);
const line = (droop: number) => S.path((p) => freq(p, droop), 0, 100, 2);

/** 속도조정률이 작은 발전기가 같은 주파수 변화에 더 크게 출력을 바꾼다 */
export default function Droop() {
  const [f, setF] = useState(59.7);
  const [b, setB] = useState(2);
  const pa = droopOutput(f, A);
  const pb = droopOutput(f, b / 100);
  return (
    <FigFrame title="속도조정률과 부하의 분담">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 208" role="img" aria-label={`주파수 ${f.toFixed(2)} Hz 에서 A ${pa.toFixed(0)}%, B ${pb.toFixed(0)}%`}>
            <Axes s={S} xTicks={[0, 25, 50, 75, 100]} yTicks={[58, 59, 60, 61, 62]} yLabel="주파수 [Hz]" xLabel="발전기 출력 [정격의 %]" />
            <path d={line(A)} fill="none" stroke="var(--ph-a)" strokeWidth={2.4} />
            <path d={line(b / 100)} fill="none" stroke="var(--ph-c)" strokeWidth={2.4} strokeDasharray="7 4" />
            <path d={`M40 ${S.y(f)} H346`} stroke="var(--text)" strokeWidth={1.2} strokeDasharray="3 3" fill="none" />
            <circle cx={S.x(pa)} cy={S.y(f)} r={5} fill="var(--ph-a)" />
            <circle cx={S.x(pb)} cy={S.y(f)} r={5} fill="var(--ph-c)" />
          </svg>
          <p className="legend-row">
            <span><i style={{ background: 'var(--ph-a)' }} />A (4%) <output>{pa.toFixed(1)}%</output></span>
            <span><i className="dash" style={{ background: 'var(--ph-c)' }} />B ({b}%) <output>{pb.toFixed(1)}%</output></span>
          </p>
          <Slider label="계통 주파수" min={59.4} max={60.6} step={0.05} value={f} onChange={(v) => setF(Math.round(v * 100) / 100)} format={(v) => `${v.toFixed(2)} Hz`} />
          <Slider label="B의 속도조정률" min={2} max={8} step={1} value={b} onChange={setB} format={(v) => `${v}%`} />
          <p className="fig-note">두 발전기는 60 Hz에서 정격의 50%를 내고 있었다. 주파수가 떨어지면 조속기가 물을 더 넣는다.</p>
        </div>
      )}
    </FigFrame>
  );
}
