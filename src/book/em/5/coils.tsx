import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { TORUS, wires } from './ampere.math';
import type { CoilParams } from './coils.scene';

const scene = () => import('./coils.scene');
const SIDE: View = { az: 22, el: 16, dist: 12 };
const NEAR: View = { az: 14, el: 14, dist: 8.6, target: [0, 0.3, 0] };
const OVER: View = { az: 20, el: 42, dist: 10.6 };
const STEPS: { title: string; text: string; p: CoilParams; view: View }[] = [
  { title: '솔레노이드의 자계', view: SIDE, p: { kind: 'solenoid', path: false, r: 1.55 }, text: '코일 속에서는 자계가 **나란하고 고르다**. 양 끝을 나오면 퍼지면서 약해진다. 이 선은 그림의 코일 치수로 셈해 그은 것이다.' },
  { title: '네모 길로 한 바퀴', view: NEAR, p: { kind: 'solenoid', path: true, r: 1.55 }, text: '아주 길다고 보면 바깥 변은 자계가 0, 두 세로 변은 자계와 직각이다. **속의 변 하나**만 남는다. 이 길을 꿰뚫는 도선은 공으로 표시한 5가닥이다.' },
  { title: '양 끝을 이으면 토로이드', view: OVER, p: { kind: 'toroid', path: true, r: 1.55 }, text: '코일을 둥글게 이으면 끝이 없어진다. 코일 속을 도는 길은 구멍 쪽에서 올라오는 도선 24가닥을 모두 감싼다.' },
  { title: '구멍에서 돌면', view: OVER, p: { kind: 'toroid', path: true, r: 0.75 }, text: '구멍을 도는 길 안에는 전류가 없다. 자계는 **0**이다.' },
  { title: '바깥에서 돌면', view: OVER, p: { kind: 'toroid', path: true, r: 2.35 }, text: '안쪽에서 올라온 전류가 바깥쪽에서 모두 내려간다. 길 안의 합이 0이라 바깥의 자계도 **0**이다.' },
];

/** 솔레노이드와 토로이드에서 길을 어디에 잡느냐에 따라 감싼 전류가 달라지고, 자계는 코일 속에만 남는다 */
export default function Coils() {
  const { step, p, change, guide } = useGuided(STEPS);
  const { up, down } = wires(p.r);
  return (
    <FigFrame title="솔레노이드와 토로이드">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.8} label="길게 감은 코일과 고리로 감은 코일, 그 속의 자계와 한 바퀴 도는 길" />
          <div className="fig-body">
            <Guide {...guide} />
            {p.kind === 'toroid' && (
              <>
                <Slider label="반지름 r" min={0.55} max={2.45} step={0.1} value={p.r} onChange={(r) => change({ r })} format={(v) => `${(v / TORUS.R).toFixed(2)}배`} />
                <p className="fig-note">길 안의 전류: 올라옴 {up}I, 내려감 {down}I → 합 <strong>{up - down ? `${up - down}I` : '0'}</strong>. 반지름은 코일 속 가운데 원에 견준 값이다. 자계 화살표의 길이가 크기다.</p>
              </>
            )}
            {p.kind === 'solenoid' && p.path && <p className="fig-note">길이는 이 코일이 아주 긴 코일의 한 토막이라고 보고 그렸다.</p>}
          </div>
        </>
      )}
    </FigFrame>
  );
}
