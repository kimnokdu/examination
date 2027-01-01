import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { fault } from './cable.math';
/** 먼 끝의 연결선 저항은 무시한다. 아래 시간은 따로 고장선에 펄스를 보내 속도 160 m/μs로 왕복시킨 값이다. */
export default function Diagram() {
  const [x, set] = useState(900);
  const { other, time, ratio } = fault(x);
  const end = 56 + x / 5;
  return (
    <FigFrame title="지락점까지 바로 가는 길과 돌아가는 길">
      {() => (
        <div className="fig-body">
          <svg
            className="viz-svg"
            viewBox="0 0 360 200"
            role="img"
            aria-label="지락점까지 바로 가는 길과 돌아가는 길"
            fill="var(--text)"
            fontSize={13}
            textAnchor="middle"
          >
            <text textAnchor="middle" fontSize={13} x="180" y="18">
              측정단에서 먼 끝까지 1,200 m
            </text>
            <path d={`M56 62 H${end}`} stroke="var(--ph-a)" strokeWidth="5" />
            <path
              d={`M56 135 H296 V62 H${end}`}
              stroke="var(--ph-b)"
              strokeWidth="5"
              fill="none"
            />
            <text
              textAnchor="middle"
              fontSize={13}
              x="28"
              y="66"
              fill="var(--ph-a)"
            >
              고장선
            </text>
            <text
              textAnchor="middle"
              fontSize={13}
              x="28"
              y="139"
              fill="var(--ph-b)"
            >
              건전선
            </text>
            <circle cx={end} cy="62" r="6" fill="var(--force)" />
            <text
              textAnchor="middle"
              fontSize={13}
              x={end}
              y="47"
              fill="var(--force)"
            >
              지락점
            </text>
            <text textAnchor="middle" fontSize={13} x="329" y="103">
              연결
            </text>
            <text
              textAnchor="middle"
              fontSize={13}
              x="170"
              y="87"
              fill="var(--ph-a)"
            >
              직접 {x} m
            </text>
            <text
              textAnchor="middle"
              fontSize={13}
              x="170"
              y="122"
              fill="var(--ph-b)"
            >
              우회 {other} m
            </text>
            <text textAnchor="middle" fontSize={13} x="180" y="166">
              직접 경로 비중 {100 * ratio} %
            </text>
            <text textAnchor="middle" fontSize={13} x="180" y="190">
              별도 펄스 시험의 왕복 시간 {time} μs
            </text>
          </svg>
          <Slider
            label="고장 거리 [m]"
            min={150}
            max={1050}
            step={150}
            value={x}
            onChange={set}
          />
          <p className="fig-note">
            먼 끝의 연결선 저항은 무시한다. 아래 시간은 따로 고장선에 펄스를
            보내 속도 160 m/μs로 왕복시킨 값이다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
