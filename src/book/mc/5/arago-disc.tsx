import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';

const scene = () => import('./arago-disc.scene');

/** 아라고의 원판 */
export default function AragoDisc() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(9, host);
  const [slip, setSlip] = useState(0.4);
  const p = useMemo(() => ({ slip }), [slip]);
  return (
    <FigFrame title="아라고의 원판" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} big={big} aspect={0.74} label="돌아가는 말굽자석을 구리 원판이 따라 도는 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="자석이 돈 각" />
            <Slider label="뒤처짐" min={0} max={1} step={0.02} value={slip} onChange={setSlip} format={(v) => `${Math.round(v * 100)}%`} />
            <p className="fig-note">{slip === 0 ? '가는 화살표는 자석의 자계다. 원판이 자석과 같은 속도다. 자속을 자르지 않으니 전류도 힘도 없다.' : slip === 1 ? '가는 화살표는 자석의 자계다. 원판을 붙잡아 세웠다. 속도 차가 가장 커서 전류와 힘도 가장 크다.' : slip < 0.1 ? '가는 화살표는 자석의 자계, 고리 두 개가 맴돌이 전류다. 뒤처짐이 작아 힘도 작다. 힘의 화살표는 아주 짧아 거의 보이지 않는다.' : '가는 화살표는 자석의 자계, 고리 두 개가 맴돌이 전류, 굵은 화살표가 원판이 받는 힘이다. 뒤처질수록 고리는 굵어지고 화살표는 길어진다. 힘은 늘 자석이 가는 쪽이다.'}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
