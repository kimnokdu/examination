import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import type { TurbineKind, TurbineParams } from './turbines.scene';

const scene = () => import('./turbines.scene');
const VIEWS: Record<TurbineKind, View> = {
  pelton: { az: 34, el: 20, dist: 8.6, target: [-0.3, -0.55, 0] },
  francis: { az: 18, el: 44, dist: 10.5, target: [-0.25, -0.55, 0] },
  kaplan: { az: 20, el: 20, dist: 10.5, target: [-0.25, -0.85, 0] },
};
const NOTE: Record<TurbineKind, string> = {
  pelton: '노즐에서 나온 물줄기가 버킷 가운데의 날을 치고 양옆으로 갈라지고, 버킷에서 보면 거꾸로 돌아 나간다. 니들 밸브가 앞뒤로 움직여 유량을 조절한다. 실제 버킷의 끝은 분류를 피해 들어오도록 파여 있다.',
  francis: '물이 케이싱에서 안내날개를 지나 바깥에서 안으로 들어오고, 러너 속에서 방향을 꺾어 아래(축 방향)로 나간다. 구슬은 물의 길만 보인다. 날개 사이로 지나는 모습은 그리지 않았다.',
  kaplan: '안내날개를 지난 물이 아래로 꺾여 프로펠러 꼴 날개를 축 방향으로 지난다. 카플란은 날개의 각도를 부하에 맞추어 바꿀 수 있다. 구슬은 물의 길만 보인다. 날개 사이로 지나는 모습은 그리지 않았다.',
};

/** 세 수차는 물이 날개에 닿는 길이 다르다 */
export default function Turbines() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(2 * Math.PI, host);
  const [kind, setKind] = useState<TurbineKind>('pelton');
  const p = useMemo<TurbineParams>(() => ({ kind }), [kind]);
  return (
    <FigFrame title="펠턴, 프란시스, 카플란 수차" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={VIEWS[kind]} big={big} aspect={0.82} label="고른 수차에서 물이 흐르는 길과 러너가 도는 방향을 보여 주는 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * 2 * Math.PI).toFixed(1)}초`} />
            <Seg label="수차" options={[{ value: 'pelton', label: '펠턴' }, { value: 'francis', label: '프란시스' }, { value: 'kaplan', label: '카플란' }]} value={kind} onChange={setKind} />
            <p className="fig-note">{NOTE[kind]} 굽은 화살표는 러너가 도는 쪽이다. 느리게 그렸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
