import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { lampVoltage, PAIRS, type Method } from './sync-parallel.math';

const COLORS = ['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'];
const NAMES = ['a', 'b', 'c'];
const ANGLES = [90, -30, 210];

function Panel({ clock, method, fast }: { clock: Clock; method: Method; fast: boolean }) {
  useTime(clock);
  const turn = clock.phase * 360;
  const deg = Math.round((fast ? turn : 360 - turn) % 360);
  const d = (deg * Math.PI) / 180;
  const tip = (a: number, r: number, cx: number, cy: number): [number, number] => [cx + r * Math.cos((a * Math.PI) / 180), cy - r * Math.sin((a * Math.PI) / 180)];
  const off = deg <= 180 ? deg : 360 - deg;
  const side = off === 0 || off === 180 ? '' : deg < 180 ? ' 앞섬' : ' 뒤짐';
  const [nx, ny] = tip(90 - deg, 30, 250, 172);
  return (
    <svg className="viz-svg" viewBox="0 0 360 244" role="img" aria-label="모선과 들어올 발전기의 3상 전압 벡터, 동기검정등 세 개, 동기검정기의 바늘">
      {ANGLES.map((a, k) => {
        const [x, y] = tip(a, 62, 80, 108);
        const [gx, gy] = tip(a + deg, 62, 80, 108);
        return (
          <g key={NAMES[k]}>
            <g opacity={0.45}><Arrow x1={80} y1={108} x2={x} y2={y} color={COLORS[k]} width={5} head={12} /></g>
            <Arrow x1={80} y1={108} x2={gx} y2={gy} color={COLORS[k]} width={1.6} dashed head={8} />
            <text x={tip(a, 75, 80, 108)[0]} y={tip(a, 75, 80, 108)[1] + 4} fontSize="13" textAnchor="middle" fill={COLORS[k]}>{NAMES[k]}</text>
          </g>
        );
      })}
      <text x={14} y={190} fontSize="12" fill="var(--muted)">굵고 옅은 실선: 모선</text>
      <text x={14} y={208} fontSize="12" fill="var(--muted)">가는 점선: 들어올 발전기</text>
      {PAIRS[method].map((pair, k) => {
        const x = 195 + k * 60;
        const v = lampVoltage(d, pair) / 2;
        const lit = v >= 0.05;
        return (
          <g key={k}>
            <circle cx={x} cy={68} r={20} fill="var(--flow)" opacity={v} />
            {lit && <path d={[0, 1, 2, 3, 4, 5, 6, 7].map((n) => { const [c, s] = [Math.cos((n * Math.PI) / 4), Math.sin((n * Math.PI) / 4)]; return `M${(x + 23 * c).toFixed(1)} ${(68 + 23 * s).toFixed(1)}L${(x + (23 + 6 * v) * c).toFixed(1)} ${(68 + (23 + 6 * v) * s).toFixed(1)}`; }).join('')} stroke="var(--flow)" strokeWidth={2} fill="none" />}
            <circle cx={x} cy={68} r={20} fill="none" stroke="var(--muted)" strokeWidth={1.4} />
            <text x={x} y={33} fontSize="12" textAnchor="middle" fill="var(--text)">{`등 ${k + 1}`}</text>
            <text x={x} y={110} fontSize="12" textAnchor="middle" fill="var(--muted)">{`${NAMES[pair[0]]}–${NAMES[pair[1]]}′`}</text>
            <text x={x} y={126} fontSize="12" textAnchor="middle" fill="var(--text)">{lit ? `밝기 ${Math.round(100 * v)}%` : '꺼짐'}</text>
          </g>
        );
      })}
      <circle cx={250} cy={172} r={36} fill="none" stroke="var(--muted)" strokeWidth={1.4} />
      <path d="M250 132V140" stroke="var(--ok)" strokeWidth={3} />
      <Arrow x1={250} y1={172} x2={nx} y2={ny} color="var(--text)" width={2.4} head={9} />
      <text x={202} y={176} fontSize="12" textAnchor="end" fill="var(--muted)">느림</text>
      <text x={298} y={176} fontSize="12" fill="var(--muted)">빠름</text>
      <text x={250} y={221} fontSize="12" textAnchor="middle" fill="var(--muted)">동기검정기</text>
      <text x={14} y={238} fontSize="13" fill={off <= 5 ? 'var(--ok)' : 'var(--text)'}>{off <= 5 ? `위상차 ${off}°${side}: 지금이 차단기를 넣을 때다` : `위상차 ${off}°${side}: 넣으면 안 된다`}</text>
    </svg>
  );
}

/** 검정등과 동기검정기는 위상차를 보여 준다. 위상차가 0을 지나는 순간에 차단기를 넣는다 */
export default function SyncCheck() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [method, setMethod] = useState<Method>('rotate');
  const [fast, setFast] = useState(true);
  return (
    <FigFrame title="동기검정" host={host}>
      {() => (
        <>
          <Panel clock={clock} method={method} fast={fast} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)}%`} label="시간" />
            <Seg label="검정등 잇는 법" options={[{ value: 'dark', label: '소등법' }, { value: 'rotate', label: '1암 2명법' }]} value={method} onChange={setMethod} />
            <Seg label="들어올 발전기의 주파수" options={[{ value: true, label: '모선보다 높다' }, { value: false, label: '모선보다 낮다' }]} value={fast} onChange={setFast} />
            <p className="fig-note">모선을 멈춰 세우고 본 모습이다. 바늘은 높으면 시계 방향, 낮으면 반대로 돈다. 빛살이 나고 칠해진 등이 켜진 등이고, 빈 동그라미는 꺼진 등이다. 밝기는 걸리는 전압에 비례하며 가장 밝을 때가 100%다. 시간 막대의 %는 위상차가 한 바퀴 도는 동안의 진행이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
