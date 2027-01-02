import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { PotentialParams } from './vector-potential.scene';

const scene = () => import('./vector-potential.scene');
const VIEW: View = { az: 22, el: 24, dist: 11.2 };
/** 네모를 뒤로 지나는 B 가 점으로 보이지 않게 더 돌려 본다 */
const SIDE: View = { az: 44, el: 20, dist: 11.2 };
const STEPS: { title: string; text: string; p: PotentialParams }[] = [
  { title: 'A는 전류를 따라간다', p: { shape: 'wire', show: 'a' }, text: '그린 자리에서 직선 전류의 **A**는 모두 전류와 같은 쪽이다. 도선에서 멀수록 짧아진다.' },
  { title: 'A가 달라지는 곳에 B가 감긴다', p: { shape: 'wire', show: 'ab' }, text: '옆으로 갈수록 A가 줄어드는 것이 **회전**이다. 그 회전인 B는 도선을 감아 돈다.' },
  { title: '네모 길을 한 바퀴', p: { shape: 'wire', show: 'loop' }, text: '안쪽 변의 긴 A를 따라 오르고 바깥 변의 짧은 A를 거슬러 내린다. 남는 차가 네모를 지나는 **자속**이다.' },
  { title: '솔레노이드의 A', p: { shape: 'coil', show: 'ab' }, text: '속에만 B가 있다. A는 코일의 전류처럼 축을 감아 도는데, **B가 0인 바깥에도 있다**.' },
  { title: '바깥의 원을 한 바퀴', p: { shape: 'coil', show: 'loop' }, text: '원 위에는 B가 없지만 A를 한 바퀴 더한 값은 0이 아니다. 원이 두른 코일 속의 **자속**이다.' },
];

/** A 는 전류를 따라가고 그 회전이 B 이며, 닫힌 길에서 A 를 더하면 지나는 자속이 된다 */
export default function VectorPotential() {
  const { p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="전류, 벡터 포텐셜, 자속밀도">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={p.shape === 'wire' && p.show === 'loop' ? SIDE : VIEW} big={big} aspect={0.82} label="직선 도선과 솔레노이드 둘레의 벡터 포텐셜과 자속밀도를 화살표로 보인 3D 그림" />
          <div className="fig-body">
            <Guide {...guide} />
            <Seg label="도선의 모양" options={[{ value: 'wire', label: '직선 도선' }, { value: 'coil', label: '솔레노이드' }] as const} value={p.shape} onChange={(shape) => change({ shape })} />
            <Seg label="보이는 것" options={[{ value: 'a', label: 'A만' }, { value: 'ab', label: 'A와 B' }, { value: 'loop', label: '닫힌 길' }] as const} value={p.show} onChange={(show) => change({ show })} />
            <p className="fig-note">{p.shape === 'wire' ? '화살표의 길이가 크기다. A와 B는 배율이 다르다. A는 가장 바깥 원보다 더 먼 한 곳을 0으로 놓고 그렸다.' : '긴 코일의 가운데 토막이다. 화살표의 길이가 크기이고, A와 B는 배율이 다르다.'}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
