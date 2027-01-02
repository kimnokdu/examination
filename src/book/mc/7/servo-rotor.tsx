import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { inertia, lengthOf, moveTime, SERVO_PERIOD } from './servo.math';
import type { ServoParams } from './servo-rotor.scene';

const scene = () => import('./servo-rotor.scene');

/** 토크가 같아도 가늘고 긴 회전자가 관성이 작아 명령한 각에 먼저 닿는다 */
export default function ServoRotor() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(SERVO_PERIOD, host);
  const [d, setD] = useState(0.6);
  const p = useMemo<ServoParams>(() => ({ d }), [d]);
  return (
    <FigFrame title="토크가 같은 두 회전자" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} big={big} aspect={0.86} label="위아래로 놓인 회전자 둘이 반 바퀴를 갔다가 돌아오는 3D 그림" />
          <div className="fig-body">
            <p className="legend-row">
              <span>길이 <output>{lengthOf(d).toFixed(2)}배</output></span>
              <span>관성 <output>{inertia(d).toFixed(2)}배</output></span>
              <span>걸린 시간 <output>{(moveTime(d) / moveTime(1)).toFixed(2)}배</output></span>
            </p>
            <TimeBar clock={clock} format={(q) => `${(q * SERVO_PERIOD).toFixed(1)}초`} />
            <Slider label="아래 지름" min={0.6} max={1.1} step={0.05} value={d} onChange={setD} format={(v) => `${v.toFixed(2)}배`} />
            <p className="fig-note">두 회전자는 철의 부피도 토크도 같다. 둘 다 반 바퀴의 앞 절반은 힘껏 밀고 뒤 절반은 힘껏 잡는다. 3초에 되돌아오라는 명령을 받는다. 배수는 위의 기준 회전자에 견준 값이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
