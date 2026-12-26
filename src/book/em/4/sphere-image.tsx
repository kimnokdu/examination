import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { sphereForce } from './images.math';
import type { SphereParams } from './sphere-image.scene';

const scene = () => import('./sphere-image.scene');
const VIEW = { az: 12, el: 15, dist: 14.2, target: [0.6, 0, 0] as [number, number, number] };
const STEPS: { title: string; text: string; p: SphereParams; view: typeof VIEW }[] = [
  { title: '접지한 구', text: '땅에서 −전하가 올라와 구에 남는다. +Q를 보는 쪽이 가장 짙은 파랑이다. 선은 겉면에 직각으로 들어가고, 구에서 나가는 선은 없다.', p: { d: 2, grounded: true, image: false }, view: VIEW },
  { title: '영상전하 하나', text: '구를 치우고 안쪽에 −전하 하나를 놓아도 바깥의 선은 그대로다. 크기는 (a/d)Q, 자리는 중심에서 a²/d인 곳이다.', p: { d: 2, grounded: true, image: true }, view: VIEW },
  { title: '접지하지 않은 구', text: '전체 전하가 0이어야 한다. 가까운 쪽은 −(파랑), 먼 쪽은 +(빨강)로 갈라지고, 들어온 만큼의 선이 먼 쪽에서 다시 나간다.', p: { d: 2, grounded: false, image: false }, view: VIEW },
  { title: '영상전하 둘', text: '−(a/d)Q 옆에, 전체를 0으로 되돌리는 +(a/d)Q를 중심에 더한다. 바깥의 선은 그대로다.', p: { d: 2, grounded: false, image: true }, view: VIEW },
];
const GROUND = [{ value: true, label: '접지한 구' }, { value: false, label: '접지 안 한 구' }] as const;
const MODES = [{ value: false, label: '실제 모습' }, { value: true, label: '영상전하' }] as const;

/** 구에 생긴 전하를 구 안의 영상전하로 바꿔도 바깥은 같고, 접지하지 않으면 중심에 하나가 더 있다 */
export default function SphereImage() {
  const { step, p, change, guide } = useGuided(STEPS);
  const q = 1 / p.d;
  return (
    <FigFrame title="도체구와 영상전하">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.82} label="도체구 앞의 점전하에서 나온 전기력선과 구 겉면에 생긴 전하, 구 안의 영상전하를 보이는 3D 그림" />
          <div className="fig-body">
            <Guide {...guide} />
            <Seg label="구의 접지" options={GROUND} value={p.grounded} onChange={(grounded) => change({ grounded })} />
            <Seg label="보는 모습" options={MODES} value={p.image} onChange={(image) => change({ image })} />
            <Slider label="거리 d" min={1.4} max={2.8} step={0.1} value={p.d} onChange={(d) => change({ d })} format={(d) => `${d.toFixed(1)} a`} />
            <p className="fig-note">{`영상전하 −${q.toFixed(2)}Q는 중심에서 ${q.toFixed(2)}a인 곳이다.${p.grounded ? '' : ` 중심에는 +${q.toFixed(2)}Q를 더 둔다.`} 흡인력은 Q²/(4πε₀a²)의 ${sphereForce(1, p.d, p.grounded).toFixed(3)}배다.`}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
