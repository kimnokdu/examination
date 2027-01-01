import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { span } from './span.math';
/** 하중은 12 N/m다. 세로를 가로보다 크게 그렸다. 끝을 당길수록 가운데가 올라가고 필요한 여분이 준다. */
export default function Diagram() {
  const [s, S] = useState(200),
    [t, T] = useState(15);
  const { D, extra, pull } = span(s, t * 1000);
  const a = 0.72 * s,
    d = D * 8;
  return (
    <FigFrame title="경간과 장력에 따른 처짐">
      {() => (
        <div className="fig-body">
          <svg
            className="viz-svg"
            viewBox="0 0 360 155"
            role="img"
            aria-label="경간과 장력에 따른 처짐"
            fill="var(--text)"
            fontSize={13}
            textAnchor="middle"
          >
            <path
              d={`M${180 - a} 30 H${180 + a}`}
              stroke="var(--muted)"
              strokeDasharray="4 3"
            />
            <text textAnchor="middle" fontSize={13} x="180" y="20">
              경간 S = {s} m
            </text>
            <path
              d={`M${180 - a} 30 Q180 ${30 + 2 * d} ${180 + a} 30`}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="3"
            />
            <path
              d={`M180 30 V${30 + d}`}
              stroke="var(--force)"
              strokeWidth="2"
            />
            <text
              textAnchor="middle"
              fontSize={13}
              x="180"
              y={55 + d}
              fill="var(--force)"
            >
              이도 D ≈ {D.toFixed(2)} m
            </text>
            <text textAnchor="middle" fontSize={13} x="180" y="142">
              여분 {extra.toFixed(3)} m · 끝 장력 {(pull / 1000).toFixed(2)} kN
            </text>
          </svg>
          <Slider
            label="경간 [m]"
            min={100}
            max={220}
            step={10}
            value={s}
            onChange={S}
          />
          <Slider
            label="수평장력 [kN]"
            min={10}
            max={30}
            step={1}
            value={t}
            onChange={T}
          />
          <p className="fig-note">
            하중은 12 N/m다. 세로를 가로보다 크게 그렸다. 끝을 당길수록 가운데가
            올라가고 필요한 여분이 준다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
