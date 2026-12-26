import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { arcPath, polar as at } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { lineRatio } from './three-phase.math';

const [OX, OY, R] = [110, 130, 82];
const NAMES = 'abcdefghijkl';
const OPTIONS = [3, 4, 6, 12].map((n) => ({ value: n, label: `${n}상` }));
const color = (n: number, k: number) => (k === 0 ? 'var(--ph-a)' : k === 1 ? 'var(--ph-b)' : n === 3 ? 'var(--ph-c)' : 'var(--muted)');

/** 이웃한 두 상전압의 끝을 잇는 것이 선간전압이라서, 상의 수가 늘면 선간전압이 짧아진다 */
export default function StarLines() {
  const [n, setN] = useState(3);
  const { size, lead } = lineRatio(n);
  const tips = Array.from({ length: n }, (_, k) => at(OX, OY, R, (-360 * k) / n));
  const [a, b] = [tips[0], tips[1]];
  /** 같은 선간전압을 중심으로 옮겨 그린 것 */
  const moved = at(OX, OY, R * size, lead);
  return (
    <FigFrame title="대칭 n상의 상전압과 선간전압">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 262" role="img" aria-label="중심에서 뻗은 상전압 화살표들과, 이웃한 두 화살표의 끝을 잇는 선간전압">
            <path d={tips.map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join('') + 'Z'} fill="none" stroke="var(--line)" />
            {tips.map(([x, y], k) => <Arrow key={k} x1={OX} y1={OY} x2={x} y2={y} color={color(n, k)} width={k < 2 || n === 3 ? 2.6 : 1.6} head={9} />)}
            {tips.map((_, k) => {
              const [x, y] = at(OX, OY, R + 13, (-360 * k) / n);
              return <text key={k} x={x} y={y + 4} fontSize="12" textAnchor="middle" fill={color(n, k)}>{NAMES[k]}</text>;
            })}
            <Arrow x1={b[0]} y1={b[1]} x2={a[0]} y2={a[1]} color="var(--text)" width={2.4} dashed head={10} />
            <Arrow x1={OX} y1={OY} x2={moved[0]} y2={moved[1]} color="var(--text)" width={1.4} dashed head={8} />
            <path d={arcPath(OX, OY, 30, 0, lead)} fill="none" stroke="var(--text)" strokeWidth={1.3} />
            <g fontSize="13">
              <text x={232} y={40} fill="var(--ph-a)">{svgSub('상전압 V_a = 1')}</text>
              <text x={232} y={62} fill="var(--text)">{svgSub('선간 V_{ab} (점선)')}</text>
              <text x={232} y={96}>크기</text>
              <text x={232} y={116} fontSize="15">{`${size.toFixed(3)}배`}</text>
              <text x={232} y={148}>앞선 각</text>
              <text x={232} y={168} fontSize="15">{`${Math.round(lead)}°`}</text>
            </g>
          </svg>
          <div className="fig-body">
            <Seg label="상의 수" options={OPTIONS} value={n} onChange={setN} />
            <p className="fig-note">굵은 점선은 b의 끝에서 a의 끝으로 가는 V<sub>a</sub> − V<sub>b</sub>다. 가는 점선은 그것을 중심으로 옮긴 것이다. 상순은 a, b, c … 순서다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
