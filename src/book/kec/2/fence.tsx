import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';

const scene = () => import('./fence.scene');

const STEPS: { title: string; p: { focus: number }; view: View; text: string }[] = [
  { title: '어디에 두나', p: { focus: 0 }, view: { az: 22, el: 20, dist: 13, target: [-0.2, 0.5, 0] }, text: '옥외에서 **가축의 탈출**이나 **야생짐승의 침입**을 막으려는 곳에만 둔다. 사람이 쉽게 출입하지 않는 곳이어야 한다.' },
  { title: '전원', p: { focus: 1 }, view: { az: 14, el: 16, dist: 6, target: [-2.7, 0.8, 0] }, text: '전원장치에 전기를 주는 전로의 사용전압은 **250 V 이하**다. 전용 개폐기를 둔다.' },
  { title: '전선과 기둥', p: { focus: 2 }, view: { az: -64, el: 38, dist: 4.2, target: [0, 0.7, 0.15] }, text: '전선은 **지름 2 mm 이상의 경동선**(또는 인장강도 1.38 kN 이상). 전선과 기둥 사이는 **25 mm 이상**이다.' },
  { title: '가까운 것', p: { focus: 3 }, view: { az: -62, el: 34, dist: 5, target: [1.1, 0.9, 0.4] }, text: '가공전선을 뺀 다른 시설물이나 **수목**과는 **0.3 m 이상** 띄운다.' },
  { title: '위험표시', p: { focus: 4 }, view: { az: 4, el: 12, dist: 5, target: [-0.8, 0.8, 0] }, text: '**100 mm × 200 mm 이상**의 판. 양면 노란 바탕에 검은 글자 "감전주의: 전기울타리", 글자 높이 **25 mm 이상**이다.' },
  { title: '접지', p: { focus: 5 }, view: { az: 8, el: 10, dist: 7, target: [-2.1, 0, -0.3] }, text: '전원장치의 외함과 변압기 철심을 접지한다. 이 접지극은 다른 접지계통의 접지극과 **2 m 이상** 떨어뜨린다.' },
];

/** 전기울타리에 걸린 조건이 울타리의 어느 자리에 해당하는지 돌아본다 */
export default function Fence() {
  const { step, p, guide } = useGuided(STEPS);
  return (
    <FigFrame title="전기울타리의 조건을 자리에서 보기">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.8} label={`전기울타리: ${step.title}`} />
          <div className="fig-body">
            <Guide {...guide} />
            <p className="fig-note">전선과 기둥의 틈과 표시판은 보이게 키웠고, 표시판의 글자는 그리지 않았다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
