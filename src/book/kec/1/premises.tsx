import { useRef } from 'react';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { PremisesParams } from './premises.scene';

const scene = () => import('./premises.scene');
const view = (az: number, el: number, dist: number, target: [number, number, number]): View => ({ az, el, dist, target });
const WHOLE = view(16, 20, 12, [-0.5, 1.35, -0.3]);
const STEPS: { title: string; text: string; p: PremisesParams; view: View }[] = [
  { title: '길에서 집까지', text: '왼쪽 전주에 걸친 전선에서 전기가 내려와 A 집에 들고, 거기서 B 집으로도 간다. 끌어서 돌려 보자.', p: { pick: 'all', mid: false }, view: WHOLE },
  { title: '지지물', text: '전선을 떠받치는 것을 주된 목적으로 하는 시설물이다. 목주, 철주, 철근콘크리트주, 철탑이 있다.', p: { pick: 'pole', mid: false }, view: WHOLE },
  { title: '전선로', text: '전주 사이의 전선과 그것을 지지하는 시설물을 함께 이른다. 전선 한 가닥만이 아니다.', p: { pick: 'line', mid: false }, view: view(40, 24, 12, [-0.9, 1.4, -0.5]) },
  { title: '가공인입선', text: '지지물에서 떠나 다른 지지물을 거치지 않고 수용장소의 붙임점에 이르는 가공전선이다.', p: { pick: 'drop', mid: false }, view: view(6, 16, 10, [-1.6, 1.8, 0]) },
  { title: '인입선', text: '가공인입선에 건물 옆면을 타고 인입구까지 가는 전선을 더해 **인입선**이라 한다.', p: { pick: 'inlet', mid: false }, view: view(12, 14, 9.5, [-1.3, 1.6, 0.3]) },
  { title: '이웃 연결 인입선', text: 'A 의 인입선에서 갈라져 지지물을 거치지 않고 B 의 인입구에 이른다. 중간에 전주를 세워 보면 이름이 달라진다.', p: { pick: 'shared', mid: false }, view: view(8, 20, 10.5, [0.4, 1.3, 0]) },
];

/** 지지물을 거치는지, 어디서 갈라지는지가 인입선의 이름을 정한다 */
export default function Premises() {
  const host = useRef<HTMLElement>(null);
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="길가 전주에서 두 집까지" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.8} label="전주 두 개의 가공전선로, 전주에서 A 집 벽으로 가는 인입선, A 집에서 B 집으로 갈라지는 전선의 3D 그림" />
          <div className="fig-body">
            <Guide {...guide} />
            <Seg label="갈라진 전선의 중간에 지지물" options={[{ value: false, label: '중간에 전주 없음' }, { value: true, label: '중간에 전주 있음' }]} value={p.mid} onChange={(mid) => change({ mid, pick: 'shared' })} />
            <p className="fig-note">{p.mid ? '지지물을 거쳤으므로 갈라진 전선은 이웃 연결 인입선이 아니다.' : 'A 에서 B 로 지지물 없이 건너간다. 크기와 거리는 실제와 다르다.'}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
