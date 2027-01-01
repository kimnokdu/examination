import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { period, tracking } from './motor-angle.math';

const scene = () => import('./motor-angle.scene');

/** 상차각을 키우면 같은 속도에서 더 큰 토크를 낸다. */
export default function MotorAngle() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(period, host);
  const [degrees, set] = useState(30);
  const p = useMemo(() => ({ degrees }), [degrees]);
  return (
    <FigFrame title="회전자계를 따라가는 N극" host={host}>
      {(big) => <>
        <Stage scene={scene} params={p} clock={clock} big={big} aspect={0.78} label="2극 회전자의 N극과 합성 자계가 일정한 각을 두고 함께 돈다" />
        <div className="fig-body">
          <p className="legend-row"><span><i style={{ background: 'var(--pole-n)' }} />N극</span><span><i style={{ background: 'var(--pole-s)' }} />S극</span><span><i style={{ background: 'var(--accent)' }} />합성 자계</span></p>
          <Slider label="상차각 δ" min={0} max={90} step={5} value={degrees} onChange={set} format={v => v + '°'} />
          <TimeBar clock={clock} label="자계의 각" format={q => Math.round(q * 360) + '°'} />
          <p className="fig-note">최대 토크의 {Math.round(100 * tracking(0, degrees).torque)}%다. 저항과 누설을 무시했다. 화살표는 방향만 보인다. 앞쪽 코일 끝을 생략하고 천천히 돌렸다.</p>
        </div>
      </>}
    </FigFrame>
  );
}
