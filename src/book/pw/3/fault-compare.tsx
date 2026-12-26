import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { compare, healthy } from './fault-seq.math';

const X = 82;
/** 크기 1 의 막대 길이 */
const U = 134;

/** Z_0 가 Z_1 보다 작으면 1선 지락전류가 3상 단락전류를 넘고, 중성점 임피던스를 넣으면 지락전류가 준다 */
export default function FaultCompare() {
  const [k, setK] = useState(0.5);
  const [n, setN] = useState(0);
  const list = compare(k, n);
  const up = healthy(k, n);
  const bars = [...list.map((x) => ({ name: x.label, v: x.phase, color: 'var(--flow)', y: 0 })), { name: '건전상 전압', v: up, color: 'var(--text)', y: 14 }];
  return (
    <FigFrame title="어느 고장의 전류가 큰가">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 200" role="img" aria-label="고장 종류마다의 고장 상 전류와 1선 지락 때 건전상 전압의 막대">
            {bars.map((b, i) => {
              const y = 22 + i * 30 + b.y;
              return (
                <g key={b.name}>
                  <text x={X - 8} y={y + 12} fontSize="12" textAnchor="end">{b.name}</text>
                  <rect x={X} y={y} width={b.v * U} height={16} fill={b.color} />
                  <text x={354} y={y + 12} fontSize="12" textAnchor="end">{b.v.toFixed(2)}</text>
                </g>
              );
            })}
            <line x1={X + U} y1={14} x2={X + U} y2={190} stroke="var(--muted)" strokeDasharray="4 3" />
            <text x={X + U} y={11} fontSize="12" textAnchor="middle" fill="var(--muted)">1.00</text>
            <line x1={8} y1={146} x2={352} y2={146} stroke="var(--line)" />
          </svg>
          <div className="fig-body">
            <Slider label="Z_0 ÷ Z_1" min={0.2} max={4} step={0.1} value={k} onChange={setK} format={(v) => v.toFixed(1)} />
            <Slider label="X_n ÷ Z_1" min={0} max={2} step={0.1} value={n} onChange={setN} format={(v) => v.toFixed(1)} />
            <p className="fig-note">{htmlSub(`전류는 고장 난 상의 값이고 3상 단락이 1이다. 2선 지락에서 땅으로 가는 전류 3I_0는 ${list[2].ground.toFixed(2)}다. 건전상 전압은 1선 지락 때의 값이고 평소의 상전압이 1이다. X_n은 중성점에 넣은 리액턴스다.`)}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
