import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { fenceOk, fenceSum, minDistance } from './equipment.math';

const scene = () => import('./fence-gap.scene');
/** 크게 보기는 세로로 길어 더 멀리서 본다 */
const FAR = { az: 10, el: 12, dist: 13, target: [0.1, 0.8, 0] as [number, number, number] };
const VOLTS = [{ value: 22.9, label: '22.9 kV' }, { value: 154, label: '154 kV' }, { value: 345, label: '345 kV' }] as const;

/** 울타리 높이와 충전부까지의 거리를 더한 값이 전압이 정한 합계 이상이어야 해서, 울타리가 낮거나 전압이 높으면 충전부를 더 멀리 둔다 */
export default function FenceGap() {
  const [kv, setKv] = useState<number>(154);
  const [h, setH] = useState(2);
  const [x, setX] = useState(3);
  const params = useMemo(() => ({ kv, h, x }), [kv, h, x]);
  const ok = fenceOk(kv, h, x);
  return (
    <FigFrame title="울타리와 충전부의 거리">
      {(big) => (
        <>
          <Stage scene={scene} params={params} big={big} view={big ? FAR : undefined} aspect={0.75} label={`울타리 높이 ${h} m, 충전부분까지 거리 ${x} m 를 보이는 3D 그림. ${kv} kV 에서 ${ok ? '적합' : '부족'}`} />
          <div className="fig-body">
            <Seg label="사용전압" options={VOLTS} value={kv} onChange={setKv} />
            <Slider label="울타리 높이" min={2} max={3} step={0.1} value={h} onChange={(v) => setH(Math.round(v * 10) / 10)} format={(v) => `${v.toFixed(1)} m`} />
            <Slider label="충전부 거리" min={1} max={8} step={0.1} value={x} onChange={(v) => setX(Math.round(v * 10) / 10)} format={(v) => `${v.toFixed(1)} m`} />
            <p className="fig-note" style={{ minHeight: '8em' }}>
              {`${h.toFixed(1)} + ${x.toFixed(1)} = ${(h + x).toFixed(1)} m, 필요한 합계 ${fenceSum(kv)} m 이상. ${ok ? '적합하다' : `거리가 ${minDistance(kv, h)} m 이상이어야 한다`}.`} 바닥의 칠한 띠는 충전부를 둘 수 없는 곳이다. 충전부분의 높이는 그림이 고른 값이다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
