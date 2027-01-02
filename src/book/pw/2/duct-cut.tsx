import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';

/** 색을 달리한 작은 원은 세 상의 케이블이다. 보호판 아래에 묻을 때와 달리 관이나 사람이 들어갈 공간을 두면 교체하기 쉽다. 깊이와 간격은 실제 비율과 다르다. */
export default function Diagram() {
  const [m, set] = useState(0);
  return (
    <FigFrame title="땅을 가로로 자른 모습">
      {() => (
        <div className="fig-body">
          <svg
            className="viz-svg"
            viewBox="0 0 360 195"
            role="img"
            aria-label="땅을 가로로 자른 모습"
            fill="var(--text)"
            fontSize={13}
            textAnchor="middle"
          >
            <path d="M12 27 H348" stroke="var(--muted)" strokeWidth="3" />
            <text textAnchor="middle" fontSize={13} x="180" y="18">
              지표
            </text>
            {m === 0 ? (
              <path d="M70 72 H290" stroke="var(--muted)" strokeWidth="10" />
            ) : m === 2 ? (
              <path
                d="M45 184 V45 H315 V184 Z M45 138 H158"
                fill="none"
                stroke="var(--muted)"
                strokeWidth="5"
              />
            ) : null}
            {[0, 1, 2].map((i) => (
              <g key={i}>
                {m === 1 && (
                  <circle
                    cx={96 + 84 * i}
                    cy="122"
                    r="33"
                    stroke="var(--muted)"
                    strokeWidth="6"
                    fill="none"
                  />
                )}
                <circle
                  cx={m === 2 ? 72 + 33 * i : 96 + 84 * i}
                  cy="122"
                  r="13"
                  fill={['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'][i]}
                />
              </g>
            ))}
            <text
              textAnchor="middle"
              fontSize={13}
              x={m === 2 ? 234 : 180}
              y={m === 2 ? 115 : 57}
            >
              {['보호판', '관', '점검 통로'][m]}
            </text>
          </svg>
          <Seg
            label="포설"
            options={['직접 매설식', '관로식', '암거식'].map(
              (label, value) => ({ label, value }),
            )}
            value={m}
            onChange={set}
          />
          <p className="fig-note">
            색을 달리한 작은 원은 세 상의 케이블이다. 보호판 아래에 묻을 때와
            달리 관이나 사람이 들어갈 공간을 두면 교체하기 쉽다. 깊이와 간격은
            실제 비율과 다르다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
