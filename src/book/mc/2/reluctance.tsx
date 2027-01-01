import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { period } from './motor-angle.math';
import { reluctance } from './reluctance.math';

const scene = () => import('./reluctance.scene');

/** 철심의 긴 축이 자계보다 45도 늦을 때 토크가 가장 크다. */
export default function Reluctance() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(period, host);
  const [degrees, set] = useState(30);
  const p = useMemo(() => ({ degrees }), [degrees]);
  return (
    <FigFrame title="반동전동기의 긴 축과 짧은 축" host={host}>
      {(big) => <>
        <Stage scene={scene} params={p} clock={clock} big={big} aspect={0.78} label="타원형 철심과 전기자 자계가 일정한 각을 두고 함께 돈다" />
        <div className="fig-body">
          <p className="legend-row"><span><i style={{ background: 'var(--ph-c)' }} />전기자 전체의 자계</span></p>
          <Slider label="긴 축이 늦는 각" min={0} max={90} step={5} value={degrees} onChange={set} format={v => v + '°'} />
          <TimeBar clock={clock} label="자계의 각" format={q => Math.round(q * 360) + '°'} />
          <p className="fig-note">최대 토크의 {Math.round(100 * reluctance(0, degrees).torque)}%다. 화살표는 세 상이 함께 만든 자계의 방향이다. 공극 차이를 키웠다. 전류를 일정하게 두고 각을 고정해 비교한다. 앞쪽 코일 끝을 생략하고 천천히 돌렸다.</p>
        </div>
      </>}
    </FigFrame>
  );
}
