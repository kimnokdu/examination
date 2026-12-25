import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import type { Shape, SurfaceParams } from './equipotential.scene';

const scene = () => import('./equipotential.scene');
const SHAPES = [{ value: 'one', label: '+ 하나' }, { value: 'opposite', label: '+ 와 −' }, { value: 'same', label: '+ 와 +' }, { value: 'plates', label: '평행판' }] as const;
/** 막대의 처음, 끝, 한 칸과 처음 놓을 값 */
export const RANGE: Record<Shape, { min: number; max: number; step: number; start: number }> = {
  one: { min: 3, max: 12, step: 0.5, start: 6 },
  opposite: { min: -10, max: 10, step: 0.5, start: 3 },
  same: { min: 5, max: 15, step: 0.5, start: 12 },
  plates: { min: 0, max: 100, step: 5, start: 75 },
};
function note(shape: Shape, v: number): string {
  switch (shape) {
    case 'one': return `전위가 ${v} V인 점은 모두 1 nC의 전하에서 ${(9 / v).toFixed(2)} m 떨어져 있다. 그래서 등전위면은 공이다. 전위를 낮추면 공이 커진다.`;
    case 'opposite': {
      if (v === 0) return '0 V인 면은 두 전하의 한가운데를 지나는 평면이다. 전기력선은 이 면도 곧게 뚫고 지나간다. 전위가 0인데도 전계는 있다는 뜻이다.';
      const sign = v > 0 ? '+' : '−';
      return `전위가 ${sign}인 면은 ${sign}전하를 감싼다. 0 V에 가까울수록 커지면서 한가운데 평면에 다가간다.${Math.abs(v) < 2 ? ' 그림 밖으로 나가는 쪽은 잘라 냈다.' : ''}`;
    }
    case 'same': return v > 10 ? '전위가 높으면 두 전하를 하나씩 따로 감싼다. 10 V까지 낮추면 두 면이 맞닿는다.'
      : v === 10 ? '두 면이 한 점에서 맞닿았다. 그 점에서는 두 전계가 지워져 전계가 0이다. 이 그림에서 면이 뾰족해지는 곳은 이 점뿐이다.'
      : '전위가 낮으면 면 하나가 두 전하를 함께 감싼다. 멀어질수록 전하 하나의 면처럼 공에 가까워진다.';
    case 'plates': return v === 100 || v === 0
      ? `${v ? '+' : '−'}판의 겉면이 곧 ${v} V인 등전위면이다. 전하가 멈추어 있으면 도체의 겉면은 언제나 등전위면이고, 전계는 겉면에 직각이다.`
      : `+판에서 간격의 ${100 - v}%만큼 떨어진 곳은 어디나 +판보다 ${100 - v} V 낮다. 그래서 등전위면은 판과 나란한 평면이다. 판 가장자리의 휘어짐은 빼고 그렸다.`;
  }
}

/** 전위를 바꾸면 등전위면이 부풀며 공간을 훑는다. 어디서나 전기력선과 직각이라 면 위를 옮기는 데는 일이 들지 않는다 */
export default function Equipotential() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [shape, setShape] = useState<Shape>('one');
  const [volt, setVolt] = useState(RANGE.one.start);
  const p = useMemo<SurfaceParams>(() => ({ shape, volt }), [shape, volt]);
  const { min, max, step } = RANGE[shape];
  return (
    <FigFrame title="전위가 같은 점을 모은 면" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} big={big} aspect={0.84} label="전하 둘레의 등전위면을 전기력선이 직각으로 뚫고 지나는 3D 그림" />
          <div className="fig-body">
            <Seg label="전하" options={SHAPES} value={shape} onChange={(v) => { setShape(v); setVolt(RANGE[v].start); }} />
            <Slider label="면의 전위" min={min} max={max} step={step} value={volt} onChange={setVolt} format={(v) => `${minus(v)} V`} />
            <TimeBar clock={clock} format={(q) => `${(q * 8).toFixed(1)}초`} />
            <p className="legend-row"><span><i style={{ background: 'var(--pole-n)' }} />면 위를 도는 +1 C</span><span><i style={{ background: 'var(--force)' }} />힘이 공을 미는 쪽(방향만)</span></p>
            <p className="fig-note">{note(shape, volt)}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
