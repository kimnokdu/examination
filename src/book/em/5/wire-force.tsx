import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { WireForceParams } from './wire-force.scene';

const scene = () => import('./wire-force.scene');
const VIEW: View = { az: 28, el: 22, dist: 10.6 };
const STEPS: { title: string; text: string; p: WireForceParams }[] = [
  { title: '전류가 앞으로 흐른다', p: { theta: 90, side: 1 }, text: '왼손의 검지를 N극에서 S극 쪽, 중지를 전류 쪽으로 편다. 두 손가락에 직각으로 편 엄지가 **위**를 가리킨다. 도선은 위로 밀린다.' },
  { title: '전류를 뒤집는다', p: { theta: 90, side: -1 }, text: '중지를 뒤쪽으로 돌리면 엄지가 아래를 향한다. 힘의 크기는 그대로다.' },
  { title: '도선을 비스듬히 놓는다', p: { theta: 30, side: 1 }, text: '자계와 30°를 이루면 힘은 **절반**이다. 자계를 가로지르는 몫만 힘을 받는다.' },
  { title: '자계와 나란히 놓는다', p: { theta: 0, side: 1 }, text: '전류가 자계를 따라 흐르면 가로지르는 몫이 없다. 힘은 **0**이다.' },
];

/** 힘은 전류와 자계에 모두 직각이고, 자계를 가로지르는 만큼만 생긴다 */
export default function WireForce() {
  const { p, change, guide } = useGuided(STEPS);
  const share = Math.sin((p.theta * Math.PI) / 180);
  return (
    <FigFrame title="자계 속의 도선이 받는 힘">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={VIEW} big={big} aspect={0.8} label="N극과 S극 사이에 놓인 도선과 그 전류, 도선이 받는 힘의 화살표" />
          <div className="fig-body">
            <p className="legend-row"><span style={{ color: 'var(--force)' }}>■ 엄지: 힘 F</span> <span style={{ color: 'var(--ph-b)' }}>■ 검지: 자속밀도 B</span> <span style={{ color: 'var(--flow)' }}>■ 중지: 전류 I</span></p>
            <Guide {...guide} />
            {share > 0.01 && <Seg label="전류의 방향" options={[{ value: 1, label: '앞쪽으로' }, { value: -1, label: '뒤쪽으로' }] as const} value={p.side} onChange={(side) => change({ side })} />}
            <Slider label="각 θ" min={0} max={180} step={10} value={p.theta} onChange={(theta) => change({ theta })} format={(v) => `${v}°`} />
            <p className="fig-note">θ는 전류와 자계 사이의 각이다. 힘은 직각일 때의 <strong>{Math.round(share * 100)}%</strong>다. 힘 화살표의 길이가 크기다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
