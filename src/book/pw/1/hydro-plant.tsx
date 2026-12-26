import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { PlantParams } from './hydro-plant.scene';

const scene = () => import('./hydro-plant.scene');
const view = (az: number, el: number, dist: number, target: [number, number, number]): View => ({ az, el, dist, target });
const WHOLE = view(18, 14, 12.5, [-0.45, -0.15, 0]);
const STEPS: { title: string; text: string; p: PlantParams; view: View }[] = [
  { title: '물이 가는 길', text: '왼쪽 위의 물이 관을 타고 내려가 수차를 돌리고 오른쪽 아래로 빠진다. 끌어서 돌려 보자.', p: { pick: 'all' }, view: WHOLE },
  { title: '저수지와 취수구', text: '댐이 물을 막아 수면을 높인다. 취수구는 그 물을 관으로 받아들이는 입구다.', p: { pick: 'reservoir' }, view: view(28, 22, 10.5, [-2.4, 0.5, 0]) },
  { title: '수압관', text: '관을 따라 내려갈수록 관 속의 압력이 높아진다. 높이가 압력으로 바뀌는 것이다.', p: { pick: 'pipe' }, view: view(0, 8, 10.5, [-1.4, -0.1, 0]) },
  { title: '수차', text: '나선형 케이싱이 물을 수차의 둘레로 고르게 보낸다. 물은 안쪽으로 감겨 들어와 수차를 돌리고 아래로 빠진다.', p: { pick: 'turbine' }, view: view(10, 46, 7, [0, -0.85, 0]) },
  { title: '발전기', text: '수차와 같은 축에 발전기의 회전자가 달려 있다. 자극이 튀어나온 회전자가 천천히 돈다.', p: { pick: 'generator' }, view: view(24, 30, 7, [0, -0.1, 0]) },
  { title: '흡출관과 방수로', text: '수차를 지난 물은 끝이 물에 잠긴 관을 지나 방수로로 나간다.', p: { pick: 'tail' }, view: view(16, 12, 9, [0.9, -1.1, 0]) },
  { title: '낙차', text: '위 수면과 방수면의 높이 차가 총낙차 $H_g$ 다. 관에서 잃는 손실낙차 $h_l$ 을 빼면 수차가 쓰는 유효낙차 $H$ 가 된다.', p: { pick: 'head' }, view: view(0, 6, 12.5, [-0.35, -0.1, 0]) },
];

/** 물의 높이가 수압관의 압력이 되고, 수차와 발전기를 거쳐 전기가 되는 차례 */
export default function HydroPlant() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const { step, p, guide } = useGuided(STEPS);
  return (
    <FigFrame title="수력발전소 안을 흐르는 물" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.78} label="저수지, 댐, 수압관, 수차, 발전기, 방수로로 이어지는 수력발전소의 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * 8).toFixed(1)}초`} />
            <Guide {...guide} />
            <p className="fig-note">크기의 비율은 실제와 다르고, 도는 빠르기는 느리게 그렸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
