import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { inputs, loops, residual } from './tracking.math';

const ink = (v: number) => v === 0 ? 'var(--ph-b)' : Number.isFinite(v) ? 'var(--accent)' : 'var(--ph-a)';

/** 이득은 대각선의 유한한 오차를 줄이지만 영과 발산의 자리는 바꾸지 못한다. */
export default function ErrorGrid() {
  const [k, setK] = useState(2);
  const [a, setA] = useState(1);
  return (
    <FigFrame title="형과 입력에 따른 정상오차 (m)">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 190" role="img" aria-label="행은 제어계의 형, 열은 입력이며 칸마다 정상오차가 적혀 있다">
            {inputs.map((name, m) => <Txt key={name} x={101 + 97 * m} y={21}>{name}</Txt>)}
            {loops.map((loop, n) => (
              <g key={loop}>
                <Txt x={26} y={59 + 50 * n}>{n + '형'}</Txt>
                {inputs.map((name, m) => {
                  const v = residual(n, m, k, a);
                  const x = 101 + 97 * m;
                  const y = 54 + 50 * n;
                  return (
                    <g key={name}>
                      <rect x={x - 45} y={y - 21} width={90} height={42} rx={6} fill={ink(v)} fillOpacity={0.09} />
                      <Txt x={x} y={y + 5} size={15} color={ink(v)}>{Number.isFinite(v) ? String(Number(v.toFixed(3))) : '발산'}</Txt>
                    </g>
                  );
                })}
              </g>
            ))}
          </svg>
          <Slider label="이득 K" min={1} max={8} step={1} value={k} onChange={setK} />
          <Slider label="입력 배수 A" min={1} max={4} step={1} value={a} onChange={setA} />
          <p className="fig-note">앞 그림의 각 G에 K를 곱했다. 대각선은 유한한 양수, 왼쪽 아래는 영, 오른쪽 위는 발산이다. 소수 셋째 자리까지 반올림했다.</p>
        </div>
      )}
    </FigFrame>
  );
}
