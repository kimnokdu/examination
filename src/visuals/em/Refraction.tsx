import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Arrow } from '../common/Arrow';
import { svgSub } from '../common/sub';
import { useSyncedState } from '../common/useSyncedState';
import { arcPath, emph, f1, f2, rad } from '../common/geom';
import { refractedFieldRatio, refractionAngle } from '../math/em';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { theta1?: number; eps1?: number; eps2?: number };

const [OX, OY] = [180, 125];
const LONG = 100;
const deg = (v: number) => String(Number(v.toFixed(1)));

export default function Refraction({ theta1: t1Prop = 30, eps1 = 2, eps2: e2Prop = 6, focus }: Props) {
  const [theta1, setTheta1] = useSyncedState(t1Prop);
  const [eps2, setEps2] = useSyncedState(e2Prop);
  const theta2 = refractionAngle(theta1, eps1, eps2);
  const ratio = refractedFieldRatio(theta1, eps1, eps2);
  const L1 = LONG / Math.max(1, ratio);
  const L2 = L1 * ratio;
  const t = L1 * Math.sin(rad(theta1)); // 접선 성분: E₁ 과 E₂ 가 같다
  const [x1, y1] = [OX - t, OY - L1 * Math.cos(rad(theta1))];
  const [x2, y2] = [OX + L2 * Math.sin(rad(theta2)), OY + L2 * Math.cos(rad(theta2))];
  const comp = isFocus(focus, 'components');
  const C = emph(focus, 'components', 'var(--warn)', 2);
  const C5 = comp ? 6 : 4;
  const A1 = emph(focus, 'theta1', 'var(--cc)', 2.4);
  const A2 = emph(focus, 'theta2', 'var(--cc)', 2.4);
  const T1 = emph(focus, 'theta1', 'currentColor', 1.4);
  const T2 = emph(focus, 'theta2', 'currentColor', 1.4);
  return (
    <Figure
      viewBox="0 0 360 250"
      title="유전체 경계면에서 전계의 굴절"
      caption={`tanθ₂ = tanθ₁ × ε₂/ε₁ = ${theta1 >= 90 ? '∞' : f2(Math.tan(rad(theta1)))} × ${eps2}/${eps1} → θ₂ = ${f1(theta2)}° · ε 가 큰 쪽이 법선에서 더 멀다`}
      controls={
        <>
          <Slider label="입사각 θ₁" min={0} max={85} step={1} value={theta1} onChange={setTheta1} format={(v) => `${v}°`} />
          <Slider label="비유전율 ε₂" min={1} max={10} step={1} value={eps2} onChange={setEps2} />
        </>
      }
    >
      <rect x={0} y={OY} width={360} height={125} fill="var(--surface-2)" stroke="none" />
      <line x1={0} y1={OY} x2={360} y2={OY} stroke="var(--muted)" strokeWidth={1.4} />
      <line x1={OX} y1={14} x2={OX} y2={236} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 4" />
      <text x={OX + 6} y={20} fontSize="11" fill="var(--muted)">법선</text>
      <text x={10} y={20} fontSize="13">{`ε₁ = ${eps1}ε₀`}</text>
      <text className="on-fill" x={10} y={238} fontSize="13" fill="currentColor">{`ε₂ = ${eps2}ε₀`}</text>

      <g stroke={C.color} fill="none">
        <line x1={OX - t} y1={OY} x2={OX} y2={OY} strokeWidth={C5} />
        <line x1={OX} y1={OY} x2={OX + t} y2={OY} strokeWidth={C5} />
        <line x1={x1} y1={y1} x2={x1} y2={OY} strokeWidth={comp ? 2.4 : 1.4} strokeDasharray="4 3" />
        <line x1={x2} y1={y2} x2={x2} y2={OY} strokeWidth={comp ? 2.4 : 1.4} strokeDasharray="4 3" />
      </g>
      <text x={352} y={117} fontSize="13" textAnchor="end" fill={C.color}>{svgSub('E_{1t} = E_{2t}')}</text>
      {comp && (
        <g fill={C.color}>
          <text x={352} y={76} fontSize="13" textAnchor="end">{svgSub('D_{1n} = D_{2n}')}</text>
          <text x={352} y={95} fontSize="13" textAnchor="end">{svgSub('ε₁E_{1n} = ε₂E_{2n}')}</text>
        </g>
      )}

      <Arrow x1={x1} y1={y1} x2={OX} y2={OY} color={A1.color} width={A1.width} head={11} />
      <Arrow x1={OX} y1={OY} x2={x2} y2={y2} color={A2.color} width={A2.width} head={11} />
      <text x={x1 - 6} y={Math.min(y1 + 4, 116)} fontSize="13" textAnchor="end" fill={A1.color}>E₁</text>
      <text className="on-fill" x={x2 + 6} y={Math.max(y2 + 4, 142)} fontSize="13" fill={A2.color}>E₂</text>

      {theta1 > 0 && (
        <g fill="none">
          <path d={arcPath(OX, OY, 32, 90, 90 + theta1)} stroke={T1.color} strokeWidth={T1.width} />
          <path d={arcPath(OX, OY, 32, 270, 270 + theta2)} stroke={T2.color} strokeWidth={T2.width} />
        </g>
      )}
      <text x={OX + 7} y={96} fontSize="13" fill={T1.color}>{`θ₁ = ${deg(theta1)}°`}</text>
      <text className="on-fill" x={OX - 7} y={166} fontSize="13" textAnchor="end" fill={T2.color}>{`θ₂ = ${deg(theta2)}°`}</text>
    </Figure>
  );
}
