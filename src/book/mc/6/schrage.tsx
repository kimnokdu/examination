import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { noLoad } from './three-phase.math';

const scene = () => import('./schrage.scene');
const VIEW: View = { az: 32, el: 16, dist: 11.4, target: [0, 0, 0.5] };
const FRONT: View = { az: 14, el: 10, dist: 9.4, target: [0, 0, 0.6] };
const STEPS = [
  { title: '안팎이 바뀐 유도전동기', view: VIEW, p: { th: 0 }, text: '전원은 뒤쪽 슬립링으로 **회전자**에 들어간다. 2차는 고정자다. 상마다 브러시 둘이 같은 편에 있으면 2차가 단락되어 보통 유도전동기처럼 돈다.' },
  { title: '벌리면 느려진다', view: FRONT, p: { th: 60 }, text: '같은 색 브러시 둘 사이에 조정권선의 전압이 나타나 2차에 더해진다. 2차 전압을 **막는** 방향이라 더 늦어져야 평형이 된다.' },
  { title: '엇갈리면 더 빨라진다', view: FRONT, p: { th: -60 }, text: '두 브러시가 서로 지나쳐 자리를 바꾸었다. 전압의 방향이 뒤집혀 2차를 **밀어 준다.** 슬립이 음이 되어 동기속도를 넘는다.' },
];
const s = makeScale({ x0: 34, x1: 346, y0: 22, y1: 92 }, [-80, 80], [0.5, 1.5]);

/** 브러시 쌍을 벌리고 엇갈리게 하는 것만으로 속도가 동기속도의 아래위로 고르게 바뀐다 */
export default function Schrage() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const { step, p, change, guide } = useGuided(STEPS);
  const n = noLoad(p.th);
  return (
    <FigFrame title="브러시 간격과 속도" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.62} label="시라게 전동기의 슬립링, 회전자, 정류자와 벌어지는 브러시 쌍을 그린 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * 8).toFixed(1)}초`} />
            <svg className="viz-svg" viewBox="0 0 360 124" role="img" aria-label="브러시 간격에 따른 무부하 속도">
              <Axes s={s} xTicks={[-80, -40, 0, 40, 80]} yTicks={[0.5, 1, 1.5]} xLabel="벌린 각(전기각 °)" yLabel="무부하 속도(동기속도 = 1)" />
              <path d={s.path(noLoad)} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
              <circle cx={s.x(p.th)} cy={s.y(n)} r={5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />
              <text x={346} y={16} textAnchor="end" fontSize="13" fill="var(--text)">속도 {n.toFixed(2)}배</text>
            </svg>
            <Slider label="벌린 각" min={-80} max={80} step={5} value={p.th} onChange={(th) => change({ th })} format={(v) => `${minus(v)}°`} />
            <Guide {...guide} />
          </div>
        </>
      )}
    </FigFrame>
  );
}
