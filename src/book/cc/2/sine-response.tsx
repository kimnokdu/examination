import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Waves } from '../../../motion/Waves';
import { minus } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { lag, sineOutput } from './freq.math';

const TICKS = [[0, '0°'], [2 * Math.PI, '360°'], [4 * Math.PI, '720°'], [6 * Math.PI, '1080°']] as const;

/** 정현파를 넣으면 잠시 뒤 출력도 같은 주파수의 정현파가 되고, ω 를 키우면 크기가 줄고 더 뒤진다는 것을 알게 된다 */
export default function SineResponse() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(9, host);
  const [w, setW] = useState(1);
  const g = lag(w);
  return (
    <FigFrame title="정현파를 넣은 1차 지연 요소" host={host}>
      {() => (
        <>
          <Waves clock={clock} turns={3} height={170} ticks={TICKS} label="입력 정현파와 1차 지연 요소의 출력. 가로축은 입력의 위상"
            waves={[
              { label: '입력', color: 'var(--text)', f: (x) => Math.sin(x), show: (v) => minus((Math.abs(v) < 0.005 ? 0 : v).toFixed(2)) },
              { label: '출력', color: 'var(--ph-a)', f: (x) => sineOutput(w, x / w), show: (v) => minus((Math.abs(v) < 0.005 ? 0 : v).toFixed(2)) },
            ]} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * 3 * 2 * Math.PI / w).toFixed(1)} s`} />
            <Slider label="각주파수 ω" min={0.2} max={5} step={0.2} value={w} onChange={setW} format={(v) => `${v.toFixed(1)} rad/s`} />
            <p className="fig-note">{`남는 출력은 크기가 입력의 ${g.mag.toFixed(2)}배이고 ${Math.abs(g.deg).toFixed(0)}° 뒤진다. 처음의 어긋남은 금방 사라진다. 가로축은 입력의 위상이고 요소는 1/(1+s)다.`}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
