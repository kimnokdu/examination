import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { WireLoopParams } from './wire-loop-field.scene';

const scene = () => import('./wire-loop-field.scene');
const WIRE: View = { az: 24, el: 32, dist: 10.4 };
const LOOP: View = { az: 24, el: 24, dist: 10.8 };
const STEPS: { title: string; text: string; p: WireLoopParams }[] = [
  { title: '곧은 도선에 위로 흐른다', p: { shape: 'wire', dir: 1 }, text: '자계는 도선을 감는 **원**이다. 오른손 엄지를 전류 쪽인 위로 세우면, 감아쥔 네 손가락이 자계의 방향이다.' },
  { title: '전류를 뒤집는다', p: { shape: 'wire', dir: -1 }, text: '엄지를 아래로 내리면 손가락도 거꾸로 돈다. 자계의 크기는 그대로다.' },
  { title: '도선을 둥글게 만다', p: { shape: 'loop', dir: 1 }, text: '도선의 어느 조각에서나 자계가 고리 **안쪽을 같은 쪽으로** 지난다. 그래서 안쪽에 자계가 모인다. 여기서는 위쪽이다.' },
  { title: '고리의 전류를 뒤집는다', p: { shape: 'loop', dir: -1 }, text: '이번에는 네 손가락을 **전류**를 따라 감는다. 엄지가 가리키는 아래쪽이 고리 안의 자계다.' },
];

/** 전류를 뒤집으면 자계도 뒤집히고, 도선을 말면 자계가 고리 안쪽에 한 방향으로 모인다 */
export default function WireLoopField() {
  const { p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="곧은 전류와 둥근 전류의 자계">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={p.shape === 'wire' ? WIRE : LOOP} big={big} aspect={0.8} label="도선에 흐르는 전류와 그 둘레를 도는 자계를 화살표로 보인 3D 그림" />
          <div className="fig-body">
            <Guide {...guide} />
            <Seg label="도선의 모양" options={[{ value: 'wire', label: '곧은 도선' }, { value: 'loop', label: '둥근 고리' }] as const} value={p.shape} onChange={(shape) => change({ shape })} />
            <Seg label="전류의 방향" options={p.shape === 'wire' ? [{ value: 1, label: '위로' }, { value: -1, label: '아래로' }] as const : [{ value: 1, label: '위에서 볼 때 ↺' }, { value: -1, label: '위에서 볼 때 ↻' }] as const} value={p.dir} onChange={(dir) => change({ dir })} />
            <p className="fig-note">{p.shape === 'wire' ? '굵은 자계 화살표의 길이가 크기다. 가장 안쪽 원의 2배, 3배 거리에서 길이가 2분의 1, 3분의 1이다.' : '고리 한가운데의 굵은 화살표는 앞의 곧은 도선과 같은 전류, 같은 배율로 그렸다. 가는 선은 자계의 방향을 따라 그은 것이다.'}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
