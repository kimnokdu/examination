import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { nowOf, shown, SPIRAL } from './force.math';
import type { SpiralParams } from './charge-spiral.scene';

const scene = () => import('./charge-spiral.scene');
const NEAR: View = { az: 46, el: 16, dist: 10.6 };
const WIDE: View = { az: 42, el: 20, dist: 11 };
const STEPS: { title: string; text: string; p: SpiralParams }[] = [
  { title: '자계와 직각으로 들어오면', p: { angle: 90, sign: 1 }, text: '힘이 늘 속도와 직각이라 빠르기는 그대로이고 방향만 바뀐다. 전하는 **원**을 돈다.' },
  { title: '비스듬히 들어오면', p: { angle: 60, sign: 1 }, text: '자계 쪽 속도는 힘을 받지 않아 그대로 나아간다. 돌면서 나아가므로 **나선**이 된다.' },
  { title: '자계와 나란히 들어오면', p: { angle: 0, sign: 1 }, text: '자계를 가로지르는 속도가 없어 힘이 0이다. 그대로 곧게 간다.' },
  { title: '−전하는 거꾸로 돈다', p: { angle: 60, sign: -1 }, text: '같은 속도로 들어와도 힘의 방향이 반대다. 나선이 반대쪽으로 감긴다.' },
];

/** 자계의 힘은 속도와 직각이라 전하를 돌리기만 하고, 자계 쪽 속도는 그대로 남아 나선이 된다 */
export default function ChargeSpiral() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const { p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="평등 자계 속을 달리는 전하" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={p.angle >= 70 ? NEAR : WIDE} big={big} aspect={0.7} label="평등 자계 속에서 원이나 나선을 그리며 움직이는 전하와 속도, 힘의 화살표" />
          <div className="fig-body">
            {/* 전하를 따라다니는 이름표는 전하와 화살표를 덮으므로 색 설명으로 적는다 */}
            <p className="legend-row"><span style={{ color: 'var(--ph-c)' }}>■ 화살표: 속도 v</span> <span style={{ color: 'var(--force)' }}>■ 화살표: 힘 F{p.angle === 0 && ' (0이라 없다)'}</span></p>
            <TimeBar clock={clock} format={(q) => (p.angle === 0 ? '곧게' : `${((nowOf(q * 8, p.angle) - shown(p.angle)[0]) / SPIRAL.period).toFixed(1)}바퀴`)} label="움직인 정도" />
            <Guide {...guide} />
            <Seg label="전하의 부호" options={[{ value: 1, label: '+전하' }, { value: -1, label: '−전하' }] as const} value={p.sign} onChange={(sign) => change({ sign })} />
            <Slider label="자계와의 각" min={0} max={90} step={10} value={p.angle} onChange={(angle) => change({ angle })} format={(v) => `${v}°`} />
            <p className="fig-note">빠르기는 늘 같다. 각을 바꾸어도 한 바퀴 도는 시간은 같다. 두 바퀴를 돌거나 그림을 벗어나면 처음 자리에서 다시 들어온다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
