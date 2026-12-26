import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { makeScale } from '../../../visuals/common/plot';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { current0 } from './arc.math';
import { AMPS, RATED_CYCLES, VOLTS, breaking, capacity, making, ms } from './rating.math';
import { ARC } from './switching.math';

const s = makeScale({ x0: 8, x1: 352, y0: 22, y1: 94 }, [0, 3.2], [-1.15, 1.15]);
const comma = (v: number) => Math.round(v).toLocaleString('en-US');

/** 차단용량은 정격전압과 정격차단전류로 정해지고, 차단시간은 개극시간과 아크시간을 더한 것이다 */
export default function Rating() {
  const [kv, setKv] = useState<number>(25.8);
  const [ka, setKa] = useState<number>(25);
  const [deg, setDeg] = useState(90);
  const b = breaking(deg);
  const arc = Number(b.arc.toFixed(2));
  const total = b.opening + arc;
  const h = ka / 50;
  const x = (c: number) => s.x(c);
  return (
    <FigFrame title="정격과 차단시간">
      {() => (
        <div className="fig-body">
          <p className="legend-row"><span>정격전압</span></p>
          <Seg label="정격전압" options={VOLTS.map((v) => ({ value: v, label: `${v} kV` }))} value={kv} onChange={setKv} />
          <p className="legend-row"><span>정격차단전류</span></p>
          <Seg label="정격차단전류" options={AMPS.map((v) => ({ value: v, label: `${v} kA` }))} value={ka} onChange={setKa} />
          <p className="legend-row">
            <span>차단용량 <output>{comma(capacity(kv, ka))} MVA</output></span>
            <span>투입전류 <output>{making(ka).toFixed(1)} kA</output></span>
          </p>
          <svg className="viz-svg" viewBox="0 0 360 172" role="img" aria-label={`트립 지령부터 ${total.toFixed(2)}사이클 만에 전류가 끊긴다`}>
            <rect x={x(b.opening)} y={s.y(1.15)} width={x(total) - x(b.opening)} height={s.y(-1.15) - s.y(1.15)} fill={ARC} opacity={0.25} />
            <line x1={x(0)} y1={s.y(0)} x2={x(3.2)} y2={s.y(0)} stroke="var(--line)" />
            <path d={s.path((c) => (c <= total + 1e-9 ? h * current0(b.trip + c) : 0), 0, 3.2, 640)} fill="none" stroke="var(--flow)" strokeWidth={2.2} />
            {[0, b.opening, total].map((c, i) => <line key={i} x1={x(c)} y1={s.y(1.15)} x2={x(c)} y2={132} stroke="var(--muted)" />)}
            <line x1={x(RATED_CYCLES)} y1={s.y(1.15)} x2={x(RATED_CYCLES)} y2={154} stroke="var(--text)" strokeDasharray="4 3" />
            <rect x={x(0)} y={112} width={x(b.opening) - x(0)} height={8} fill="var(--muted)" />
            <rect x={x(b.opening)} y={112} width={x(total) - x(b.opening)} height={8} fill={ARC} />
            <Txt x={(x(0) + x(b.opening)) / 2} y={108}>개극시간 2.00</Txt>
            <Txt x={x(b.opening) - 2} y={134} anchor="end">{`아크시간 ${arc.toFixed(2)}`}</Txt>
            <line x1={x(0)} y1={140} x2={x(total)} y2={140} stroke="var(--text)" strokeWidth={2} />
            <Txt x={(x(0) + x(total)) / 2} y={155}>{`차단시간 ${total.toFixed(2)}사이클`}</Txt>
            <Txt x={x(RATED_CYCLES) - 3} y={167} anchor="end">{`정격 ${RATED_CYCLES}`}</Txt>
            <Txt x={x(0) + 2} y={13} anchor="start">트립 지령</Txt>
          </svg>
          <Slider label="트립 지령이 온 때(위상)" min={0} max={360} step={5} value={deg} onChange={setDeg} format={(v) => `${v}°`} />
          <p className="fig-note">차단시간은 <strong>{total.toFixed(2)}사이클</strong>, 60 Hz에서 <strong>{ms(total).toFixed(1)} ms</strong>다. 개극시간 2사이클은 보기로 잡은 값이고, 전류의 높이는 50 kA를 가장 높게 그렸다.</p>
        </div>
      )}
    </FigFrame>
  );
}
