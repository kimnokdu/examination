import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { minus } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { DEG } from './complex.math';
import { PhasorWheel } from './parts/phasor-wheel';

const [VM, IM] = [100, 10];
/** 0 을 지날 때 −0 이나 −0.0 이 나오지 않게 한다 */
const fixed = (v: number, digits: number) => minus((Math.abs(v) < 0.5 / 10 ** digits ? 0 : v).toFixed(digits));
const relation = (a: number) => (a === 0 ? '전압과 전류가 동상이다' : Math.abs(a) === 180 ? '전압과 전류가 반대 위상이다' : a < 0 ? `전류가 전압보다 ${-a}° 뒤진다` : `전류가 전압보다 ${a}° 앞선다`);

/** 화살표가 시계 반대 방향으로 돌면 그 끝의 높이가 정현파를 그리고, 두 화살표 사이의 각이 곧 위상차다 */
export default function RotatingPhasor() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  useTime(clock);
  const [phase, setPhase] = useState(-60);
  const wt = clock.phase * 360;
  return (
    <FigFrame title="도는 화살표와 정현파" host={host}>
      {() => (
        <>
          <p className="legend-row" style={{ padding: '0 14px' }}>
            <span><i style={{ background: 'var(--text)' }} />v<output>{fixed(VM * Math.sin(wt * DEG), 0)} V</output></span>
            <span><i style={{ background: 'var(--flow)' }} />i<output>{fixed(IM * Math.sin((wt + phase) * DEG), 1)} A</output></span>
          </p>
          <PhasorWheel turn={clock.phase} label="시계 반대 방향으로 도는 전압과 전류의 화살표와 그 끝이 그리는 파형" spokes={[{ name: 'v', color: 'var(--text)', amp: 64, phase: 0 }, { name: 'i', color: 'var(--flow)', amp: 42, phase }]} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="ωt" />
            <Slider label="위상 θ_i" min={-180} max={180} step={15} value={phase} onChange={setPhase} format={(a) => `${minus(String(a))}°`} />
            <p className="fig-note"><strong>{htmlSub(relation(phase))}.</strong> 긴 화살표가 전압, 짧은 것이 전류이고 길이는 최댓값(100 V, 10 A)이다. 전압과 전류는 눈금이 서로 다르고, 실제보다 아주 느리게 돌린다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
