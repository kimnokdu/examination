import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { makeScale, Axes } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { EM, flux, FMAX, pull, stress } from './magnet.math';

const scene = () => import('./magnet-pull.scene');
const VIEW: View = { az: 22, el: 12, dist: 7.8, target: [0, 0.25, 0] };
const S = makeScale({ x0: 34, x1: 346, y0: 24, y1: 88 }, [EM.g0, EM.g1], [0, 300]);

/** 힘은 자속밀도의 제곱, 곧 전류의 제곱에 비례하고 공극이 넓어지면 빠르게 준다 */
export default function MagnetPull() {
  const [I, setI] = useState(2);
  const [g, setG] = useState(1);
  const params = useMemo(() => ({ I, g }), [I, g]);
  const B = flux(I, g);
  const F = pull(I, g);
  return (
    <FigFrame title="전자석이 철편을 당기는 힘">
      {(big) => (
        <>
          <Stage scene={scene} params={params} view={VIEW} big={big} aspect={0.72} label="ㄷ자 전자석의 두 자극이 공극을 사이에 두고 아래의 철편을 당긴다. 자속은 계철, 다리, 공극, 철편을 한 바퀴 돈다" />
          <div className="fig-body">
            <Slider label="전류 I" min={0.2} max={2} step={0.1} value={I} onChange={setI} format={(v) => `${v.toFixed(1)} A`} />
            <Slider label="공극 g" min={EM.g0} max={EM.g1} step={0.1} value={g} onChange={setG} format={(v) => `${v.toFixed(1)} mm`} />
            <svg className="viz-svg" viewBox="0 0 360 122" role="img" aria-label="지금 전류에서 공극 길이에 따른 힘의 그래프">
              <Axes s={S} xTicks={[0.5, 1, 1.5, 2, 2.5, 3]} yTicks={[0, 100, 200, 300]} xLabel="공극 g [mm]" yLabel="힘 F [N]" />
              <path d={S.path((x) => pull(I, x))} stroke="var(--force)" strokeWidth={2.4} fill="none" />
              <circle cx={S.x(g)} cy={S.y(F)} r={5} fill="var(--force)" />
              <text x={346} y={18} fontSize="12" textAnchor="end" fill="var(--force)">{svgSub(`B = ${B.toFixed(3)} T, F = ${F.toFixed(1)} N`)}</text>
            </svg>
            <p className="fig-note">
              1 m²의 힘 B²/2μ₀는 {(stress(B) / 1000).toFixed(1)} kN/m²이고, 자극의 넓이는 한 곳이 0.0004 m²이고 두 곳이다. 권수 {EM.N}, 철심 길이 {EM.lc} m, 비투자율 {EM.muS}로 두고 누설과 가장자리 퍼짐은 무시했다. 힘 화살표는 {Math.round(FMAX)} N일 때 가장 길고 길이가 힘에 비례하므로 힘이 작으면 점처럼 보인다. 공극은 실제보다 크게 그렸다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
