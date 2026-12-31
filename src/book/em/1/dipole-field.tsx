import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { DipoleParams } from './dipole-field.scene';

const scene = () => import('./dipole-field.scene');
const NEAR: View = { az: 20, el: 14, dist: 4.2 };
const WHOLE: View = { az: 24, el: 16, dist: 11.5 };
const FRONT: View = { az: 0, el: 6, dist: 13, target: [0, 0.4, 0] };
export const STEPS: { title: string; text: string; view: View; p: DipoleParams }[] = [
  { title: '가까이 붙은 두 전하', view: NEAR, p: { show: 'pair', theta: 50 },
    text: '+Q와 −Q가 δ만큼 떨어졌다. 모멘트 **M**은 −에서 + 쪽이다. 뒤의 그림은 δ보다 훨씬 먼 곳의 모습이라 전하를 작게 그렸다.' },
  { title: '전기력선', view: WHOLE, p: { show: 'lines', theta: 50 },
    text: '선은 +에서 나와 크게 돌아 −로 들어간다. 옆(θ=90°)에서는 **M과 반대쪽**을 향한다. 돌려 보아도 같은 모양이다.' },
  { title: '등전위면과 0 V 평면', view: WHOLE, p: { show: 'skins', theta: 50 },
    text: '위쪽은 +, 아래쪽은 −인 면이다. 전위의 크기가 4배인 안쪽 면은 거리가 절반이다. 가운데 **평면 전체가 0 V**다.' },
  { title: '한 점의 전계', view: FRONT, p: { show: 'point', theta: 50 },
    text: '점 P의 전계를 r성분(바깥쪽)과 θ성분(θ가 느는 쪽)으로 나눴다. 아래 막대로 θ를 바꾸어도 화살표 길이는 크기에 비례한다.' },
];

/** 쌍극자의 전계와 전위는 모멘트를 축으로 돌려도 같고, 옆의 평면은 0 V 지만 전계가 있다 */
export default function DipoleField() {
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="쌍극자의 전계와 전위">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.86} label="전기쌍극자의 전기력선, 등전위면, 한 점의 전계를 그린 3D 그림" />
          <div className="fig-body">
            <Guide {...guide} />
            {p.show === 'point' && <Slider label="점 P의 각 θ" min={0} max={180} step={5} value={p.theta} onChange={(theta) => change({ theta })} format={(v) => `${v}°`} />}
          </div>
        </>
      )}
    </FigFrame>
  );
}
