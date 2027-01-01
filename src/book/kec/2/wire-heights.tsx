import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { BASE, DROP, height, LINE, type Place } from './heights.math';
import type { View } from '../../../stage/types';

const scene = () => import('./wire-heights.scene');
const RELAX = [{ value: false, label: '원칙' }, { value: true, label: '조건부 완화' }] as const;

const STEPS: { title: string; p: { place: Place; relax: boolean }; view: View; text: string }[] = [
  { title: '도로를 건널 때', p: { place: 'road', relax: false }, view: { az: 24, el: 16, dist: 13.5, target: [0, 1.3, 0] },
    text: '인입선은 노면에서 **5 m**, 가공전선은 지표에서 **6 m** 이상이다. 인입선만 기술상 부득이하고 교통에 지장이 없을 때 3 m로 낮출 수 있다.' },
  { title: '철도를 건널 때', p: { place: 'rail', relax: false }, view: { az: 32, el: 18, dist: 13.5, target: [0, 1.5, 0] },
    text: '둘 다 **레일면**에서 **6.5 m** 이상이다. 낮출 수 있는 조건이 없다.' },
  { title: '횡단보도교 위', p: { place: 'bridge', relax: false }, view: { az: 30, el: 14, dist: 15, target: [0, 1.8, 0] },
    text: '보도교의 **노면**에서 잰다. 인입선 **3 m**, 가공전선 **3.5 m**다. 절연전선·다심형·케이블인 가공전선은 3 m다.' },
  { title: '그 밖의 곳', p: { place: 'other', relax: false }, view: { az: 28, el: 18, dist: 13.5, target: [0, 1.2, 0] },
    text: '인입선 **4 m**, 가공전선 **5 m**다. 완화하면 2.5 m와 4 m다.' },
];

/** 저압 인입선과 가공전선의 최저 높이를 곳마다 같은 비율로 세워 견준다. 어느 쪽이 더 높아야 하는지가 한눈에 보인다 */
export default function WireHeights() {
  const { step, p, change, guide } = useGuided(STEPS);
  const [d, l] = [height(DROP, p.place, p.relax), height(LINE, p.place, p.relax)];
  const note = !p.relax ? '완화 조건이 없는 원칙 값이다.'
    : p.place === 'road' ? '인입선: 기술상 부득이하고 교통에 지장이 없을 때. 가공전선은 도로 횡단에 완화가 없다.'
      : p.place === 'rail' ? '철도 횡단에는 완화가 없다.'
        : p.place === 'bridge' ? '가공전선: 저압 절연전선, 다심형 전선, 케이블일 때. 인입선은 그대로 3 m다.'
          : '인입선: 부득이하고 지장 없을 때. 가공전선: 도로 이외의 곳 또는 옥외 조명용(절연전선·케이블).';
  return (
    <FigFrame title="인입선과 가공전선의 높이">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.8}
            label={`${step.title}: 저압 인입선 ${d} m, 저압 가공전선 ${l} m${BASE[p.place] ? '(바닥에서 뜬 면에서 잰다)' : ''}`} />
          <div className="fig-body">
            <Seg label="높이의 조건" options={RELAX} value={p.relax} onChange={(relax) => change({ relax })} />
            <p className="fig-note" style={{ minHeight: '3.4em' }}>{note}</p>
            <Guide {...guide} />
            <p className="fig-note">높이의 비율은 같게 그렸다. 전선의 굵기와 지지물 사이의 거리, 보도교 높이(4.5 m)는 보기다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
