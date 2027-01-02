import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { FigFrame } from '../../FigFrame';
import { partial, samplePath, term, terms } from './harmonic.math';

/** 홀수항을 더할수록 모서리 부근의 출렁임이 좁아진다. */
export default function SquareSum() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  useTime(clock);
  const count = terms(clock.phase);
  return (
    <FigFrame title="구형파 한 주기의 합성" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 220" role="img" aria-label="단위 구형파와 홀수차 부분합">
            <path d="M30 100 H330 M180 16 V184" stroke="var(--line)" />
            <path d="M30 40 H180 V160 H330" stroke="var(--ph-a)" fill="none" strokeWidth={2} strokeDasharray="5 4" />
            {count > 1 && <path d={samplePath((x) => term(x, 2 * count - 1))} stroke="var(--ph-c)" fill="none" strokeWidth={1.2} />}
            <path d={samplePath((x) => partial(x, count))} stroke="var(--accent)" fill="none" strokeWidth={2} />
            <g fill="var(--text)" fontSize={13} textAnchor="middle">
              <text x={15} y={44}>
                1
              </text>
              <text x={15} y={164}>
                −1
              </text>
              <text x={30} y={207}>
                0
              </text>
              <text x={180} y={207}>
                π
              </text>
              <text x={330} y={207}>
                2π
              </text>
            </g>
          </svg>
          <TimeBar clock={clock} label="합성" format={(q) => 2 * terms(q) - 1 + '차까지'} />
          <p className="fig-note">
            점선은 목표 구형파, 굵은 선은 {count}개 항의 합이다.{count > 1 && ` 가는 선은 마지막에 더한 제${2 * count - 1}차다.`} 가로는 위상각(rad), 세로는 전압(V)이다. 재생하면 한 항씩 더하고
            처음으로 돌아간다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
