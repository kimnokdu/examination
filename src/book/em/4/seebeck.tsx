import { useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { emf, shade } from './thermo.math';

const LOOP = 'M60 100V56H300V144H60Z';
const METER = [{ value: false, label: '두 금속만' }, { value: true, label: '셋째 금속 C 끼우기' }] as const;
const PERIOD = 20;

function Circuit({ clock, t1, t2, third }: { clock: Clock; t1: number; t2: number; third: boolean }) {
  useTime(clock);
  const dt = t1 - t2;
  const dir = Math.sign(dt);
  const e = emf(t1, t2);
  return (
    <svg className="viz-svg" viewBox="0 0 360 214" role="img" aria-label="두 금속을 이어 만든 고리와 온도가 다른 두 접점">
      <path d="M60 100V56H300V100" stroke="var(--m-copper)" strokeWidth={7} fill="none" />
      <path d="M60 100V144H300V100" stroke="var(--m-iron)" strokeWidth={7} fill="none" />
      {third && <path d="M148 144H212" stroke="var(--ph-c)" strokeWidth={9} fill="none" />}
      {dir !== 0 && <Flow d={LOOP} at={clock.t * 0.3 * dt} />}
      {dir !== 0 && <Arrow x1={180 - dir * 20} y1={42} x2={180 + dir * 20} y2={42} color="var(--flow)" width={2.6} />}
      <circle cx={60} cy={100} r={12} fill="var(--surface)" />
      <circle cx={60} cy={100} r={12} fill="var(--pw-ink)" fillOpacity={shade(t1 / 200)} stroke="var(--pw-ink)" strokeWidth={1.4} />
      <circle cx={300} cy={100} r={12} fill="var(--surface)" />
      <circle cx={300} cy={100} r={12} fill="var(--pw-ink)" fillOpacity={shade(t2 / 200)} stroke="var(--pw-ink)" strokeWidth={1.4} />
      <g fontSize="12" fill="var(--text)">
        <text x={8} y={18}>접점 1의 온도 T₁</text>
        <text x={352} y={18} textAnchor="end">접점 2의 온도 T₂</text>
        <text x={82} y={105} fontSize="14" fontWeight={700}>{`${t1} °C`}</text>
        <text x={278} y={105} fontSize="14" fontWeight={700} textAnchor="end">{`${t2} °C`}</text>
        <text x={92} y={76} fill="var(--m-copper)">금속 A</text>
        <text x={92} y={132} fill="var(--muted)">금속 B</text>
        {third && <text x={180} y={166} textAnchor="middle" fill="var(--ph-c)">C (양 끝의 온도가 같다)</text>}
        <text x={8} y={188} fontSize="14">{`열기전력 E₀ = ${e < 0 ? '−' : ''}${Math.abs(e).toFixed(2)} mV`}</text>
        <text x={8} y={208}>{dir === 0 ? '전류: 흐르지 않는다' : dir > 0 ? '전류: 시계 방향(A에서는 오른쪽으로)' : '전류: 반시계 방향(A에서는 왼쪽으로)'}</text>
      </g>
    </svg>
  );
}

/** 열기전력은 두 접점의 온도차가 정하고, 온도차가 뒤집히면 전류도 뒤집히며, 같은 온도의 셋째 금속은 값을 바꾸지 않는다 */
export default function Seebeck() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const [t1, setT1] = useState(100);
  const [t2, setT2] = useState(20);
  const [third, setThird] = useState(false);
  return (
    <FigFrame title="제벡 효과" host={host}>
      {() => (
        <div className="fig-body">
          <Circuit clock={clock} t1={t1} t2={t2} third={third} />
          <TimeBar clock={clock} format={(q) => `${(q * PERIOD).toFixed(1)}초`} />
          <Slider label="T_1" min={0} max={200} step={10} value={t1} onChange={setT1} format={(v) => `${v} °C`} />
          <Slider label="T_2" min={0} max={200} step={10} value={t2} onChange={setT2} format={(v) => `${v} °C`} />
          <Seg label="고리의 금속" options={METER} value={third} onChange={setThird} />
          <p className="fig-note">1 °C에 40 μV가 곧게 늘어난다고 둔 보기 값이다. 구리와 콘스탄탄이라면 A가 구리다. 접점은 뜨거울수록 색이 선명하다.</p>
        </div>
      )}
    </FigFrame>
  );
}
