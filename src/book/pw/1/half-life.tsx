import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { remaining } from './reactor.math';

/** 반감기가 한 번 지날 때마다 남은 핵의 절반이 붕괴한다. */
export default function HalfLife() {
  const [n, set] = useState(2);
  const v = remaining(n);
  return (
    <FigFrame title="한 핵종의 처음 양과 남은 양">
      {() => (
        <div className="fig-body">
          <svg
            className="viz-svg"
            viewBox="0 0 360 150"
            role="img"
            aria-label="반감기가 지날 때마다 길이가 절반으로 줄어드는 막대"
          >
            {[100, v].map((amount, i) => (
              <g key={i}>
                <text x={20} y={25 + i * 68} fontSize={14} fill="var(--text)">
                  {i ? '남은 양' : '처음 양'} {amount}%
                </text>
                <rect x={20} y={36 + i * 68} width={320} height={24} fill="var(--line)" />
                <rect x={20} y={36 + i * 68} width={3.2 * amount} height={24} fill="var(--ph-b)" />
              </g>
            ))}
          </svg>
          <Slider label="지난 반감기 수" min={0} max={5} step={1} value={n} onChange={set} />
          <p className="fig-note">같은 핵종이 새로 생기지 않는 경우다. 이 핵종의 방사능도 같은 비율로 준다.</p>
        </div>
      )}
    </FigFrame>
  );
}
