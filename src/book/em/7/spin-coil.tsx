import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Waves, type Wave } from '../../../motion/Waves';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { SPIN, spinCoil } from './motional.math';
import type { SpinCoilParams } from './spin-coil.scene';

const scene = () => import('./spin-coil.scene');
const VIEW: View = { az: 40, el: 22, dist: 10.4 };
const AREA = 2 * SPIN.half * SPIN.len;
const ticks = (k: number) => Array.from({ length: 2 * k + 1 }, (_, i) => [i * Math.PI, `${i * 180}°`] as const);
const TICKS = { 1: ticks(1), 2: ticks(2) };
const pct = (v: number) => `${String(Math.round(v * 100) || 0).replace('-', '−')}%`;

/** 코일 면이 자계와 나란한 순간, 곧 자속이 0인 순간에 기전력이 가장 크다 */
export default function SpinCoil() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(SPIN.period, host);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const p = useMemo<SpinCoilParams>(() => ({ speed }), [speed]);
  const waves = useMemo<Wave[]>(() => [
    { label: '자속', color: 'var(--ph-b)', f: (a) => spinCoil(a).flux / AREA, show: pct, dash: true },
    { label: '기전력', color: 'var(--accent)', f: (a) => (speed * spinCoil(a).emf) / AREA, show: pct },
  ], [speed]);
  return (
    <FigFrame title="평등 자계 속에서 도는 코일" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={VIEW} big={big} aspect={0.68} label="N극과 S극 사이에서 네모난 코일이 돌고, 두 변에 생기는 기전력의 방향을 보이는 그림" />
          <div className="fig-body">
            <p className="legend-row"><span><i style={{ background: 'var(--ph-b)' }} />자계</span><span><i style={{ background: 'var(--text)' }} />면의 수직 방향</span><span><i style={{ background: 'var(--ph-c)' }} />속도</span><span><i style={{ background: 'var(--accent)' }} />기전력</span></p>
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360 * speed)}°`} label="면의 수직 방향과 자계 사이의 각" />
            <Waves clock={clock} waves={waves} turns={speed} range={[-2.15, 2.15]} ticks={TICKS[speed]} label="각에 따른 자속과 기전력" />
            <Seg label="회전속도" options={[{ value: 1, label: '처음 속도' }, { value: 2, label: '두 배 속도' }] as const} value={speed} onChange={setSpeed} />
            <p className="fig-note">각은 면의 수직 방향과 자계 사이의 각이다. 백분율은 자속의 최댓값, 처음 속도일 때 기전력의 최댓값과 견준 것이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
