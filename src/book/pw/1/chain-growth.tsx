import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { population } from './reactor.math';

function Generations({ clock, k }: { clock: Clock; k: number }) {
  const current = Math.min(5, Math.floor(useTime(clock)));
  return (
    <svg className="viz-svg" viewBox="0 0 360 240" role="img" aria-label="처음 중성자 수를 100으로 본 세대별 상대량">
      {Array.from({ length: 6 }, (_, i) => {
        const v = population(k, i);
        const x = 40 + i * 56;
        const color = i === current ? 'var(--ph-a)' : 'var(--accent)';
        return (
          <g key={i}>
            {i <= current && (
              <>
                <rect x={x - 15} y={200 - 0.7 * v} width={30} height={0.7 * v} fill={color} rx={3} />
                <text x={x} y={192 - 0.7 * v} fill={color} fontSize={13} textAnchor="middle">
                  {+v.toFixed(1)}
                </text>
              </>
            )}
            <text x={x} y={224} fill="var(--text)" fontSize={13} textAnchor="middle">
              {i}세대
            </text>
          </g>
        );
      })}
    </svg>
  );
}
/** 세대마다 같은 증배계수를 곱하면 처음과의 차이가 쌓인다. */
export default function ChainGrowth() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const [k, set] = useState(1);
  return (
    <FigFrame title="중성자 수의 상대값과 연쇄반응" host={host}>
      {() => (
        <div className="fig-body">
          <Seg
            label="유효증배계수"
            value={k}
            onChange={set}
            options={[0.8, 1, 1.2].map((value) => ({ value, label: 'k = ' + value }))}
          />
          <Generations clock={clock} k={k} />
          <TimeBar clock={clock} format={(q) => Math.min(5, Math.floor(q * 6)) + '세대'} />
          <p className="fig-note">
            맨 왼쪽 막대는 처음 값 100이다. 맨 오른쪽에 나타난 막대가 현재 세대다. 세대 간격을 같게 늘려 보였다. 실제 시간에 따른
            출력 곡선과는 다르다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
