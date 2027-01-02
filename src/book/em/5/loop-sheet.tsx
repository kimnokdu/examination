import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { SheetParams } from './loop-sheet.scene';

const scene = () => import('./loop-sheet.scene');
const VIEW: View = { az: 24, el: 24, dist: 10.8 };
const STEPS: { title: string; text: string; p: SheetParams }[] = [
  { title: '둥근 전류의 자계', p: { what: 'loop', dir: 1 }, text: '위에서 볼 때 시계 반대쪽으로 도는 전류다. 오른손을 전류 쪽으로 감으면 엄지, 곧 모멘트 **M**이 위를 향한다.' },
  { title: '판자석으로 바꾼다', p: { what: 'sheet', dir: 1 }, text: '고리를 테두리로 하는 얇은 **판자석**을 놓았다. 위가 N 면이다. 판 바깥의 선은 **하나도 달라지지 않는다**.' },
  { title: '판자석을 뒤집는다', p: { what: 'sheet', dir: -1 }, text: 'N 면을 아래로 두면 선의 방향과 M이 함께 뒤집힌다.' },
  { title: '전류를 뒤집은 것과 같다', p: { what: 'loop', dir: -1 }, text: '전류를 거꾸로 흘린 고리도 선이 똑같다. **그 면을 마주 보았을 때 전류가 시계 반대로 돌면 N 면**이다.' },
];

/** 고리 전류와 같은 테두리의 판자석은 밖에서 같은 자계를 만들고, N 면은 오른손 엄지 쪽이다 */
export default function LoopSheet() {
  const { p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="고리 전류와 판자석">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={VIEW} big={big} aspect={0.8} label="둥근 전류와 원판 판자석이 만드는 같은 모양의 자력선을 그린 3D 그림" />
          <div className="fig-body">
            <Guide {...guide} />
            <Seg label="놓은 것" options={[{ value: 'loop', label: '고리 전류' }, { value: 'sheet', label: '판자석' }] as const} value={p.what} onChange={(what) => change({ what })} />
            <Seg label="모멘트의 방향" options={[{ value: 1, label: 'M 위로' }, { value: -1, label: 'M 아래로' }] as const} value={p.dir} onChange={(dir) => change({ dir })} />
            <p className="fig-note">판은 두께가 있어 보이게 그렸지만, 아주 얇아야 두 자계가 같다. M의 화살표는 방향만 나타낸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
