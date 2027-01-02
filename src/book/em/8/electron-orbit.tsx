import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { OrbitParams } from './electron-orbit.scene';

const scene = () => import('./electron-orbit.scene');
const FRONT: View = { az: 32, el: 22, dist: 11.5 };
const SIDE: View = { az: 56, el: 22, dist: 12 };
const STEPS: { title: string; text: string; view: View; p: OrbitParams }[] = [
  { title: '전자는 원을 돈다', view: FRONT, p: { who: 'e', v: 1, deg: 90 }, text: '자계가 앞으로 나올 때, 오른쪽으로 들어온 전자는 **위로** 휘어 반시계 방향으로 돈다. 힘은 늘 원의 가운데를 향한다.' },
  { title: '두 배 빨라도 한 바퀴는 같다', view: FRONT, p: { who: 'e', v: 2, deg: 90 }, text: '빠른 전자는 반지름이 **두 배**인 원을 돈다. 옅은 색의 처음 속도 전자와 **같은 때에** 출발점으로 돌아온다.' },
  { title: '+전하는 반대로 돈다', view: FRONT, p: { who: 'both', v: 1, deg: 90 }, text: '같은 속도로 들어온 +전하는 **아래로** 휘어 시계 방향으로 돈다. 전하의 부호가 힘의 방향을 뒤집는다.' },
  { title: '비스듬하면 나선', view: SIDE, p: { who: 'e', v: 2, deg: 70 }, text: '자계와 70°로 들어오면 자계 쪽 속도는 그대로 남는다. 돌면서 나아가 **나선**이 된다. 옅은 것은 처음 속도의 전자다.' },
];

/** 자계 속에서 전자와 양전하는 반대로 돌고, 빠를수록 원이 크지만 한 바퀴의 시간은 같다 */
export default function ElectronOrbitFigure() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="자계 속의 전자와 +전하" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.78} label="평등 자계 속에서 전자와 양전하가 반대 방향으로 원이나 나선을 그리는 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 720)}°`} label="돈 각" />
            <Guide {...guide} />
            <Seg label="입자" options={[{ value: 'e', label: '전자' }, { value: 'p', label: '+전하' }, { value: 'both', label: '둘 다' }] as const} value={p.who} onChange={(who) => change({ who })} />
            <Slider label="속도" min={0.5} max={2} step={0.5} value={p.v} onChange={(v) => change({ v })} format={(v) => `${v}배`} />
            <Slider label="자계와의 각" min={70} max={90} step={5} value={p.deg} onChange={(deg) => change({ deg })} format={(v) => `${v}°`} />
            <p className="legend-row"><span style={{ color: 'var(--ph-c)' }}>■ 화살표: 속도 v</span> <span style={{ color: 'var(--force)' }}>■ 화살표: 힘 F</span> <span style={{ color: 'var(--ph-b)' }}>■ 곧은 화살표: 자속밀도 B</span></p>
            <p className="fig-note">화살표의 길이는 크기에 비례한다. +전하는 견주기 위해 전자와 질량이 같다고 보았다. 실제의 양이온은 수천 배 무거워 훨씬 큰 원을 돈다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
