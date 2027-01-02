import { useState } from 'react';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { BAR, barReadout, energy, torque } from './magnet.math';

const [CX, CY] = [140, 112];
/** 자석의 반 길이, 힘 화살표의 길이(화면) */
const [L, F] = [64, 52];
const s = makeScale({ x0: 44, x1: 340, y0: 18, y1: 86 }, [0, 180], [-32, 32]);
const M = BAR.m * BAR.l;

function arrow(x: number, y: number, dx: number, color: string) {
  const d = Math.sign(dx);
  return (
    <g fill={color} stroke={color}>
      {/* 자석 위에 겹쳐도 읽히게 바탕색 테를 두른다 */}
      <path d={`M${x + d * 10} ${y}H${x + dx - d * 9}`} stroke="var(--surface)" strokeWidth={7} />
      <path d={`M${x + dx + d * 2} ${y}L${x + dx - d * 11} ${y - 7}L${x + dx - d * 11} ${y + 7}Z`} fill="var(--surface)" strokeWidth={0} />
      <path d={`M${x} ${y}H${x + dx - d * 9}`} strokeWidth={3} />
      <path d={`M${x + dx} ${y}L${x + dx - d * 10} ${y - 5.5}L${x + dx - d * 10} ${y + 5.5}Z`} strokeWidth={0} />
    </g>
  );
}

/** 두 자극이 받는 같은 크기의 힘이 어긋난 거리 l sinθ 만큼 돌리고, 그 거리는 θ = 90° 에서 가장 크다 */
export default function MagnetTorque() {
  const [deg, setDeg] = useState(60);
  const v = barReadout(deg);
  const rad = (deg * Math.PI) / 180;
  const [dx, dy] = [L * Math.cos(rad), -L * Math.sin(rad)];
  const [nx, ny, sx, sy] = [CX + dx, CY + dy, CX - dx, CY - dy];
  return (
    <FigFrame title="평등 자계 속의 막대자석">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 208" role="img" aria-label="오른쪽을 향하는 평등 자계 속에서 막대자석의 두 자극이 받는 힘과 돌리는 힘">
            {[22, 204].map((y) => (
              <g key={y} stroke="var(--ph-b)" fill="var(--ph-b)">
                <path d={`M12 ${y}H250`} strokeWidth={1.4} />
                <path d={`M258 ${y}L248 ${y - 4}L248 ${y + 4}Z`} strokeWidth={0} />
              </g>
            ))}
            <text x={258} y={14} fontSize="12" textAnchor="end" fill="var(--ph-b)">가는 화살표: 자계 H</text>
            <path d={`M${CX} ${CY}L${nx} ${ny}`} stroke="var(--pole-n)" strokeWidth={9} />
            <path d={`M${CX} ${CY}L${sx} ${sy}`} stroke="var(--pole-s)" strokeWidth={9} />
            {/* 자계의 방향(점선)에서 M 까지의 각 θ */}
            <path d={`M${CX} ${CY}H${CX + 46}`} stroke="var(--muted)" strokeDasharray="3 3" />
            {deg > 0 && <path d={`M${CX + 26} ${CY}A26 26 0 0 0 ${CX + 26 * Math.cos(rad)} ${CY - 26 * Math.sin(rad)}`} fill="none" stroke="var(--text)" strokeWidth={1.4} />}
            {/* 각이 좁으면 두 작용선 사이에 글자가 들어갈 틈이 없어 호만 둔다 */}
            {deg >= 40 && <text x={CX + 39 * Math.cos(rad / 2)} y={CY - 39 * Math.sin(rad / 2) + 4} fontSize="13" textAnchor="middle" fill="var(--text)">θ</text>}
            {/* 작용선 사이의 거리. 위의 점선은 θ 의 호와 글자를 지나지 않게 오른쪽에서 시작한다 */}
            <path d={`M${Math.max(nx, CX + 54)} ${ny}H290M${sx} ${sy}H290`} stroke="var(--muted)" strokeDasharray="3 3" />
            <path d={`M290 ${ny}V${sy}M285 ${ny}H295M285 ${sy}H295`} stroke="var(--text)" strokeWidth={1.4} />
            <text x={298} y={CY - 2} fontSize="12" fill="var(--text)">l sinθ</text>
            <text x={298} y={CY + 14} fontSize="12" fill="var(--text)" fontWeight={700}>{`${v.arm} cm`}</text>
            {arrow(nx, ny, F, 'var(--force)')}
            {arrow(sx, sy, -F, 'var(--force)')}
            <circle cx={nx} cy={ny} r={6} fill="var(--pole-n)" />
            <circle cx={sx} cy={sy} r={6} fill="var(--pole-s)" />
            {/* 글자는 힘의 화살표와 점선을 피해 N 은 위, S 는 아래에 단다 */}
            <text x={nx} y={ny - 11} fontSize="13" textAnchor="middle" fill="var(--pole-n)" fontWeight={700}>N</text>
            <text x={sx} y={sy + 20} fontSize="13" textAnchor="middle" fill="var(--pole-s)" fontWeight={700}>S</text>
            <circle cx={CX} cy={CY} r={3.5} fill="var(--text)" />
            <text x={12} y={14} fontSize="12" fill="var(--force)">{`힘 mH = ${v.F} N씩`}</text>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 132" role="img" aria-label="각에 따른 토크와 위치에너지의 곡선">
            <Axes s={s} xTicks={[0, 45, 90, 135, 180]} yTicks={[-30, 0, 30]} xLabel="M과 H 사이의 각 θ (도)" fmtY={minus} />
            <path d={s.path((a) => torque(M, BAR.H, a) * 1000)} fill="none" stroke="var(--force)" strokeWidth={2.4} />
            <path d={s.path((a) => energy(M, BAR.H, a) * 1000)} fill="none" stroke="var(--text)" strokeWidth={2} strokeDasharray="6 4" />
            <circle cx={s.x(deg)} cy={s.y(torque(M, BAR.H, deg) * 1000)} r={4.5} fill="var(--force)" />
            <circle cx={s.x(deg)} cy={s.y(energy(M, BAR.H, deg) * 1000)} r={4.5} fill="var(--text)" />
            <text x={44} y={11} fontSize="12" fill="var(--force)">{`토크 T = ${v.T} mN·m`}</text>
            <text x={340} y={11} fontSize="12" textAnchor="end" fill="var(--text)">{`위치에너지 W = ${v.W} mJ`}</text>
          </svg>
          <Slider label="각 θ" min={0} max={180} step={5} value={deg} onChange={setDeg} format={(a) => `${a}°`} />
          <p className="fig-note">자극의 세기 3×10⁻⁴ Wb, 길이 10 cm인 자석이 1,000 AT/m의 자계에 있다. 실선은 토크, 점선은 위치에너지다.</p>
        </div>
      )}
    </FigFrame>
  );
}
