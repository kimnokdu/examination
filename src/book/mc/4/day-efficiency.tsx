import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { DAY, UNITS, energy, loadAt } from './loss.math';

const top = makeScale({ x0: 40, x1: 344, y0: 18, y1: 82 }, [0, 24], [0, 1.15]);
/** 하루치 전력량 [kWh] 의 막대: 1 kWh 의 길이 */
const K = 36;
const hourOf = (phase: number) => Math.min(24, Math.round(phase * 48) / 2);
const STEPS = (() => {
  let t = 0;
  return DAY.map(([h, m]) => { const a = t; t += h; return `L${top.x(a).toFixed(1)} ${top.y(m).toFixed(1)}L${top.x(t).toFixed(1)} ${top.y(m).toFixed(1)}`; }).join('');
})();

function Day({ clock, unit }: { clock: Clock; unit: keyof typeof UNITS }) {
  useTime(clock);
  const hour = hourOf(clock.phase);
  const { pi, pc } = UNITS[unit];
  const e = energy(hour, pi, pc);
  const [out, iron, cu] = [Math.round(e.out), Number(e.iron.toFixed(2)), Number(e.copper.toFixed(2))];
  return (
      <svg className="viz-svg" viewBox="0 0 360 188" role="img" aria-label="하루의 부하율과 그때까지 쌓인 철손과 동손의 전력량">
        <Axes s={top} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 0.5, 1]} yLabel="부하율 m" fmtX={(h) => `${h}시`} />
        <path d={`M${top.x(0)} ${top.y(0)}${STEPS}`} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
        <line x1={top.x(hour)} y1={14} x2={top.x(hour)} y2={82} stroke="var(--text)" strokeDasharray="3 3" />
        <circle cx={top.x(hour)} cy={top.y(loadAt(hour))} r={4.5} fill="var(--accent)" />
        <text x={8} y={116} fontSize="12">{`${hour}시까지 잃은 전력량`}</text>
        {([['철손', iron, 'var(--ph-c)', 124], ['동손', cu, 'var(--ph-a)', 150]] as const).map(([name, v, color, y]) => (
          <g key={name}>
            <text x={54} y={y + 13} fontSize="12" textAnchor="end">{name}</text>
            <rect x={60} y={y} width={v * K} height={18} rx={2} fill={color} />
            <text x={66 + v * K} y={y + 13} fontSize="12" fill={color}>{`${v.toFixed(2)} kWh`}</text>
          </g>
        ))}
        <text x={8} y={184} fontSize="12">{`그때까지의 출력 ${out} kWh`}</text>
      </svg>
  );
}

function Result({ clock, unit }: { clock: Clock; unit: keyof typeof UNITS }) {
  useTime(clock);
  const hour = hourOf(clock.phase);
  const e = energy(hour, UNITS[unit].pi, UNITS[unit].pc);
  const out = Math.round(e.out);
  const sum = out + Number(e.iron.toFixed(2)) + Number(e.copper.toFixed(2));
  return <p className="fig-note">{hour >= 24 ? `전일효율 = ${out} ÷ ${sum.toFixed(2)} × 100 = ${((100 * out) / sum).toFixed(2)}%` : '24시까지 돌리면 하루의 전일효율이 나온다.'}</p>;
}

/** 하루 동안 철손은 쉬지 않고 쌓이고 동손은 부하가 있을 때만 쌓인다 */
export default function DayEfficiency() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host, false);
  useState(() => { clock.seek(0.9999); return null; });
  const [unit, setUnit] = useState<keyof typeof UNITS>('low');
  const options = useMemo(() => [{ value: 'low' as const, label: '갑: 철손 80 W' }, { value: 'high' as const, label: '을: 철손 220 W' }], []);
  return (
    <FigFrame title="하루의 손실과 전일효율" host={host}>
      {() => (
        <>
          <Day clock={clock} unit={unit} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${hourOf(q)}시`} label="하루의 시각" />
            <Seg label="변압기" options={options} value={unit} onChange={setUnit} />
            <Result clock={clock} unit={unit} />
            <p className="fig-note">둘 다 10 kVA이고 역률은 1이다. 전부하 동손은 갑이 {UNITS.low.pc} W, 을이 {UNITS.high.pc} W라서 전부하 손실은 300 W로 같다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
