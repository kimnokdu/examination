import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { rlcEnergy, rlcStep } from './rlc.math';

const [E, L, C] = [100, 2e-3, 5e-6];
/** 저항이 없을 때의 세 주기(ms) */
const SPAN = 6 * Math.PI * Math.sqrt(L * C) * 1000;
const s = makeScale({ x0: 34, x1: 336, y0: 20, y1: 132 }, [0, SPAN], [0, 210]);
const one = (v: number) => Math.round(v * 10) / 10;

/** 코일의 전류는 콘덴서 전압이 E 에 닿아도 멈추지 못해 더 밀어 올린다. 저항이 없으면 2E 까지 간다 */
export default function LcSwing() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  useTime(clock);
  const [r, setR] = useState(0);
  const ms = clock.phase * SPAN;
  const t = ms / 1000;
  const now = rlcStep(E, r, L, C, t);
  const energy = rlcEnergy(E, r, L, C, t);
  // 화면의 수끼리 더해도 맞게, 남는 한 칸은 차로 적는다
  const source = one(energy.source * 1000);
  const cap = one(energy.cap * 1000);
  const rest = one(source - cap);
  const coil = r === 0 ? rest : Math.min(rest, one(energy.coil * 1000));
  const heat = one(rest - coil);
  const bars = [
    { name: '전원이 준 일', v: source, color: 'var(--muted)' },
    { name: '콘덴서', v: cap, color: 'var(--ph-c)' },
    { name: '코일', v: coil, color: 'var(--ph-b)' },
    { name: '저항의 열', v: heat, color: 'var(--ph-a)' },
  ];
  return (
    <FigFrame title="두 배까지 오르는 콘덴서 전압" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 164" role="img" aria-label="시간에 따른 콘덴서 전압">
            <Axes s={s} xTicks={[0, 0.5, 1, 1.5]} yTicks={[0, 50, 100, 150, 200]} xLabel="t [ms]" yLabel="콘덴서 전압 [V]" />
            {[{ v: E, name: 'E' }, { v: 2 * E, name: '2E' }].map((line) => (
              <g key={line.name}>
                <line x1={s.box.x0} y1={s.y(line.v)} x2={s.box.x1} y2={s.y(line.v)} stroke="var(--muted)" strokeDasharray="6 4" />
                <text x={s.box.x1 + 3} y={s.y(line.v) + 4} fontSize="12" fill="var(--muted)">{line.name}</text>
              </g>
            ))}
            <path d={s.path((x) => rlcStep(E, r, L, C, x / 1000).vC, 0, SPAN, 400)} fill="none" stroke="var(--text)" strokeWidth={2.4} />
            <circle cx={s.x(ms)} cy={s.y(now.vC)} r={5} fill="var(--text)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 100" role="img" aria-label="에너지의 막대">
            {bars.map((bar, k) => (
              <g key={bar.name}>
                <text x={86} y={18 + k * 24} fontSize="12" textAnchor="end" fill="var(--text)">{bar.name}</text>
                <rect x={94} y={8 + k * 24} width={Math.max(0, bar.v) * 2} height={13} fill={bar.color} />
                <text x={100 + Math.max(0, bar.v) * 2} y={19 + k * 24} fontSize="12" fill="var(--text)">{`${bar.v.toFixed(1)}`}</text>
              </g>
            ))}
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * SPAN).toFixed(2)}\u00a0ms`} label="시간" />
            <Slider label="저항 R" min={0} max={20} step={2} value={r} onChange={setR} format={(x) => `${x} Ω`} />
            <p className="fig-note">
              <strong>{htmlSub(`v_C = ${now.vC.toFixed(0)} V, i = ${minus((Math.abs(now.i) < 0.005 ? 0 : now.i).toFixed(2))} A`)}</strong><br />
              막대는 에너지(mJ)이고, 아래 세 칸을 더하면 맨 위다. E = 100 V, L = 2 mH, C = 5 μF. 실제보다 6천 배쯤 느리게 보인다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
