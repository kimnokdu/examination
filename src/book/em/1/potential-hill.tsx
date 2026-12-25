import { useMemo, useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuide } from '../../Guide';
import type { HillParams } from './potential-hill.scene';

const scene = () => import('./potential-hill.scene');
const SIDE: View = { az: 24, el: 20, dist: 12, target: [0, 0.8, 0] };
const HIGH: View = { az: 24, el: 34, dist: 11.5, target: [0, 0.6, 0] };
/** A 가 앞, B 가 오른쪽에 와서 세 길이 모두 보이는 쪽 */
const TRAILS: View = { az: 74, el: 36, dist: 11.5, target: [0, 0.6, 0] };
const PAIR: View = { az: 20, el: 20, dist: 13, target: [0, 0, 0] };
const ABOVE: View = { az: 0, el: 87, dist: 12, target: [0, 0, 0] };
const TWINS: View = { az: 20, el: 26, dist: 12.6, target: [0, 0.9, 0] };
const STEPS: { title: string; text: string; view: View; p: HillParams }[] = [
  { title: '+전하는 봉우리', view: SIDE, p: { layout: 'one', lines: 'none', roll: 'beads', climb: false },
    text: '바닥의 자리마다 그 점의 전위를 **높이**로 세웠다. 전하에 다가갈수록 끝없이 높아지므로 18 V에서 잘랐다. 놓아 둔 +전하는 구슬처럼 비탈 아래로 밀린다.' },
  { title: '어느 길로 올라도', view: TRAILS, p: { layout: 'one', lines: 'ends', roll: 'none', climb: true },
    text: '앞 그림의 세 길을 언덕 위에 그렸다. 모두 3 V 선의 A에서 9 V 선의 B로 간다. 길은 달라도 **올라간 높이는 6 V로 같다.** 들인 일이 같은 까닭이다.' },
  { title: '높이가 같은 점을 잇는다', view: HIGH, p: { layout: 'one', lines: 'all', roll: 'none', climb: false },
    text: '3 V마다 높이가 같은 점을 이었다. 이것이 **등전위선**이다. 전하에 가까울수록 선이 촘촘하다. 비탈이 가파르다는 뜻이다.' },
  { title: '부호가 다른 두 전하', view: PAIR, p: { layout: 'opposite', lines: 'all', roll: 'path', climb: false },
    text: '−전하는 웅덩이다. 한가운데는 높이가 **0 V**이지만 비탈은 가파르다. 전위가 0이라고 전계까지 0인 것은 아니다.' },
  { title: '위에서 내려다본다', view: ABOVE, p: { layout: 'opposite', lines: 'all', roll: 'path', climb: false },
    text: '같은 땅이 등고선 지도가 된다. 구슬은 늘 가장 가파른 내리막으로 간다(관성은 뺐다). 그 길이 **전기력선**이다. 휘어진 곳에서도 등전위선과 직각으로 만난다.' },
  { title: '부호가 같은 두 전하', view: TWINS, p: { layout: 'same', lines: 'all', roll: 'path', climb: false },
    text: '두 봉우리 사이에 고개가 생긴다. 고갯마루의 높이는 10 V이지만 그 점은 평평하다. 전위는 높아도 **전계는 0**이다.' },
];

/** 전위를 높이로 그리면 전계는 비탈이 된다. 가파른 만큼 세고, 내리막 쪽을 향한다 */
export default function PotentialHill() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [at, go] = useGuide(STEPS.length);
  const p = useMemo(() => STEPS[at].p, [at]);
  return (
    <FigFrame title="높이로 본 전위" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={STEPS[at].view} big={big} aspect={0.86} label="전하 둘레의 전위를 땅의 높이로 나타낸 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * 8).toFixed(1)}초`} />
            <Guide steps={STEPS} at={at} onGo={go} />
          </div>
        </>
      )}
    </FigFrame>
  );
}
