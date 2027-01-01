import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { slotStep, spanFactor, spreadFactor } from './coil-span.math';

const scene = () => import('./coil-span.scene');
const view = { az: 25, el: 16, dist: 10 };

/** 나누면 시작 홈이 늘고 폭을 줄이면 돌아오는 변이 가까워진다. */
export default function CoilSpan() {
  const [count, setCount] = useState(2);
  const [slots, setSlots] = useState(5);
  const p = useMemo(() => ({ count, slots }), [count, slots]);
  return <FigFrame title="2극 12홈에서 한 상의 코일 묶음">
    {(big) => <>
      <Stage scene={scene} params={p} view={view} big={big} aspect={0.85} label="철심의 위쪽 홈에서 출발해 왼쪽 둘레를 따라 돌아오는 구리 코일" />
      <div className="fig-body">
        <Seg label="시작 홈" value={count} onChange={setCount} options={[{ value: 1, label: '집중권' }, { value: 2, label: '분포권' }]} />
        <Seg label="코일 폭" value={slots} onChange={setSlots} options={[{ value: 6, label: '전절 6칸' }, { value: 5, label: '단절 5칸' }, { value: 4, label: '단절 4칸' }]} />
        <p className="fig-note">시작 홈 {count}개 · 폭 {slots * slotStep}° · 기본파 권선계수 {(spreadFactor(count) * spanFactor(slots)).toFixed(3)}</p>
        <p className="fig-note">권수가 같은 두 경우다. 구리선 한 줄이 여러 턴을 나타낸다. 끝을 구별하려고 앞뒤로 벌리고 직렬 연결선, 반대쪽 극의 묶음, 다른 두 상의 코일은 뺐다.</p>
      </div>
    </>}
  </FigFrame>;
}
