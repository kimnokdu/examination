import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { controls } from './drive-control.math';

/** 전압과 저항으로 같은 속도를 내도 저항에는 열이 나고, 약계자에서는 같은 토크에 더 큰 전류가 든다. */
export default function SpeedControl() {
  const [level, setLevel] = useState(6);
  const rows = controls(level / 10);
  return <FigFrame title="같은 토크를 내는 세 전동기">
    {() => <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 222" role="img" aria-label="세 제어법의 회전수와 전기자 전류">
        {rows.map(({ name, setting, N, I }, i) => {
          const y = i * 74;
          return <g key={name} fontSize={14} fill="var(--text)">
            <text x={16} y={y+19}>{name} · {setting}</text>
            <text x={344} y={y+19} textAnchor="end" fill="var(--flow)">{+I.toFixed(2)} A</text>
            <rect x={16} y={y+32} width={240} height={18} fill="var(--line)" />
            <rect x={16} y={y+32} width={240*N/2100} height={18} fill="var(--accent)" />
            <text x={344} y={y+46} textAnchor="end" fill="var(--accent)">{Math.round(N)} rpm</text>
          </g>;
        })}
      </svg>
      <Slider label="조절 단계" min={0} max={10} step={1} value={level} onChange={setLevel} />
      <p className="fig-note">한 단계마다 전압을 10 V 낮추거나 저항을 1 Ω 더하거나 자속을 처음의 5%씩 줄인다. 가운데 전동기의 추가 저항에서 {rows[1].heat} W가 열로 나간다.</p>
    </div>}
  </FigFrame>;
}
