import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { SurgeParams } from './surge-plant.scene';

const scene = () => import('./surge-plant.scene');
const view = (az: number, el: number, dist: number, target: [number, number, number]): View => ({ az, el, dist, target });
const WHOLE = view(12, 12, 14, [-0.1, 0, 0]);
const STEPS: { title: string; text: string; p: SurgeParams; view: View }[] = [
  { title: '댐에서 발전소까지', text: '물은 압력수로를 거의 수평으로 간 뒤, 조압수조를 지나 수압관에서 급하게 떨어진다.', p: { closing: false, pick: 'all' }, view: WHOLE },
  { title: '댐과 취수구', text: '댐이 만든 수면 아래에 취수구를 두어, 물 위의 부유물과 바닥의 흙이 덜 들어오게 한다.', p: { closing: false, pick: 'dam' }, view: view(28, 20, 10, [-2.6, 0.2, 0]) },
  { title: '압력수로', text: '관을 가득 채워 압력을 가진 채 흐른다. 마찰 때문에 조압수조의 수위는 저수지보다 조금 낮다.', p: { closing: false, pick: 'tunnel' }, view: view(0, 8, 11.5, [-1.3, 0.3, 0]) },
  { title: '수압관', text: '낙차 대부분을 여기서 내려온다. 아래로 갈수록 압력이 높아 관의 두께를 늘린다.', p: { closing: false, pick: 'penstock' }, view: view(16, 14, 10.5, [1.5, -0.7, 0]) },
  { title: '밸브를 급히 닫으면', text: '1초 뒤 밸브가 닫힌다. 갈 곳을 잃은 압력수로의 물이 조압수조로 올라가고, 수위가 오르내리며 잦아든다.', p: { closing: true, pick: 'tank' }, view: view(8, 12, 11.5, [0, 0.3, 0]) },
];

/** 밸브를 닫아도 압력수로의 물은 멈추지 않고 조압수조로 올라가며 충격을 받아 준다 */
export default function SurgePlant() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const { step, p, guide } = useGuided(STEPS);
  return (
    <FigFrame title="댐, 조압수조, 수압관" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.74} label="댐, 압력수로, 조압수조, 수압관, 발전소로 이어지는 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * 8).toFixed(1)}초`} />
            <Guide {...guide} />
            <p className="fig-note">크기와 시간은 실제와 다르다. 실제의 수위 진동은 몇 분에 걸쳐 일어난다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
