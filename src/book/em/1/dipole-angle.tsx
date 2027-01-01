import { useState } from 'react';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { ARROW_ONE, DOT, drawRadius, localArrows, polarPart, radial, strength, volt } from './dipole-field.math';

const [CX, CY] = [92, 100];
const s = makeScale({ x0: 40, x1: 340, y0: 22, y1: 90 }, [1, 2], [0, 1]);
const CURVES = [
  { n: 1, name: '1/r: 점전하의 V', color: 'var(--muted)', dash: '5 4' },
  { n: 2, name: '1/r²: 쌍극자의 V, 점전하의 E', color: 'var(--accent)' },
  { n: 3, name: '1/r³: 쌍극자의 E', color: 'var(--ph-a)' },
] as const;
const fix = (v: number) => minus((Math.abs(v) < 0.005 ? 0 : v).toFixed(2));

function arrow(x: number, y: number, dx: number, dy: number, w: number) {
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return null;
  const [ux, uy] = [dx / len, dy / len];
  const head = Math.min(8, len * 0.7);
  const at = (d: number, side = 0) => `${(x + ux * d - uy * side).toFixed(1)} ${(y + uy * d + ux * side).toFixed(1)}`;
  return (
    <g fill="var(--ph-a)" stroke="var(--ph-a)">
      <path d={`M${x.toFixed(1)} ${y.toFixed(1)}L${at(len - head)}`} strokeWidth={w} />
      <path d={`M${at(len)}L${at(len - head, head * 0.55)}L${at(len - head, -head * 0.55)}Z`} strokeWidth={0} />
    </g>
  );
}

/** 각도는 방향과 두 배 차이를, 거리는 r² 과 r³ 의 차이를 만든다 */
export default function DipoleAngle() {
  const [deg, setDeg] = useState(45);
  const [r, setR] = useState(1);
  const th = (deg * Math.PI) / 180;
  const [sin, cos] = [Math.sin(th), Math.cos(th)];
  const R = drawRadius(r);
  const [px, py] = [CX + R * sin, CY - R * cos];
  const [er, et] = localArrows(th, ARROW_ONE);
  // 화면의 y 는 아래가 +. r̂ = (sin, −cos), θ̂ = (cos, sin)
  const radialArrow: [number, number] = [er * sin, -er * cos];
  const thetaArrow: [number, number] = [et * cos, et * sin];
  return (
    <FigFrame title="각도와 거리로 보는 쌍극자">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 180" role="img" aria-label="쌍극자와 점 P, 그 점의 전계 화살표와 값">
            <path d={`M${CX} 4V176`} stroke="var(--line)" />
            <path d={`M${CX} ${CY - R}A${R} ${R} 0 0 1 ${CX} ${CY + R}`} fill="none" stroke="var(--line)" />
            <path d={`M${CX} ${CY}L${px} ${py}`} stroke="var(--muted)" strokeDasharray="3 3" />
            <circle cx={CX} cy={CY - 6} r={5} fill="var(--pole-n)" />
            <circle cx={CX} cy={CY + 6} r={5} fill="var(--pole-s)" />
            <path d={`M${CX - 3} ${CY - 6}H${CX + 3}M${CX} ${CY - 9}V${CY - 3}M${CX - 3} ${CY + 6}H${CX + 3}`} stroke="#fff" strokeWidth={1.3} />
            <circle cx={px} cy={py} r={DOT} fill="var(--text)" />
            {arrow(px, py, radialArrow[0], radialArrow[1], 1.4)}
            {arrow(px, py, thetaArrow[0], thetaArrow[1], 1.4)}
            {arrow(px, py, radialArrow[0] + thetaArrow[0], radialArrow[1] + thetaArrow[1], 3.4)}
            <g fontSize="12" fill="var(--muted)">
              <text x={CX - 10} y={CY + 4} textAnchor="end" fill="var(--text)">M ↑</text>
              <text x={208} y={14}>{'굵은 화살표: E'}</text>
              <text x={208} y={30}>가는 화살표: 두 성분</text>
              <text x={208} y={46} fill="var(--text)">{`화살표는 ${(r ** 3).toFixed(1)}배로 키움`}</text>
              {[['V', volt(r, th)], ['E_r', radial(r, th)], ['E_θ', polarPart(r, th)], ['E', strength(r, th)]].map(([name, v], i) => (
                <g key={name}>
                  <text x={208} y={68 + i * 22} fill="var(--text)">{svgSub(String(name))}</text>
                  <text x={300} y={68 + i * 22} textAnchor="end" fill="var(--text)" fontSize="15" fontWeight={700}>{fix(Number(v))}</text>
                </g>
              ))}
              <text x={208} y={158}>{svgSub('V는 M/4πε_0r_0²이 1')}</text>
              <text x={208} y={174}>{svgSub('E는 M/4πε_0r_0³이 1')}</text>
            </g>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 165" role="img" aria-label="거리에 따라 줄어드는 세 곡선">
            <Axes s={s} xTicks={[1, 1.25, 1.5, 1.75, 2]} yTicks={[0, 0.5, 1]} yLabel="r_0의 값을 1로 놓은 크기" xLabel="거리 r / r_0" />
            {CURVES.map((c) => <path key={c.n} d={s.path((x) => x ** -c.n)} fill="none" stroke={c.color} strokeWidth={2.4} strokeDasharray={'dash' in c ? c.dash : undefined} />)}
            {CURVES.map((c) => <circle key={c.n} cx={s.x(r)} cy={s.y(r ** -c.n)} r={4} fill={c.color} />)}
            {CURVES.map((c, i) => (
              <g key={c.n} fontSize="12" fill={c.color}>
                <path d={`M40 ${130 + i * 15}H58`} stroke={c.color} strokeWidth={2.4} strokeDasharray={'dash' in c ? c.dash : undefined} />
                <text x={64} y={134 + i * 15}>{c.name}</text>
                <text x={340} y={134 + i * 15} textAnchor="end" fontWeight={700}>{(r ** -c.n).toFixed(2)}</text>
              </g>
            ))}
          </svg>
          <Slider label="각 θ" min={0} max={180} step={5} value={deg} onChange={setDeg} format={(v) => `${v}°`} />
          <Slider label="거리 r" min={1} max={2} step={0.05} value={r} onChange={(v) => setR(Math.round(v * 100) / 100)} format={(v) => `${v.toFixed(2)} r₀`} />
          <p className="fig-note">화살표는 그 거리에서의 1배를 기준으로 그렸고, P까지의 거리는 실제 비율보다 조금만 늘려 그렸다. 거리가 늘어 약해지는 것은 아래 곡선과 E 값으로 본다.</p>
        </div>
      )}
    </FigFrame>
  );
}
