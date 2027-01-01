import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';

/** 루프의 열린 곳을 이으면 우회로가 생긴다. 스폿 네트워크에서는 변압기 뒤에서 두 길이 만난다. 앞의 두 그림은 부하 쪽 변압기를 생략했다. */
export default function Diagram() {
  const [m, set] = useState(1);
  const names = ['방사상', '상시 개방 루프', '스폿 네트워크'];
  return (
    <FigFrame title="두 부하에 이르는 전원의 길">
      {() => (
        <div className="fig-body">
          <svg
            className="viz-svg"
            viewBox="0 0 360 185"
            role="img"
            aria-label="두 부하에 이르는 전원의 길"
            fill="var(--text)"
            fontSize={13}
            textAnchor="middle"
          >
            {[85, 275].map((x, i) => {
              const c = i ? 'var(--ph-b)' : 'var(--ph-a)';
              return (
                <g key={i}>
                  <text textAnchor="middle" fontSize={13} x={x} y="19" fill={c}>
                    배전선 {i + 1}
                  </text>
                  <path
                    d={`M${x} 28 V${m === 2 ? 45 : 145}`}
                    stroke={c}
                    strokeWidth="3"
                  />
                  {m === 2 && (
                    <>
                      <rect
                        x={x - 43}
                        y="45"
                        width="86"
                        height="32"
                        fill="none"
                        stroke={c}
                      />
                      <text
                        textAnchor="middle"
                        fontSize={13}
                        x={x}
                        y="66"
                        fill={c}
                      >
                        변압기
                      </text>
                      <path
                        d={`M${x} 77 V93 M${x} 123 V145`}
                        stroke={c}
                        strokeWidth="3"
                      />
                      <rect
                        x={x - 46}
                        y="93"
                        width="92"
                        height="30"
                        fill="none"
                        stroke="var(--force)"
                      />
                      <text
                        textAnchor="middle"
                        fontSize={13}
                        x={x}
                        y="113"
                        fill="var(--force)"
                      >
                        보호장치
                      </text>
                    </>
                  )}
                  <circle cx={x} cy="145" r="5" fill="var(--accent)" />
                  <text textAnchor="middle" fontSize={13} x={x} y="170">
                    부하 {i + 1}
                  </text>
                </g>
              );
            })}
            {m === 1 && (
              <>
                <path
                  d="M85 145 H162 L195 125 M198 145 H275"
                  stroke="var(--muted)"
                  fill="none"
                  strokeWidth="3"
                />
                <text textAnchor="middle" fontSize={13} x="180" y="109">
                  열림
                </text>
              </>
            )}
            {m === 2 && (
              <>
                <path d="M85 145 H275" stroke="var(--accent)" strokeWidth="4" />
                <text
                  textAnchor="middle"
                  fontSize={13}
                  x="180"
                  y="170"
                  fill="var(--accent)"
                >
                  저압 모선
                </text>
              </>
            )}
          </svg>
          <Seg
            label="배전"
            options={names.map((label, value) => ({ label, value }))}
            value={m}
            onChange={set}
          />
          <p className="fig-note">
            루프의 열린 곳을 이으면 우회로가 생긴다. 스폿 네트워크에서는 변압기
            뒤에서 두 길이 만난다. 앞의 두 그림은 부하 쪽 변압기를 생략했다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
