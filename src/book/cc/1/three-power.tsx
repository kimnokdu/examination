import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Waves, type Wave } from '../../../motion/Waves';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { powers } from './three-phase.math';

const [VP, IP] = [100, 10];
const show = (v: number) => `${Math.round(v) < 0 ? '−' : ''}${Math.abs(Math.round(v))} W`;

/** 상마다의 전력은 출렁여도 셋을 더하면 언제나 같은 값이다 */
export default function ThreePower() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [theta, setTheta] = useState(30);
  const waves = useMemo<Wave[]>(() => [
    { label: 'a상', color: 'var(--ph-a)', f: (wt) => powers(VP, IP, theta, wt)[0] },
    { label: 'b상', color: 'var(--ph-b)', f: (wt) => powers(VP, IP, theta, wt)[1], dash: true },
    { label: 'c상', color: 'var(--ph-c)', f: (wt) => powers(VP, IP, theta, wt)[2] },
    { label: '합', color: 'var(--text)', f: (wt) => powers(VP, IP, theta, wt).reduce((s, p) => s + p, 0), show },
  ], [theta]);
  const total = 3 * VP * IP * Math.cos((theta * Math.PI) / 180);
  return (
    <FigFrame title="세 상의 순시전력과 그 합" host={host}>
      {() => (
        <>
          <Waves clock={clock} waves={[...waves]} range={[-1100, 3200]} height={200} label="두 배 주파수로 출렁이는 세 상의 전력과, 곧은 수평선인 그 합" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="ωt" />
            <Slider label="부하의 각 θ" min={0} max={90} step={15} value={theta} onChange={setTheta} format={(v) => `${v}°`} />
            <p className="fig-note"><strong>합 = {Math.round(total)} W</strong>로 시간이 지나도 같다.<br />상전압 100 V, 상전류 10 A(실효값)인 평형 부하로 정했다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
