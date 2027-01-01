import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided, type GuideStep } from '../../Guide';
import type { PtCtParams } from './pt-ct.scene';

const scene = () => import('./pt-ct.scene');
const STEPS: (GuideStep & { p: PtCtParams; view: View })[] = [
  { title: '선로에 단 두 변성기', text: '위의 두 가닥이 고압 선로다. 왼쪽의 **PT**는 두 가닥 **사이에** 걸려 있고, 오른쪽의 **CT**는 한 가닥이 그 **속을 지나간다.**', p: { focus: 'all' }, view: { az: 24, el: 16, dist: 11.5, target: [0, -0.05, 0] } },
  { title: 'PT는 나란히(병렬)', text: '1차 권선의 두 끝이 선로 두 가닥에 닿는다. 1차는 가는 선을 **많이**, 2차는 **적게** 감는다. 그래서 2차 전압이 낮다.', p: { focus: 'pt' }, view: { az: -16, el: 14, dist: 9, target: [-0.7, -0.05, 0] } },
  { title: 'CT는 줄줄이(직렬)', text: '선로의 전류가 그대로 1차 전류다. 선로 한 가닥이 한 번 지나가면 1차는 **1회**다. 2차는 **많이** 감는다. 그래서 2차 전류가 작다.', p: { focus: 'ct' }, view: { az: 42, el: 16, dist: 10.6, target: [1.2, 0, 0] } },
  { title: '2차의 한쪽은 접지', text: '1차와 2차 사이의 절연이 깨지면 고압이 계기로 넘어온다. 2차 회로의 **한 점을 땅에 이어** 두면 계기 쪽의 전위가 오르지 않는다.', p: { focus: 'earth' }, view: { az: 14, el: 10, dist: 11, target: [0.2, -0.1, 0] } },
];

/** PT 는 선로와 병렬이고 1차가 많은 변압기, CT 는 선로와 직렬이고 2차가 많은 변압기다 */
export default function PtCt() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const { step, p, guide } = useGuided(STEPS);
  return (
    <FigFrame title="PT와 CT" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.8} label="고압 선로 두 가닥 사이에 건 PT와 한 가닥을 둘러싼 CT, 그 2차에 이은 전압계와 전류계의 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 8)}초`} label="시간" />
            <Guide {...guide} />
            <p className="fig-note">구슬은 전류가 오가는 방향만 나타낸다. 권선수는 줄여 그렸고, 절연물과 함은 빼고 그렸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
