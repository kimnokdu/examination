import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { field, SHAPES, volt, type Shape } from './laplace-shapes.math';

const WHAT = [{ value: 'volt', label: '전위' }, { value: 'field', label: '전계' }] as const;
const LOOK: Record<Shape, { name: string; color: string; dash?: string }> = {
  plate: { name: '평행판', color: 'var(--text)', dash: '6 4' },
  rod: { name: '동축원통', color: 'var(--ph-b)' },
  ball: { name: '동심구', color: 'var(--ph-c)' },
};

/** 둥근 전극일수록 안쪽 도체 옆에 전위의 비탈이 몰린다 */
export default function LaplaceShapes() {
  const [what, setWhat] = useState<'volt' | 'field'>('volt');
  const [k, setK] = useState(4);
  const f = what === 'volt' ? volt : field;
  const s = makeScale({ x0: 40, x1: 340, y0: 24, y1: 188 }, [0, 1], what === 'volt' ? [0, 1] : [0, 8]);
  return (
    <FigFrame title="세 모양의 라플라스 풀이">
      {() => (
        <div className="fig-body">
          <Seg label="볼 것" options={WHAT} value={what} onChange={setWhat} />
          <svg className="viz-svg" viewBox="0 0 360 282" role="img" aria-label="평행판, 동축원통, 동심구의 전위와 전계를 겹친 그래프">
            <Axes s={s} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={what === 'volt' ? [0, 0.25, 0.5, 0.75, 1] : [0, 1, 2, 4, 6, 8]} yLabel={what === 'volt' ? '전위 (안쪽 도체가 1)' : '전계 (평행판이 1)'}
              xLabel="0: 안쪽 도체, 1: 바깥 도체" />
            {SHAPES.map((x) => <path key={x} d={s.path((u) => f(x, u, k))} fill="none" stroke={LOOK[x].color} strokeWidth={2.4} strokeDasharray={LOOK[x].dash} />)}
            <g fontSize="12">
              <text x={40} y={236} fill="var(--muted)">{what === 'volt' ? '한가운데(0.5)의 전위' : '안쪽 겉면(0)의 전계'}</text>
              {SHAPES.map((x, i) => (
                <g key={x} fill={LOOK[x].color}>
                  <path d={`M${40 + i * 108} 254H${58 + i * 108}`} stroke={LOOK[x].color} strokeWidth={2.4} strokeDasharray={LOOK[x].dash} />
                  <text x={62 + i * 108} y={258}>{LOOK[x].name}</text>
                  <text x={62 + i * 108} y={276} fontSize="14" fontWeight={700}>{what === 'volt' ? volt(x, 0.5, k).toFixed(2) : field(x, 0, k).toFixed(2)}</text>
                </g>
              ))}
            </g>
          </svg>
          <Slider label="반지름의 비 b/a" min={1.2} max={8} step={0.2} value={k} onChange={(v) => setK(Math.round(v * 10) / 10)} format={(v) => v.toFixed(1)} />
          <p className="fig-note">세 모양 모두 두 도체의 간격과 전위차가 같다고 놓고 견주었다.</p>
        </div>
      )}
    </FigFrame>
  );
}
