import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Waves, type Wave } from '../../../motion/Waves';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { ShadedParams } from './shaded-pole.scene';
import { shade } from './single-phase.math';

const scene = () => import('./shaded-pole.scene');
const TILT: View = { az: 26, el: 18, dist: 8.8 };
const FRONT: View = { az: 0, el: 0, dist: 8.8 };
type Step = { title: string; text: string; p: ShadedParams; view: View };
const STEPS: Step[] = [
  { title: '극의 한쪽을 감는다', view: TILT, p: { flux: false, ring: false, sum: false }, text: '극마다 홈을 내어 둘로 나누고, 한쪽에만 굵은 구리 고리를 끼웠다. 이것이 **셰이딩 코일**이다. 전원에 잇지 않고 스스로 닫혀 있다.' },
  { title: '고리에 전류가 유도된다', view: FRONT, p: { flux: true, ring: true, sum: false }, text: '감은 쪽의 자속이 늘면 고리의 전류가 그것을 **줄이는 쪽**으로, 줄면 **지키는 쪽**으로 흐른다. 고리 위의 화살표가 그 전류다.' },
  { title: '감은 쪽의 자속이 늦는다', view: FRONT, p: { flux: true, ring: false, sum: false }, text: '그래서 감은 쪽의 자속은 감지 않은 쪽보다 **늦게** 가장 커진다. 회전자 앞의 두 화살표와 아래 곡선에서 봉우리의 차례를 보자.' },
  { title: '자계가 옮겨 간다', view: FRONT, p: { flux: true, ring: false, sum: true }, text: '센 자리가 **감지 않은 쪽에서 감은 쪽으로** 옮겨 간다. 가운데의 합성 자계가 길쭉하게 돌고, 회전자도 같은 쪽으로 끌려간다.' },
];
const OPEN: Wave = { label: '감지 않은 쪽', color: 'var(--ph-b)', f: (wt) => shade(wt).open };
const SHADED: Wave = { label: '감은 쪽', color: 'var(--ph-c)', f: (wt) => shade(wt).shaded };
const WAVES = [OPEN, SHADED];

/** 셰이딩 코일이 자속의 일부를 늦추어 자계가 감은 쪽으로 옮겨 가게 한다 */
export default function ShadedPole() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const { step, p, guide } = useGuided(STEPS);
  return (
    <FigFrame title="셰이딩 코일형의 자속" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.72} label="극의 한쪽에 구리 고리를 끼운 셰이딩 코일형 전동기의 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="주권선 전류의 위상" />
            {p.flux && <Waves clock={clock} waves={WAVES} height={80} label="감지 않은 쪽과 감은 쪽 자속의 파형" />}
            <Guide {...guide} />
            <p className="fig-note">감은 쪽이 45° 늦는다고 놓은 모형이다. 실제로는 늦음이 이보다 작고 회전은 수백 배 빠르다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
