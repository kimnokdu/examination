import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { GapParams } from './capacitor-gap.scene';
import { enclosed } from './displacement.math';

const scene = () => import('./capacitor-gap.scene');
const SIDE: View = { az: 24, el: 20, dist: 9.9 };
const NEAR: View = { az: 24, el: 28, dist: 9.9 };
const STEPS: { title: string; text: string; p: GapParams; view: View }[] = [
  { title: '전선을 감싼 고리', view: SIDE, p: { mode: 'flat', r: 0.7, d: false }, text: '아래 전선을 고리로 감쌌다. 고리에 친 평평한 면을 전선이 뚫는다. 감싼 전류가 있으니 고리를 따라 자계가 돈다.' },
  { title: '같은 고리, 다른 면', view: SIDE, p: { mode: 'bag', r: 0.7, d: false }, text: '고리는 그대로 두고 면만 주머니처럼 부풀렸다. 면이 극판 사이로 지나가므로 뚫는 전선이 **없다**. 그런데 고리의 자계는 그대로다.' },
  { title: '극판 사이에서 변하는 것', view: SIDE, p: { mode: 'bag', r: 0.7, d: true }, text: '극판의 전하가 바뀌면서 전속밀도 D(가는 화살표)가 변한다. **변하는 빠르기**가 굵은 화살표, 곧 변위전류다. 전선의 전류와 늘 함께 커지고 준다.' },
  { title: '극판 사이의 자계', view: NEAR, p: { mode: 'gap', r: 0.7, d: true }, text: '고리를 극판 사이로 옮겼다. 전선이 없어도 자계가 돈다. D가 가장 클 때가 아니라 **D가 가장 빨리 변할 때** 자계가 가장 세다.' },
];

/** 전선이 끊긴 극판 사이에서도 전속밀도가 변하는 빠르기만큼 자계가 돈다 */
export default function CapacitorGap() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="콘덴서 극판 사이의 자계" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.8} label="교류가 드나드는 둥근 극판 두 장, 그 사이의 전속밀도와 변위전류, 고리를 따라 도는 자계" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
            <Guide {...guide} />
            <Seg label="고리와 면" options={[{ value: 'flat', label: '평평한 면' }, { value: 'bag', label: '주머니 면' }, { value: 'gap', label: '극판 사이' }] as const} value={p.mode} onChange={(mode) => change({ mode, d: true })} />
            {p.mode === 'gap' && <Slider label="고리 반지름" min={0.3} max={1.6} step={0.05} value={p.r} onChange={(r) => change({ r })} format={(v) => `${v.toFixed(2)}a`} />}
            <p className="legend-row"><span style={{ color: 'var(--flow)' }}>■ 전류{p.d && ', 극판 사이의 굵은 화살표는 변위전류'}</span> {p.d && <span style={{ color: 'var(--ph-a)' }}>■ 가는 화살표: 전속밀도 D </span>}<span style={{ color: 'var(--ph-b)' }}>■ 자계 H</span></p>
            <p className="fig-note">{p.mode === 'gap' ? `a는 극판의 반지름이다. 고리가 감싼 변위전류는 전체의 ${Math.round(100 * enclosed('gap', p.r))}%다. ` : ''}극판의 붉은색은 +, 푸른색은 − 전하다. 간격은 크게 키워 그렸고, D와 전류는 저마다 가장 클 때의 길이를 정해 두고 그렸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
