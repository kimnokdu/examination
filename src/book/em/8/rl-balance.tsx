import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { ohmic, split, V0 } from './laws.math';

const s = makeScale({ x0: 40, x1: 340, y0: 26, y1: 176 }, [0, 5], [0, 10]);
const curve = s.path(ohmic);

/** 전원의 전압은 늘 저항에서 쓰는 몫과 자속을 바꾸는 몫으로 나뉘고, 시간이 가면 저항의 몫만 남는다 */
export default function RlBalance() {
  const [t, setT] = useState(1);
  const v = split(t);
  const x = s.x(t);
  const y = s.y(ohmic(t));
  return (
    <FigFrame title="전원의 전압이 나뉘는 몫">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 210" role="img" aria-label="전원을 이은 뒤 시간에 따라 저항의 몫과 자속이 변하는 몫이 나뉘는 그래프">
            <path d={`${curve}L${s.x(5)} ${s.y(0)}L${s.x(0)} ${s.y(0)}Z`} fill="var(--flow)" fillOpacity={0.14} stroke="none" />
            <path d={`${curve}L${s.x(5)} ${s.y(10)}L${s.x(0)} ${s.y(10)}Z`} fill="var(--ph-b)" fillOpacity={0.14} stroke="none" />
            <Axes s={s} xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[0, 5, 10]} yLabel="전압 [V]" xLabel="전원을 이은 뒤 흐른 시간 (시정수의 배수)" />
            <path d={curve} fill="none" stroke="var(--text)" strokeWidth={1.8} />
            {y < s.y(0) - 1 && <path d={`M${x} ${s.y(0)}V${y}`} fill="none" stroke="var(--flow)" strokeWidth={7} />}
            {y > s.y(V0) + 1 && <path d={`M${x} ${y}V${s.y(V0)}`} fill="none" stroke="var(--ph-b)" strokeWidth={7} />}
          </svg>
          <p className="legend-row"><span style={{ color: 'var(--flow)' }}>■ 아래: 저항의 몫 Ri = {v.ri} V</span> <span style={{ color: 'var(--ph-b)' }}>■ 위: 자속이 변하는 몫 N·dΦ/dt = {v.flux} V</span></p>
          <Slider label="시간" min={0} max={5} step={0.1} value={t} onChange={setT} format={(q) => `${q.toFixed(1)}배`} />
          <p className="fig-note">{v.ri} + {v.flux} = <strong>10 V</strong>. {t === 0 ? '막 이은 순간에는 전류가 0이라 전원의 전압이 모두 자속을 늘리는 데 걸린다.' : t < 3 ? '전류가 늘수록 저항의 몫이 커지고, 자속이 늘어나는 빠르기는 줄어든다.' : '자속이 거의 변하지 않는다. 전원의 전압이 거의 모두 저항에 걸린다.'}</p>
        </div>
      )}
    </FigFrame>
  );
}
