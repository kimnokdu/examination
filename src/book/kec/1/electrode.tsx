import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { ElectrodeParams } from './electrode.scene';

const scene = () => import('./electrode.scene');
const WHOLE: View = { az: 18, el: 10, dist: 14.5, target: [0.35, 0.45, 0] };
const SOIL: View = { az: 6, el: 8, dist: 10, target: [0.45, -0.9, 0] };
const PIPE: View = { az: 30, el: 8, dist: 11.5, target: [0.1, 0.5, 0] };
const TOP: View = { az: 14, el: 12, dist: 10, target: [0.6, 2.2, 0] };
const STEPS: { title: string; text: string; p: ElectrodeParams; view: View }[] = [
  { title: '땅속에서 단자까지', view: WHOLE, p: { place: 'side', focus: 'met' }, text: '**접지극**은 땅과 닿는 금속이다. **접지도체**가 접지극에서 올라와 **주접지단자**에 닿는다.' },
  { title: '얼마나 깊이 묻나', view: SOIL, p: { place: 'side', focus: 'depth' }, text: '고압 이상 전기설비와 변압기 중성점 접지의 접지극은 지표면에서 **지하 0.75 m 이상** 깊이에 묻는다.' },
  { title: '철주에서 떼어 묻는다', view: SOIL, p: { place: 'side', focus: 'apart' }, text: '접지도체가 철주 같은 금속체를 따라가면, 접지극은 땅속에서 그 금속체와 **1 m 이상** 떼어 묻는다.' },
  { title: '밑면 아래라면', view: SOIL, p: { place: 'under', focus: 'apart' }, text: '접지극을 철주 **밑면에서 0.3 m 이상 더 깊이** 묻으면 1 m 를 떼지 않아도 된다.' },
  { title: '덮어 보호하는 범위', view: PIPE, p: { place: 'side', focus: 'cover' }, text: '사람이 닿을 우려가 있는 고정 접지도체는 **지하 0.75 m 부터 지표상 2 m 까지** 합성수지관 등으로 덮는다.' },
  { title: '한 곳에 모은다', view: TOP, p: { place: 'side', focus: 'top' }, text: '**주접지단자**에는 접지도체, 보호도체, 등전위본딩 도체를 접속한다. 수도관도 본딩 도체로 이어진다.' },
];

/** 접지극의 깊이, 철주와의 거리, 덮는 범위가 땅의 어디를 말하는지 알게 된다 */
export default function Electrode() {
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="접지극과 접지도체">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.9} label="철주 옆 땅속의 접지극에서 접지도체가 올라와 주접지단자에 이어진 3D 그림" />
          <div className="fig-body">
            <Guide {...guide} />
            <Seg label="접지극의 자리" options={[{ value: 'side', label: '철주 옆' }, { value: 'under', label: '밑면 아래' }] as const} value={p.place} onChange={(place) => change({ place })} />
            <p className="fig-note">길이는 m 비율대로 그렸다. 접지극의 길이 1.5 m 와 철주의 크기는 예다. 고압 이상에서의 모습이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
