import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { PlaneParams } from './mirror-plane.scene';

const scene = () => import('./mirror-plane.scene');
const VIEWS = { main: { az: 26, el: 17, dist: 14.6 }, side: { az: 0, el: 5, dist: 14.6 }, top: { az: 20, el: 52, dist: 14.6 } } as const;
const STEPS: { title: string; text: string; p: PlaneParams; view: { az: number; el: number; dist: number } }[] = [
  { title: '실제 모습', text: '접지한 판에 −전하가 끌려 나온다. +Q에서 나온 전기력선은 판에 직각으로 들어간다. 판이 짙게 파란 곳일수록 −전하가 빽빽하다.', p: { d: 1.2, image: false }, view: VIEWS.main },
  { title: '영상전하로 바꾼 모습', text: '판을 치우고 거울 자리에 −Q를 놓았다. 판이 있던 면 위쪽의 선은 하나도 달라지지 않는다. 아래쪽의 옅은 선은 셈에만 있는 것이다.', p: { d: 1.2, image: true }, view: VIEWS.main },
  { title: '옆에서 보면 거울', text: '위와 아래의 선은 그 면을 거울로 한 쌍이다. 그래서 면에 닿는 곳에서 두 전하의 면에 나란한 전계가 지워지고 직각 성분만 남는다.', p: { d: 1.2, image: true }, view: VIEWS.side },
  { title: '가까이 가져가면', text: '거리가 줄면 −전하가 발 밑에 더 몰리고, 끄는 힘은 거리의 제곱에 반비례해 커진다. 화살표 길이가 그 힘이다.', p: { d: 0.8, image: false }, view: VIEWS.top },
];
const MODES = [{ value: false, label: '실제 모습' }, { value: true, label: '영상전하' }] as const;

/** 판 위쪽의 전기력선은 판에 모인 전하를 영상전하 하나로 바꾸어도 똑같다 */
export default function MirrorPlane() {
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="접지 도체판과 영상전하">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.86} label="접지 도체판 위의 점전하에서 나온 전기력선과, 판을 치우고 거울 자리에 영상전하를 놓은 모습의 3D 그림" />
          <div className="fig-body">
            <Guide {...guide} />
            <Seg label="보는 모습" options={MODES} value={p.image} onChange={(image) => change({ image })} />
            <Slider label="거리 d" min={0.8} max={1.8} step={0.05} value={p.d} onChange={(d) => change({ d })} format={(d) => `힘 ${(1.2 / d) ** 2 >= 9.995 ? ((1.2 / d) ** 2).toFixed(1) : ((1.2 / d) ** 2).toFixed(2)}배`} />
            <p className="fig-note">힘의 배수는 첫 장면의 거리일 때를 1로 한 값이다. 선의 방향과 모양은 식대로이고, 판은 끝없이 넓지만 둥글게 잘라 그렸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
