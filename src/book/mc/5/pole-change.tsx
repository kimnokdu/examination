import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { conductors, mmf, type Poles } from './speed-control.math';

const [X0, X1, ZERO, AMP, WIRE] = [16, 344, 70, 40, 142];
const x = (deg: number) => X0 + ((X1 - X0) * deg) / 360;

/** 코일 하나의 전류를 뒤집으면 극수가 절반(또는 두 배)이 되는 것을 알게 된다 */
export default function PoleChange() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(2, host);
  useTime(clock);
  const [p, setP] = useState<Poles>(4);
  const now = Math.cos(clock.phase * 2 * Math.PI);
  const value = (deg: number) => now * mmf(deg, p);
  const edges = [0, 90, 180, 270, 360];
  const parts = edges.slice(0, -1).map((a, i) => ({ a, b: edges[i + 1], v: value(a + 1) }));
  /* 4극이면 구간마다 극 하나. 2극이면 전류가 없는 구간을 건너뛴다 */
  const on = Math.abs(now) > 0.15;
  return (
    <FigFrame title="코일을 뒤집어 극수를 바꾼다(a상)" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 200" role="img" aria-label={`고정자를 펼친 그림. 지금 ${p}극의 자계`}>
            <text x={X0} y={14} fontSize="12" fill="var(--muted)">공극의 자계(둘레를 펼친 것)</text>
            <path d={`M${X0} ${ZERO}H${X1}`} stroke="var(--muted)" />
            {parts.map(({ a, b, v }) => (
              <g key={a}>
                {v !== 0 && <rect x={x(a)} y={v > 0 ? ZERO - AMP * v : ZERO} width={x(b) - x(a)} height={Math.max(0.1, AMP * Math.abs(v))} fill={v > 0 ? 'var(--pole-n)' : 'var(--pole-s)'} fillOpacity={0.5} />}
                {on && v !== 0 && <text x={x((a + b) / 2)} y={v > 0 ? ZERO + 18 : ZERO - 8} fontSize="14" textAnchor="middle" fill={v > 0 ? 'var(--pole-n)' : 'var(--pole-s)'}>{v > 0 ? 'N' : 'S'}</text>}
              </g>
            ))}
            {conductors(p).map(([deg, dir]) => {
              const cx = x(deg) + (deg === 0 ? 9 : 0);
              const d = now * dir;
              return (
                <g key={deg}>
                  <circle cx={cx} cy={WIRE} r={9} fill="var(--surface)" stroke="var(--m-copper)" strokeWidth={2} />
                  {on && (d > 0 ? <circle cx={cx} cy={WIRE} r={2.6} fill="var(--text)" /> : <path d={`M${cx - 4} ${WIRE - 4}L${cx + 4} ${WIRE + 4}M${cx - 4} ${WIRE + 4}L${cx + 4} ${WIRE - 4}`} stroke="var(--text)" strokeWidth={1.6} />)}
                </g>
              );
            })}
            <text x={x(45)} y={WIRE + 28} fontSize="12" textAnchor="middle">코일 1</text>
            <text x={x(225)} y={WIRE + 28} fontSize="12" textAnchor="middle">{p === 4 ? '코일 2' : '코일 2(뒤집음)'}</text>
            <path d={`M${x(0) + 9} ${WIRE - 12}V${WIRE - 22}H${x(90)}V${WIRE - 12}M${x(180)} ${WIRE - 12}V${WIRE - 22}H${x(270)}V${WIRE - 12}`} fill="none" stroke="var(--m-copper)" strokeWidth={1.6} />
            <text x={X0} y={194} fontSize="12" fill="var(--muted)">0°</text>
            <text x={x(180)} y={194} fontSize="12" textAnchor="middle" fill="var(--muted)">180°</text>
            <text x={X1} y={194} fontSize="12" textAnchor="end" fill="var(--muted)">360°</text>
          </svg>
          <Seg label="극수" options={[{ value: 4, label: '같은 방향: 4극' }, { value: 2, label: '코일 2를 뒤집음: 2극' }]} value={p} onChange={setP} />
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="전류의 위상" />
          <p className="fig-note">{`지금 ${p}극이다. 60 Hz 에서 3상으로 같은 극수를 만들면 동기속도는 ${(120 * 60) / p} rpm 이다. 그림은 한 상만이라 자극이 제자리에서 세졌다 약해진다. 고정자는 아래, 공극은 위다. N은 고정자에서 공극으로 자속이 나오는 곳이다. 동그라미 속의 점은 나오는 전류, × 는 들어가는 전류다.`}</p>
        </div>
      )}
    </FigFrame>
  );
}
