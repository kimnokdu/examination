import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { divide } from './disc.math';
/** 대지 용량비를 높이면 전선 쪽 한 장에 큰 전압이 걸린다. 막대 길이는 각 장의 전압이다. 왼쪽의 세로 콘덴서는 애자, 가로 콘덴서는 금구와 탑 사이의 용량이다. 용량비가 영이면 가로 가지가 사라진다. */
export default function Diagram() {
  const [v, set] = useState(10);
  const { volts, eff } = divide(v / 100);
  return (
    <FigFrame title="철탑에서 전선까지의 전압 분담">
      {() => (
        <div className="fig-body">
          <svg
            className="viz-svg"
            viewBox="0 0 360 200"
            role="img"
            aria-label="철탑에서 전선까지의 전압 분담"
            fill="var(--text)"
            fontSize={13}
            textAnchor="middle"
          >
            <text textAnchor="middle" fontSize={13} x="65" y="19">
              철탑 · 접지
            </text>
            <path
              d={v ? 'M62 30 H14 V124' : 'M51 30 H73'}
              fill="none"
              stroke="var(--muted)"
              strokeWidth="2"
            />
            {v > 0 &&
              [77, 124].map((y) => (
                <path
                  key={y}
                  d={`M14 ${y} H34 M34 ${y - 8} V${y + 8} M41 ${y - 8} V${y + 8} M41 ${y} H62`}
                  stroke="var(--force)"
                  strokeWidth="2"
                />
              ))}
            {volts.map((a, i) => {
              const y = 53 + i * 47,
                c = ['var(--ph-b)', 'var(--ph-c)', 'var(--ph-a)'][i];
              return (
                <g key={i} fill={c}>
                  <path
                    d={`M62 ${y - 23} V${y - 4} M51 ${y - 4} H73 M51 ${y + 4} H73 M62 ${y + 4} V${y + 24}`}
                    stroke={c}
                    strokeWidth="2"
                  />
                  <text textAnchor="middle" fontSize={13} x="93" y={y + 4}>
                    {i + 1}번
                  </text>
                  <rect x="113" y={y - 9} height="18" width={a * 9} />
                  <text textAnchor="middle" fontSize={13} x="311" y={y + 4}>
                    {v ? a.toFixed(3) : '11.366…'} kV
                  </text>
                </g>
              );
            })}
            <text textAnchor="middle" fontSize={13} x="65" y="189">
              전선 · 34.1 kV
            </text>
            <text textAnchor="middle" fontSize={13} x="245" y="189">
              효율 {eff.toFixed(1)} %
            </text>
          </svg>
          <Slider
            label="대지 용량비 [%]"
            min={0}
            max={30}
            step={10}
            value={v}
            onChange={set}
          />
          <p className="fig-note">
            대지 용량비를 높이면 전선 쪽 한 장에 큰 전압이 걸린다. 막대 길이는
            각 장의 전압이다. 왼쪽의 세로 콘덴서는 애자, 가로 콘덴서는 금구와 탑
            사이의 용량이다. 용량비가 영이면 가로 가지가 사라진다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
