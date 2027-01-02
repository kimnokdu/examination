import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { spread } from './line.math';

/** 가로축은 ωL/R 의 로그: 0.1 ~ 10 */
const A = makeScale({ x0: 36, x1: 344, y0: 24, y1: 124 }, [-1, 1], [0, 1.6]);
const B = makeScale({ x0: 36, x1: 344, y0: 24, y1: 104 }, [-1, 1], [0, 1.2]);
const TICKS = [-1, 0, 1];
const name = (u: number) => String(10 ** u);

/** G 를 바꾸면 RC = LG 일 때에만 감쇠와 속도가 주파수에 관계없이 평평해진다 */
export default function NoDistortFigure() {
  const [g, setG] = useState(0);
  const flat = g === 1;
  return (
    <FigFrame title="주파수에 따른 감쇠와 속도">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 142" role="img" aria-label="주파수에 따른 감쇠정수의 그래프">
            <Axes s={A} xTicks={TICKS} yTicks={[0, 0.5, 1, 1.5]} fmtX={name} />
            <path d={A.path((u) => spread(1, 10 ** u).a)} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 3" />
            <path d={A.path((u) => spread(g, 10 ** u).a)} fill="none" stroke="var(--accent)" strokeWidth={2.6} />
            <text x={36} y={14} fontSize="12" fill="var(--text)">감쇠정수 α (R√(C/L)의 배수)</text>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 138" role="img" aria-label="주파수에 따른 전파속도의 그래프">
            <Axes s={B} xTicks={TICKS} yTicks={[0, 0.5, 1]} fmtX={name} xLabel="주파수 (ωL/R, 로그 눈금)" />
            <path d={B.path((u) => spread(1, 10 ** u).v)} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 3" />
            <path d={B.path((u) => spread(g, 10 ** u).v)} fill="none" stroke="var(--accent)" strokeWidth={2.6} />
            <text x={36} y={14} fontSize="12" fill="var(--text)">{'전파속도 (1/√(LC)의 배수)'}</text>
          </svg>
          <Slider label="LG ÷ RC" min={0} max={2} step={0.1} value={g} onChange={setG} format={(v) => v.toFixed(1)} />
          <p className="fig-note">R, L, C는 그대로 두고 G만 바꾼다. 점선은 RC = LG인 선로다. {flat ? '지금이 그 선로라 두 곡선이 평평하다.' : '지금은 두 값이 달라 곡선이 휘어 있다.'}</p>
        </div>
      )}
    </FigFrame>
  );
}
