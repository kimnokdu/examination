import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { displacement } from './span.math';
/** 점선은 얼음이 없을 때의 정지 위치다. 두 실선은 서로 다른 순간이다. 진동은 대표 모드 하나씩, 도약은 하중이 한꺼번에 줄어든 이상적인 경우다. 변위를 키웠다. */
export default function Diagram() {
  const [m, set] = useState(0);
  const names = ['미풍진동', '갤로핑', '도약'];
  const path = (sign: number) =>
    Array.from({ length: 221 }, (_, i) => {
      const u = i / 220,
        b = 4 * u * (1 - u);
      return (
        (i ? 'L' : 'M') +
        (20 + 320 * u) +
        ' ' +
        (44 +
          48 * b +
          sign *
            (m === 2 ? 50 * b : (m ? 62 : 9) * displacement(u, m ? 1 : 13)))
      );
    }).join(' ');
  return (
    <FigFrame title="전선이 크게 움직이는 곳">
      {() => (
        <div className="fig-body">
          <svg
            className="viz-svg"
            viewBox="0 0 360 190"
            role="img"
            aria-label="전선이 크게 움직이는 곳"
            fill="var(--text)"
            fontSize={13}
            textAnchor="middle"
          >
            {[0, 1, -1].map((sign, i) => (
              <path
                key={i}
                d={path(sign)}
                stroke={['var(--muted)', 'var(--ph-a)', 'var(--ph-c)'][i]}
                strokeDasharray={i ? '' : '3 3'}
                strokeWidth="2"
                fill="none"
              />
            ))}
            <text
              textAnchor="middle"
              fontSize={13}
              x="180"
              y="18"
              fill="var(--ph-c)"
            >
              {m === 2
                ? '얼음이 떨어진 뒤 최고점'
                : '위쪽으로 가장 멀리 간 가운데'}
            </text>
            <text
              textAnchor="middle"
              fontSize={13}
              x="180"
              y="180"
              fill="var(--ph-a)"
            >
              {m === 2 ? '얼음이 붙은 때' : '아래쪽으로 가장 멀리 간 가운데'}
            </text>
          </svg>
          <Seg
            label="현상"
            options={names.map((label, value) => ({ label, value }))}
            value={m}
            onChange={set}
          />
          <p className="fig-note">
            점선은 얼음이 없을 때의 정지 위치다. 두 실선은 서로 다른 순간이다.
            진동은 대표 모드 하나씩, 도약은 하중이 한꺼번에 줄어든 이상적인
            경우다. 변위를 키웠다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
