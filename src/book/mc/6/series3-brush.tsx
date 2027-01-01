import { useState } from 'react';
import { RichText } from '../../../components/RichText';
import { Vectors } from '../../../motion/Vectors';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { series3 } from './three-phase.math';

const s = makeScale({ x0: 30, x1: 346, y0: 22, y1: 158 }, [0, 1.6], [0, 4]);
const SIZE = 105;

/** 두 기자력이 어긋난 각이 토크를 만들고, 그 각을 키우면 직권 곡선이 위로 올라간다 */
export default function Series3Brush() {
  const [b, setB] = useState(150);
  const sync = series3(b, 1);
  const sum = 2 * SIZE * Math.cos((b * Math.PI) / 360);
  return (
    <FigFrame title="3상 직권의 벡터도와 속도 곡선">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 140" role="img" aria-label="고정자 기자력과 회전자 기자력, 그 합의 벡터도">
            <Vectors cx={110} cy={22} list={[
              { label: 'F_0', color: 'var(--ph-c)', len: sum, deg: -b / 2, width: 5 },
              { label: 'F_1', color: 'var(--ph-a)', len: SIZE, deg: 0 },
              { label: 'F_2', color: 'var(--ph-b)', len: SIZE, deg: -b, from: 'F_1' },
            ]} />
          </svg>
          <p className="legend-row"><span><i style={{ background: 'var(--ph-a)' }} />고정자 기자력</span><span><i style={{ background: 'var(--ph-b)' }} />회전자 기자력</span><span><i style={{ background: 'var(--ph-c)' }} />합(굵은 화살표)</span><span>동기속도의 역률<output>{b === 0 ? '0.00' : sync.pf.toFixed(2)}</output></span></p>
          <svg className="viz-svg" viewBox="0 0 360 192" role="img" aria-label="브러시 각에 따른 속도와 토크 곡선">
            <Axes s={s} xTicks={[0, 0.5, 1, 1.5]} yTicks={[0, 2, 4]} xLabel="속도(동기속도 = 1)" yLabel="토크(견줌값)" />
            <path d={s.path((n) => series3(120, n).T)} fill="none" stroke="var(--muted)" strokeWidth={1.8} strokeDasharray="6 4" />
            <path d={s.path((n) => series3(b, n).T)} fill="none" stroke="var(--accent)" strokeWidth={2.6} />
            <circle cx={s.x(1)} cy={s.y(sync.T)} r={4.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <Slider label="브러시 각 β" min={0} max={170} step={5} value={b} onChange={setB} format={(v) => `${v}°`} />
          <p className="fig-note"><RichText text="위의 벡터도는 **전류가 같을 때**의 모양이고, 이대로 시계 반대 방향으로 함께 돈다. 아래 곡선은 **전압을 일정하게** 두고 셈했다. 점선은 견주어 볼 β = 120°이다. 저항은 무시했다." /></p>
        </div>
      )}
    </FigFrame>
  );
}
