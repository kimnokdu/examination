import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Arrow } from '../common/Arrow';
import { svgSub } from '../common/sub';
import { useSyncedState } from '../common/useSyncedState';
import { arcPath, emph, f2, polar } from '../common/geom';
import { voltageDrop } from '../math/pw';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { I?: number; R?: number; X?: number; pf?: number };

const PX = 0.07; // px/V
const [OX, OY, KX] = [20, 160, 110]; // 원점, IR 이 시작하는 V_r 의 끝
const num = (v: number) => Math.round(v).toLocaleString('en-US');

export default function LineDrop({ I = 100, R = 10, X = 20, pf: pfProp = 0.8, focus }: Props) {
  const [pf, setPf] = useSyncedState(pfProp);
  const { sin, ir, ix, perPhase, line } = voltageDrop(I, R, X, pf);
  const theta = (Math.acos(Math.min(1, Math.max(-1, pf))) * 180) / Math.PI;
  const [x1, y1] = polar(KX, OY, I * R * PX, -theta);
  const [x2, y2] = polar(x1, y1, I * X * PX, 90 - theta);
  const iy = theta < 8 ? OY + 6 : OY; // 역률이 1에 가까우면 V_r 과 겹치지 않게 내린다
  const [ax, ay] = polar(OX, iy, 60, -theta);
  // θ: 각의 이등분선 위. 좁은 각에는 들어가지 않으므로 꼭짓점 왼쪽
  const [lx, ly] = theta < 20 ? [OX - 9, OY] : polar(OX, OY, 38, -theta / 2);
  const v = emph(focus, 'V', 'var(--cc)', 2);
  const vir = emph(focus, 'IR', 'var(--warn)', 2.4);
  const vix = emph(focus, 'IX', 'var(--warn)', 2.4);
  const e = emph(focus, 'e', 'var(--ok)', 1.8);
  const irOn = isFocus(focus, 'IR');
  const ixOn = isFocus(focus, 'IX');
  const eOn = isFocus(focus, 'e');
  const vOn = isFocus(focus, 'V');
  const [sx, sy] = [OX + 0.62 * (x2 - OX), OY + 0.62 * (y2 - OY)];
  return (
    <Figure
      viewBox="0 0 360 290"
      title="송전선 전압강하의 페이저도"
      caption={`e = √3 × I(R cosθ + X sinθ) = √3 × ${I} × (${R}×${f2(pf)} + ${X}×${f2(sin)}) = ${num(line)} V`}
      controls={<Slider label="역률 cosθ" min={0.5} max={1} step={0.05} value={pf} onChange={setPf} format={f2} />}
    >
      {/* 주어진 값: V_s 가 가장 높이 올라가는 역률 1 에서도 비는 왼쪽 위 */}
      {[`I = ${I} A`, `R = ${R} Ω`, `X = ${X} Ω`].map((t, i) => <text key={t} x={12} y={22 + 18 * i} fontSize="12" fill="var(--muted)">{t}</text>)}
      <path d={`M${x1} ${y1} V240 M${x2} ${y2} V240 M${KX} ${OY} V240`} fill="none" stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 3" />
      <Arrow x1={OX} y1={OY} x2={KX} y2={OY} color={v.color} width={v.width} />
      <path d="M66 167 L72 153 M73 167 L79 153" fill="none" stroke={v.color} strokeWidth={1.4} />
      <text x={95} y={177} fontSize={vOn ? 15 : 13} textAnchor="middle" fill={v.color}>{svgSub('V_r')}</text>
      <Arrow x1={OX} y1={OY} x2={x2} y2={y2} color={v.color} width={v.width} />
      <text x={sx - 6} y={sy - 7} fontSize={vOn ? 15 : 13} textAnchor="end" fill={v.color}>{svgSub('V_s')}</text>

      <Arrow x1={OX} y1={iy} x2={ax} y2={ay} color="var(--pw)" width={2} />
      <text x={theta < 25 ? ax - 6 : ax + 5} y={theta < 25 ? ay + 15 : ay + 10} fontSize="13" fill="var(--pw)">I</text>
      {theta > 0.5 && (
        <>
          <path d={arcPath(OX, OY, 27, -theta, 0)} fill="none" stroke="currentColor" strokeWidth={1.2} />
          <text x={lx} y={ly + 4} fontSize="12" textAnchor="middle">θ</text>
        </>
      )}

      <Arrow x1={KX} y1={OY} x2={x1} y2={y1} color={vir.color} width={vir.width} />
      <text x={(KX + x1) / 2 + 6} y={(OY + y1) / 2 - 5} fontSize={irOn ? 15 : 13} fill={vir.color}>IR</text>
      {ix > 0 && <Arrow x1={x1} y1={y1} x2={x2} y2={y2} color={vix.color} width={vix.width} />}
      {/* jIX 가 곧추서면 오른쪽의 안내선에 걸리므로 왼쪽에 쓴다 */}
      {ix > 0 && <text x={(x1 + x2) / 2 + (theta < 30 ? -9 : 7)} y={(y1 + y2) / 2 + (theta < 30 ? 4 : 10)} fontSize={ixOn ? 15 : 13} textAnchor={theta < 30 ? 'end' : 'start'} fill={vix.color}>jIX</text>}

      <rect x={KX} y={irOn ? 229 : 232} width={x1 - KX} height={irOn ? 14 : 8} fill={vir.color} stroke="none" />
      <rect x={x1} y={ixOn ? 229 : 232} width={x2 - x1} height={ixOn ? 14 : 8} fill={vix.color} stroke="none" opacity={ixOn ? 1 : 0.55} />
      <text x={x1 - 4} y={256} fontSize={irOn ? 13 : 12} textAnchor="end" fill={vir.color}>{`IRcosθ = ${num(ir)} V`}</text>
      <text x={x1 + 4} y={256} fontSize={ixOn ? 13 : 12} fill={vix.color}>{`IXsinθ = ${num(ix)} V`}</text>
      <path d={`M${KX} 261 V270 M${KX} 265 H${x2} M${x2} 261 V270`} fill="none" stroke={e.color} strokeWidth={e.width} />
      <text x={180} y={283} fontSize={eOn ? 14 : 12} textAnchor="middle" fill={e.color}>{`한 상 ${num(perPhase)} V → 선간 √3 × ${num(perPhase)} = ${num(line)} V`}</text>
    </Figure>
  );
}
