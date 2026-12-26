import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { ARRANGEMENTS, current, net, type Arrangement } from './parallel.math';

const WIRE = ['var(--wire-brown)', 'var(--wire-black)', 'var(--wire-gray)'];
const R = { 2: 58, 3: 55 } as const;
const ZERO = 188;
/** 전류 1 (한 가닥의 최댓값)의 막대 길이 */
const BAR = 24;

/** 관 속 두세 가닥의 자리 */
const SPOTS = { 2: [[-23, 0], [23, 0]], 3: [[0, -24], [-24, 18], [24, 18]] } as const;

function Pipes({ clock, arrangement }: { clock: Clock; arrangement: Arrangement }) {
  useTime(clock);
  const q = clock.phase;
  const pipes = ARRANGEMENTS[arrangement];
  const at = pipes.length === 2 ? [96, 264] : [60, 180, 300];
  return (
    <svg className="viz-svg" viewBox="0 0 360 262" role="img" aria-label={arrangement === 'mixed' ? '금속관마다 세 상이 함께 들어 전류의 합이 0이다' : '금속관마다 같은 상만 들어 전류의 합이 남아 있다'}>
      {pipes.map((phases, i) => {
        const cx = at[i];
        const sum = net(phases, q);
        const shown = Math.abs(sum) < 0.05 ? 0 : sum;
        return (
          <g key={i}>
            <circle cx={cx} cy={66} r={R[pipes.length as 2 | 3]} fill="none" stroke="var(--muted)" strokeWidth={5} />
            {phases.map((k, j) => {
              const [dx, dy] = SPOTS[phases.length as 2 | 3][j];
              const [x, y] = [cx + dx, 66 + dy - 6];
              const v = current(k, q);
              const a = 6 * Math.abs(v);
              return (
                <g key={j}>
                  <circle cx={x} cy={y} r={12} fill="none" stroke="var(--muted)" strokeWidth={8} />
                  <circle cx={x} cy={y} r={12} fill="none" stroke={WIRE[k]} strokeWidth={5} />
                  {v >= 0
                    ? <circle cx={x} cy={y} r={Math.max(0.5, a * 0.8)} fill="var(--flow)" />
                    : <path d={`M${x - a} ${y - a} L${x + a} ${y + a} M${x + a} ${y - a} L${x - a} ${y + a}`} stroke="var(--flow)" strokeWidth={2.5} />}
                  <text x={x} y={y + 26} textAnchor="middle" fontSize="12">{`L${k + 1}`}</text>
                </g>
              );
            })}
            <line x1={cx - 30} y1={ZERO} x2={cx + 30} y2={ZERO} stroke="currentColor" strokeWidth={1.2} />
            <rect x={cx - 9} y={shown > 0 ? ZERO - shown * BAR : ZERO} width={18} height={Math.abs(shown) * BAR} fill="var(--flow)" />
            <text x={cx} y={254} textAnchor="middle" fontSize="13" fontWeight={700}>{`합 ${shown.toFixed(1).replace('-', '−')}`}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** 금속관 하나에 왕복하는 상이 모두 들면 전류의 합이 0 이라 관에 자속이 돌지 않는다 */
export default function ConduitBalance() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const [arrangement, setArrangement] = useState<Arrangement>('mixed');
  return (
    <FigFrame title="금속관을 지나는 전류의 합" host={host}>
      {() => (
        <div className="fig-body">
          <Pipes clock={clock} arrangement={arrangement} />
          <TimeBar clock={clock} format={(p) => `${Math.round(p * 360)}°`} label="위상" />
          <Seg label="관에 넣는 방법" options={[{ value: 'mixed', label: '관마다 세 상' }, { value: 'same', label: '관마다 같은 상' }]} value={arrangement} onChange={setArrangement} />
          <p className="fig-note">
            {arrangement === 'mixed' ? '어느 순간에도 합이 0 이다. 관 둘레에 자속이 생기지 않는다.' : '관을 지나는 전류가 남는다. 교류 자속이 금속관을 돌아 관이 뜨거워진다.'}
            {' '}점은 나오는 전류, 가위표는 들어가는 전류다. 크기는 한 가닥의 최댓값을 1 로 잰다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
