import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { BASE, rotorAt } from './torque.math';

const S0 = 0.04;
const [R, CY] = [46, 96];

/** 자계와 함께 돌며 본 회전자. 늦는 만큼 시계 방향(뒤)으로 밀려난다 */
function Disc({ clock, x, k }: { clock: Clock; x: number; k: number }) {
  useTime(clock);
  return (
    <g>
      <circle cx={x} cy={CY} r={R} fill="var(--surface)" stroke="var(--muted)" strokeWidth={1.4} />
      <g transform={`translate(${x} ${CY}) rotate(${360 * k * clock.phase})`}>
        <path d={`M0 0V${-R + 8}`} stroke="var(--m-copper)" strokeWidth={5} />
        <circle cx={0} cy={-R + 8} r={6} fill="var(--m-copper)" />
      </g>
      <circle cx={x} cy={CY} r={4} fill="var(--text)" />
      <Arrow x1={x} y1={CY - R - 2} x2={x} y2={CY - R - 22} color="var(--ph-b)" width={3} head={9} />
    </g>
  );
}

/** 2차 저항을 k 배로 하면 슬립이 k 배인 곳에서 같은 전류와 토크가 난다. 달라지는 것은 속도와 동손이다 */
export default function SameTorque() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(4, host);
  const [k, setK] = useState(3);
  const a = rotorAt(S0, BASE.r2);
  const b = rotorAt(k * S0, k * BASE.r2);
  const side = (x: number, m: number, q: typeof a) => {
    const P2 = Math.round(q.P2 / 10) / 100;
    const Pc2 = Math.round(q.Pc2 / 10) / 100;
    const W = 144;
    const loss = (q.Pc2 / q.P2) * W;
    return (
      <g>
        <text x={x} y={16} fontSize="13" textAnchor="middle">{`2차 저항 ${m}배`}</text>
        <Disc clock={clock} x={x} k={m} />
        <text x={x} y={160} fontSize="12" textAnchor="middle">{`s = ${(m * S0).toFixed(2)}, ${q.N.toFixed(0)} rpm`}</text>
        <rect x={x - W / 2} y={170} width={W - loss} height={16} fill="var(--force)" fillOpacity={0.55} />
        <rect x={x + W / 2 - loss} y={170} width={loss} height={16} fill="var(--accent)" />
        <text x={x - W / 2} y={202} fontSize="12" fill="var(--force)">{svgSub(`P_o ${(P2 - Pc2).toFixed(2)}`)}</text>
        <text x={x + W / 2} y={202} fontSize="12" textAnchor="end" fill="var(--accent)">{svgSub(`P_{c2} ${Pc2.toFixed(2)}`)}</text>
      </g>
    );
  };
  return (
    <FigFrame title="같은 토크, 다른 속도" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 250" role="img" aria-label="2차 저항이 다른 두 전동기를 회전자계와 함께 돌며 본 모습. 저항이 큰 쪽의 회전자가 더 빨리 뒤처진다">
            {side(88, 1, a)}
            {side(272, k, b)}
            <text x={180} y={224} fontSize="12" textAnchor="middle">{`두 쪽 모두 2차 입력 ${(a.P2 / 1000).toFixed(2)} kW`}</text>
            <text x={180} y={244} fontSize="13" textAnchor="middle">{svgSub(`I_2 ${b.I.toFixed(1)} A, 역률 ${b.pf.toFixed(2)}, 토크 ${b.T.toFixed(1)} N·m`)}</text>
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * 4).toFixed(1)}초`} />
            <Seg label="오른쪽의 2차 저항" options={[{ value: 1, label: '1배' }, { value: 2, label: '2배' }, { value: 3, label: '3배' }]} value={k} onChange={setK} />
            <p className="fig-note">원 위에서 위를 향한 화살표가 회전자계다. 자계를 따라 돌며 보았으므로 화살표는 서 있고 회전자만 뒤(시계 방향)로 밀린다. 자계는 실제로 시계 반대 방향으로 1분에 1,800바퀴 돈다. 밀리는 빠르기의 비만 맞고 실제보다 훨씬 느리다. 띠의 수는 kW다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
