import { useMemo, useRef, useState } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { PULSES, stepAngle, stepper, type Drive } from './stepper.math';
import type { StepperParams } from './stepper.scene';

const scene = () => import('./stepper.scene');

function State({ clock, p }: { clock: Clock; p: StepperParams }) {
  useTime(clock);
  const t = clock.phase * PULSES;
  const s = stepper(t, p.drive, p.back);
  const turned = Math.abs(s.rest);
  return (
    <>
      <p className="legend-row" aria-live="off">
        <span>펄스 <output>{s.k}개</output></span>
        <span>켜진 상 <output>{s.on.map((i) => 'ABC'[i]).sort().join(', ')}</output></span>
        <span>돌아간 각 <output>{turned}°</output></span>
      </p>
      <p className="fig-note">{`${p.drive === 'full' ? '한 상씩 켜면' : '한 상과 두 상을 번갈아 켜면'} 펄스 하나에 ${stepAngle(p.drive)}°, 12개에 ${stepAngle(p.drive) * 12}° 돈다. 앞에서 보아 상을 켜는 차례는 ${p.back ? '시계' : '반시계'} 방향인데 회전자는 ${p.back ? '반시계' : '시계'} 방향으로 간다.`}</p>
    </>
  );
}

/** 펄스 하나마다 가장 가까운 톱니가 켜진 극 앞으로 끌려가 정해진 각만 돌고 멈춘다 */
export default function Stepper() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PULSES, host);
  const [drive, setDrive] = useState<Drive>('full');
  const [back, setBack] = useState(false);
  const p = useMemo<StepperParams>(() => ({ drive, back }), [drive, back]);
  return (
    <FigFrame title="스테핑모터: 펄스 하나에 한 걸음" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} big={big} aspect={0.86} label="고정자 극 여섯 개와 톱니가 네 개인 회전자로 된 스테핑모터의 3D 그림" />
          <div className="fig-body">
            <State clock={clock} p={p} />
            <TimeBar clock={clock} format={(q) => `${(q * PULSES).toFixed(1)}초`} />
            <Seg label="켜는 방법" options={[{ value: 'full', label: '한 상씩' }, { value: 'half', label: '한 상, 두 상 번갈아' }]} value={drive} onChange={setDrive} />
            <Seg label="켜는 차례" options={[{ value: false, label: 'A→B→C' }, { value: true, label: 'A→C→B' }]} value={back} onChange={setBack} />
            <p className="fig-note">색이 켜진 코일에 전류가 흐른다. 회전자의 동그란 점은 톱니 하나를 표시한 것이다. 1초에 펄스 하나로 느리게 그렸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
