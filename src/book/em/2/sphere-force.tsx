import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { coulombForce, spheresEnergy, spheresForce } from './energy.math';

const SIGNS = [{ value: 1, label: '같은 부호' }, { value: -1, label: '반대 부호' }] as const;
/** 구의 반지름 [m], 전하의 크기 [C], 1 m 의 픽셀, 1 mN 의 화살표 길이 */
const [A, Q, M, PER] = [0.1, 1e-7, 400, 30];

/** 정전력은 에너지 곡선의 기울기이고, 도체가 가까우면 점전하의 쿨롱 힘과 달라진다 */
export default function SphereForce() {
  const [sign, setSign] = useState<1 | -1>(1);
  const [d, setD] = useState(0.3);
  const q2 = sign * Q;
  const W = spheresEnergy(A, d, Q, q2) * 1000;
  const F = spheresForce(A, d, Q, q2) * 1000;
  const point = coulombForce(d, Q, q2) * 1000;
  const [x1, x2] = [180 - (d * M) / 2, 180 + (d * M) / 2];
  const len = F * PER;
  const s = makeScale({ x0: 40, x1: 340, y0: 176, y1: 276 }, [0.2, 0.6], sign > 0 ? [1, 1.3] : [0.4, 0.8]);
  const tangent = (x: number) => W - F * (x - d);
  return (
    <FigFrame title="두 도체구 사이의 힘">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 310" role="img" aria-label="두 도체구에 작용하는 힘과, 중심 사이 거리에 따른 정전에너지 그래프">
            {[[x1, 1, '+Q'], [x2, sign, sign > 0 ? '+Q' : '−Q']].map(([x, q, name], i) => (
              <g key={i}>
                <circle cx={x as number} cy={72} r={A * M} fill={(q as number) > 0 ? 'var(--pole-n)' : 'var(--pole-s)'} fillOpacity={0.3} stroke={(q as number) > 0 ? 'var(--pole-n)' : 'var(--pole-s)'} strokeWidth={1.6} />
                <text x={x as number} y={77} textAnchor="middle" fontSize="14" fill="var(--text)">{name}</text>
              </g>
            ))}
            <Arrow x1={x1} y1={20} x2={x1 - len} y2={20} color="var(--force)" width={3} />
            <Arrow x1={x2} y1={124} x2={x2 + len} y2={124} color="var(--force)" width={3} />
            <text x={4} y={144} fontSize="13" fill="var(--force)">{`힘 F = ${Math.abs(F).toFixed(2)} mN`}</text>
            <text x={356} y={144} fontSize="13" textAnchor="end" fill="var(--muted)">{`점전하로 보면 ${Math.abs(point).toFixed(2)} mN`}</text>
            <Axes s={s} xTicks={[0.2, 0.3, 0.4, 0.5, 0.6]} yTicks={sign > 0 ? [1, 1.15, 1.3] : [0.4, 0.6, 0.8]} xLabel="중심 사이 d [m]" yLabel="정전에너지 W [mJ]" />
            <path d={s.path((x) => (x < 0.219 ? NaN : spheresEnergy(A, x, Q, q2) * 1000), 0.22, 0.6, 60)} fill="none" stroke="var(--accent)" strokeWidth={2.5} />
            <path d={s.path(tangent, Math.max(0.2, d - 0.08), Math.min(0.6, d + 0.08), 40)} fill="none" stroke="var(--force)" strokeWidth={2.4} strokeDasharray="6 4" />
            <circle cx={s.x(d)} cy={s.y(W)} r={5} fill="var(--accent)" />
            <text x={340} y={169} fontSize="13" textAnchor="end" fill="var(--accent)">{svgSub(`W = ${minus(W.toFixed(2))} mJ`)}</text>
          </svg>
          <Seg label="두 전하" options={SIGNS} value={sign} onChange={setSign} />
          <Slider label="중심 사이 d" min={0.22} max={0.6} step={0.01} value={d} onChange={setD} format={(x) => `${x.toFixed(2)} m`} />
          <p className="fig-note">반지름 10 cm인 구 둘에 100 nC씩 주었다. 점에 걸친 짧게 끊긴 직선이 곡선의 기울기다. 세로축의 범위는 부호마다 다르다. {sign > 0 ? '멀어지면 에너지가 줄어드니 밀어낸다.' : '가까워지면 에너지가 줄어드니 당긴다.'} 힘 화살표는 {sign > 0 ? '바깥쪽' : '상대 구 쪽'}을 향한다.</p>
        </div>
      )}
    </FigFrame>
  );
}
