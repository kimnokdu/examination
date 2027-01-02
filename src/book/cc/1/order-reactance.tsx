import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { orderZ } from './harmonic.math';

const num = (v: number) => String(Number(v.toFixed(2)));

/** 차수가 오르면 코일과 콘덴서의 리액턴스는 반대로 변해, 둘이 같아지는 차수에서만 임피던스가 저항까지 내려간다. */
export default function OrderReactance() {
  const [n, set] = useState(1);
  const o = orderZ(n);
  const bars = [
    ['코일 리액턴스', o.xl, 'var(--accent)'],
    ['콘덴서 리액턴스', o.xc, 'var(--ph-a)'],
    ['전체 임피던스', o.z, 'var(--ph-c)'],
  ] as const;
  const state = Math.abs(o.x) < 1e-9 ? '두 리액턴스가 지워져 저항 2 Ω만 남는다. 직렬공진이다.' : o.x > 0 ? '코일 쪽이 크다. 유도성이다.' : '콘덴서 쪽이 크다. 용량성이다.';
  return (
    <FigFrame title="차수별 임피던스의 크기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 178" role="img" aria-label="한 직렬회로에서 차수에 따른 코일과 콘덴서의 리액턴스, 전체 임피던스의 크기">
            {bars.map(([name, v, color], i) => (
              <g key={name} fill={color}>
                <text x={20} y={20 + i * 58} fontSize={15}>
                  {name} {num(v)} Ω
                </text>
                <rect x={20} y={28 + i * 58} width={34 * v} height={18} />
              </g>
            ))}
          </svg>
          <Slider label="차수" min={1} max={5} step={1} value={n} onChange={set} />
          <p className="fig-note">
            <strong>제{n}차: {state}</strong> 저항 2 Ω, 기본파에서 코일 1 Ω, 콘덴서 9 Ω인 직렬회로다. 세 막대의 눈금은 같다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
