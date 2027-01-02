import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { pairForce } from './force.math';
import type { ParallelParams } from './parallel-wires.scene';

const scene = () => import('./parallel-wires.scene');

/** 한 도선의 자계가 다른 도선을 지나는 방향을 보면, 같은 방향의 전류가 왜 끌어당기는지 알게 된다 */
export default function ParallelWires() {
  const [same, setSame] = useState(true);
  const [cm, setCm] = useState(14);
  const p = useMemo<ParallelParams>(() => ({ same, d: cm / 100 }), [same, cm]);
  const f = Math.abs(pairForce(100, 100, p.d).onRight[0]) * 1000;
  return (
    <FigFrame title="나란한 두 전류 사이의 힘">
      {(big) => (
        <>
          <Stage scene={scene} params={p} big={big} aspect={0.8} label="나란히 선 두 도선과 왼쪽 전류의 자계, 두 도선이 받는 힘" />
          <div className="fig-body">
            <p className="legend-row"><span style={{ color: 'var(--force)' }}>■ 힘 F</span> <span style={{ color: 'var(--ph-b)' }}>■ I₁의 자속밀도 B</span> <span style={{ color: 'var(--flow)' }}>■ 전류 I₁, I₂</span></p>
            <Seg label="두 전류의 방향" options={[{ value: true, label: '같은 방향' }, { value: false, label: '반대 방향' }] as const} value={same} onChange={setSame} />
            <Slider label="간격 d" min={10} max={20} step={1} value={cm} onChange={setCm} format={(v) => `${v} cm`} />
            <p className="fig-note">왼쪽 전류 I₁과 오른쪽 전류 I₂는 100 A씩이다. 도선 1 m가 <strong>{f.toFixed(1)} mN</strong>의 힘으로 {same ? '서로 끌린다' : '서로 밀린다'}. {same ? 'I₂도 위로 흐르니 힘이 I₁ 쪽을 향한다.' : '자계는 그대로인데 I₂가 아래로 흐르니 힘이 바깥을 향한다.'}</p>
            <p className="legend-row">힘과 자계의 화살표 길이가 크기다. 두 도선이 받는 힘은 크기가 같다. 화살표는 겹치지 않게 높이를 달리했다. 자계는 I₁이 만든 것만 그렸고, I₂의 도선을 앞에서 뒤로 지난다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
