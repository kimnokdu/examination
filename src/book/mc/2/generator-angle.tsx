import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { output } from './generator-output.math';

const s = makeScale({ x0: 34, x1: 340, y0: 28, y1: 212 }, [0, 180], [0, 75]);

/** 같은 출력이라도 꼭대기 양쪽에서 각을 더 벌렸을 때의 변화는 반대다. */
export default function GeneratorAngle() {
  const [angle, setAngle] = useState(30);
  const [xs, setXs] = useState(4);
  const power = (a: number) => output(a, xs);
  const p = power(angle);
  return <FigFrame title="원통형 발전기의 상차각과 출력">
    {() => <>
      <svg className="viz-svg" viewBox="0 0 360 250" role="img" aria-label="90도에서 최대가 되는 사인 곡선과 선택한 운전점">
        <Axes s={s} xTicks={[0, 30, 60, 90, 120, 150, 180]} yTicks={[0, 18, 36, 54, 72]} xLabel="상차각 [°]" yLabel="3상 출력 [kW]" />
        <path d={s.path(power)} fill="none" stroke="var(--accent)" strokeWidth={2.5} />
        <path d={`M34 ${s.y(p)} H${s.x(angle)} V212`} stroke="var(--text)" fill="none" strokeDasharray="4 3" />
        <circle cx={s.x(angle)} cy={s.y(p)} r={5} fill="var(--text)" />
      </svg>
      <div className="fig-body">
        <p className="fig-note">출력 {p.toFixed(1)} kW · 최대 {power(90).toFixed(1)} kW</p>
        <Slider label="상차각 δ" value={angle} min={0} max={180} step={5} onChange={setAngle} format={(v) => v + '°'} />
        <Slider label="동기리액턴스 X_s" value={xs} min={2} max={8} step={1} onChange={setXs} format={(v) => v + ' Ω'} />
        <p className="fig-note">한 상에서 기전력 240 V, 단자전압 200 V로 고정했다. 저항은 무시했다. {angle === 90 ? '기울기가 0인 한계점이다.' : angle < 90 ? '각이 조금 늘면 출력도 는다.' : '각이 조금 줄면 오히려 출력은 는다. 불안정한 쪽이다.'}</p>
      </div>
    </>}
  </FigFrame>;
}
