import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { reactances } from './harmonic.math';

/** 차수가 오르면 코일과 콘덴서의 리액턴스 크기는 반대로 변한다. */
export default function OrderReactance() {
  const [n, set] = useState(1);
  return (
    <FigFrame title="차수별 리액턴스의 크기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 150" role="img" aria-label="코일과 콘덴서의 리액턴스 절댓값 비교">
            {reactances(n).map((v, i) => (
              <g key={i} fill={i ? 'var(--ph-a)' : 'var(--accent)'}>
                <text x={30} y={27 + i * 70} fontSize={15}>
                  {i ? '콘덴서' : '코일'} {Number(v.toFixed(2))} Ω
                </text>
                <rect x={30} y={38 + i * 70} width={20 * v} height={19} />
              </g>
            ))}
          </svg>
          <Slider label="차수" min={1} max={5} step={1} value={n} onChange={set} />
          <p className="fig-note">두 막대는 같은 눈금이다. 직렬이면 위 막대에서 아래 막대만큼 뺀 값이 합성 리액턴스다.</p>
        </div>
      )}
    </FigFrame>
  );
}
