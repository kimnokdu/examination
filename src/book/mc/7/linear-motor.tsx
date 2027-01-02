import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { EndSlider } from '../../EndSlider';
import { FigFrame } from '../../FigFrame';
import { CYCLE } from './linear.math';
import type { LinearParams } from './linear-motor.scene';

const scene = () => import('./linear-motor.scene');

/** 둥근 유도전동기를 잘라 펴면 도는 자계가 곧게 가는 자계가 되고 판이 그 뒤를 따라간다 */
export default function LinearMotor() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(CYCLE, host);
  const [open, setOpen] = useState(0);
  const p = useMemo<LinearParams>(() => ({ open }), [open]);
  return (
    <FigFrame title="둥근 전동기를 잘라 펴면" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} big={big} aspect={0.86} label="유도전동기의 고정자와 회전자를 잘라 곧게 펴는 3D 그림" />
          <div className="fig-body">
            <p className="legend-row">
              <span><i style={{ background: 'var(--pole-n)' }} />1차의 N극</span>
              <span><i style={{ background: 'var(--pole-s)' }} />1차의 S극</span>
              {(['a', 'b', 'c'] as const).map((ph) => <span key={ph}><i style={{ background: `var(--ph-${ph})` }} />{ph}상</span>)}
            </p>
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="전원의 위상" />
            <EndSlider label="편 정도" from="둥글게" to="곧게" value={open} onChange={setOpen} />
            <p className="fig-note">전원이 한 주기 바뀌는 동안 자계는 N극과 S극 한 쌍의 길이만큼 간다. 판의 가로줄은 움직임을 보려고 그은 것이다. 판은 슬립 0.25로 크게 늦게 그렸다. 공극은 넓혔고 코일의 끝은 뺐다. 곧은 판은 양옆으로 더 길게 이어진 것의 일부다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
