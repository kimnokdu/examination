import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { stored } from './energy.math';

const s = makeScale({ x0: 40, x1: 340, y0: 24, y1: 188 }, [0, 4.2], [0, 16.8]);

/** 코일에 쌓인 에너지는 쇄교자속–전류 직선 옆의 세모 넓이라서, 전류의 제곱에 비례한다 */
export default function LinkEnergy() {
  const [L, setL] = useState(2);
  const [I, setI] = useState(2);
  const link = L * I;
  return (
    <FigFrame title="쇄교자속과 전류의 직선">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 226" role="img" aria-label="가로축은 전류, 세로축은 쇄교자속. 직선과 세로축 사이의 세모 넓이가 저장된 에너지다">
            <path d={`M${s.x(0)} ${s.y(0)}L${s.x(I)} ${s.y(link)}L${s.x(0)} ${s.y(link)}Z`} fill="var(--ph-b)" fillOpacity={0.3} />
            <Axes s={s} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 4, 8, 12, 16]} yLabel="쇄교자속 NΦ [Wb]" xLabel="전류 i [A]" />
            <line x1={s.x(0)} y1={s.y(0)} x2={s.x(4)} y2={s.y(4 * L)} stroke="var(--ph-b)" strokeWidth={2.2} />
            <path d={`M${s.x(I)} ${s.y(0)}V${s.y(link)}H${s.x(0)}`} fill="none" stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
            <circle cx={s.x(I)} cy={s.y(link)} r={4.5} fill="var(--ph-b)" />
          </svg>
          <Slider label="전류 I" min={0.5} max={4} step={0.5} value={I} onChange={setI} format={(v) => `${v.toFixed(1)} A`} />
          <Slider label="인덕턴스 L" min={1} max={4} step={1} value={L} onChange={setL} format={(v) => `${v} H`} />
          <p className="fig-note">색칠한 세모: ½ × {link} Wb × {I} A = <strong>{stored(L, I)} J</strong>. 직선의 기울기가 L이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
