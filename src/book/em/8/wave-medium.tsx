import { useRef, useState } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Arrow } from '../../../visuals/common/Arrow';
import { makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { C, eta, ETA0, speed, wave } from './wave.math';

/** 주파수 300 MHz 의 파를 가로 3 m 만큼 그린다. 진공의 파장이 1 m 다 */
const F = 3e8;
const WIDE = 3;
const [X0, X1] = [14, 346];
const PX = (X1 - X0) / WIDE;
/** 전계의 최댓값과 진공에서의 자계의 최댓값(픽셀) */
const [LE, LH] = [20, 13];
const ROWS = [68, 196];
const SCALES = ROWS.map((y) => makeScale({ x0: X0, x1: X1, y0: y - 44, y1: y + 44 }, [0, WIDE], [-44, 44]));

function Rows({ clock, eps, mu }: { clock: Clock; eps: number; mu: number }) {
  useTime(clock);
  const q = clock.phase;
  return (
    <svg className="viz-svg" viewBox="0 0 360 258" role="img" aria-label="같은 주파수의 파가 진공과 매질에서 나아가는 모습. 파장과 자계의 크기가 다르다">
      {[{ name: '진공', e: 1, m: 1 }, { name: '매질', e: eps, m: mu }].map(({ name, e, m }, i) => {
        const [s, y, v, z] = [SCALES[i], ROWS[i], speed(e, m), eta(e, m)];
        const l = v / F;
        const h = (LH * ETA0) / z;
        return (
          <g key={name}>
            <path d={`M${X0} ${y}H${X1}`} fill="none" stroke="var(--muted)" strokeWidth={1} />
            <path d={s.path((x) => h * wave(x, q, 1, l), 0, WIDE, 500)} fill="none" stroke="var(--ph-b)" strokeWidth={1.8} strokeDasharray="4 2" />
            <path d={s.path((x) => LE * wave(x, q, 1, l), 0, WIDE, 500)} fill="none" stroke="var(--ph-a)" strokeWidth={2.4} />
            <circle cx={X0} cy={y - LE * wave(0, q, 1, l)} r={4} fill="var(--ph-a)" />
            <Arrow x1={X0} y1={y + 50} x2={X0 + PX * l} y2={y + 50} color="var(--text)" width={1.8} head={7} />
            <text x={X0} y={y - 52} fontSize="12" fontWeight={700} fill="var(--text)">{`${name}: v = ${(v / 1e8).toFixed(2)}×10⁸ m/s, η = ${z.toFixed(0)} Ω`}</text>
            <text x={X0 + PX * l + 8} y={y + 54} fontSize="12" fill="var(--text)">{`파장 λ = ${l.toFixed(2)} m`}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** 주파수가 같아도 매질에서는 파가 느려져 파장이 짧아지고, 전계와 자계의 비가 달라진다 */
export default function WaveMediumFigure() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(4, host);
  const [eps, setEps] = useState(4);
  const [mu, setMu] = useState(1);
  return (
    <FigFrame title="매질 속의 속도와 파장" host={host}>
      {() => (
        <div className="fig-body">
          <Rows clock={clock} eps={eps} mu={mu} />
          <p className="legend-row"><span style={{ color: 'var(--ph-a)' }}>■ 실선: 전계 E</span> <span style={{ color: 'var(--ph-b)' }}>■ 점선: 자계 H</span></p>
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
          <Slider label="비유전율 ε_s" min={1} max={9} step={0.5} value={eps} onChange={setEps} />
          <Slider label="비투자율 μ_s" min={1} max={4} step={0.5} value={mu} onChange={setMu} />
          <p className="fig-note">두 파의 주파수(300 MHz)와 전계의 크기는 같다. {eps === 1 && mu === 1 ? '두 값이 모두 1이면 진공과 똑같다.' : eps === mu ? '속도는 줄었지만 두 값이 같아 η는 진공과 같다. 자계의 크기도 같다.' : eps > mu ? '비유전율이 더 커서 η가 진공보다 작다. 같은 전계에 자계가 더 크다.' : '비투자율이 더 커서 η가 진공보다 크다. 같은 전계에 자계가 더 작다.'}</p>
        </div>
      )}
    </FigFrame>
  );
}
