import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { MagnetParams } from './magnet-lines.scene';

const scene = () => import('./magnet-lines.scene');
const ALL: View = { az: 26, el: 14, dist: 11.4 };
const NEAR: View = { az: 24, el: 10, dist: 8.2 };
const STEPS: { title: string; text: string; view: View; p: MagnetParams }[] = [
  { title: '바깥에서는 N에서 S로', view: ALL, p: { show: 'out' }, text: '자력선은 N극에서 나와 크게 돌아 S극으로 들어간다. 촘촘한 극 가까이가 세고, 멀어지며 성겨진다.' },
  { title: '속의 B는 S에서 N으로', view: NEAR, p: { show: 'b' }, text: '속을 비추면 선이 끊기지 않고 **S에서 N으로** 이어진다. 자속밀도 **B**의 선은 처음도 끝도 없는 고리다.' },
  { title: '속의 H는 거꾸로다', view: NEAR, p: { show: 'h' }, text: '자계의 세기 **H**의 선은 N 면에서 S 면으로 간다. 속에서도 **N에서 S 쪽**이라, 바깥과 달리 B와 반대다.' },
  { title: '가운데를 자르면', view: ALL, p: { show: 'cut' }, text: '잘린 면에 새 S극과 새 N극이 생겨 자석이 둘이 된다. 아무리 잘라도 한 극만 떼어 낼 수 없다.' },
];

/** 자석의 자속선은 바깥에서 N→S, 속에서 S→N 으로 이어지고, 잘라도 두 극이 함께 생긴다 */
export default function MagnetLines() {
  const { step, p, guide } = useGuided(STEPS);
  return (
    <FigFrame title="막대자석의 자력선">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.95} label="막대자석 둘레와 속의 자력선을 그린 3D 그림" />
          <div className="fig-body">
            <Guide {...guide} />
            <p className="fig-note">네모 막대가 곧게 자화되었다고 보고 셈한 선이다. 축 가까이에서 멀리 도는 선은 그림 밖에서 끊었다. 속의 굵은 화살표는 방향만 나타낸다. 이 자석의 가운데에서 H는 B/μ₀보다 훨씬 작다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
