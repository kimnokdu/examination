import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Arrow } from '../common/Arrow';
import { useSyncedState } from '../common/useSyncedState';
import { arcPath, emph, f2 } from '../common/geom';
import { twoWattmeter } from '../math/ac';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { w1?: number; w2?: number };

const X0 = 62;
const OX = 70;
const num = (v: number) => String(Math.round(v)).replace('-', '−');

export default function TwoWattmeter({ w1: w1Prop = 500, w2: w2Prop = 300, focus }: Props) {
  const [w1, setW1] = useSyncedState(w1Prop);
  const [w2, setW2] = useSyncedState(w2Prop);
  const { P, Q, S, pf } = twoWattmeter(w1, w2);
  const px = 220 / Math.max(P, 1);
  const first = w1 >= w2; // W₁ 쪽이 더 큰가
  const [big, small] = first ? [w1, w2] : [w2, w1];
  const rowY = { w1: 14, w2: 40 };
  const diffY = first ? rowY.w1 : rowY.w2;
  const smallY = first ? rowY.w2 : rowY.w1;
  const diff = emph(focus, 'diff', 'var(--warn)', 1.4);
  const p = emph(focus, 'P', 'var(--ok)', 2.4);
  const q = emph(focus, 'Q', 'var(--warn)', 2.4);
  const pOn = isFocus(focus, 'P');
  // 전력 삼각형: 가로 200, 세로 95 안에 함께 줄인다. Q 가 음수면 아래로 그린다
  const k = Math.min(200 / Math.max(P, 1), 95 / Math.max(Math.abs(Q), 1e-9));
  const [dx, h] = [P * k, Q * k];
  const flat = Math.abs(h) < 0.5;
  const base = flat ? 175 : h > 0 ? 225 : 130;
  const theta = (Math.atan2(h, dx) * 180) / Math.PI;
  // θ: P 선과 S 선이 18px 벌어지는 곳. 각이 좁아 그런 곳이 없으면 꼭짓점 왼쪽
  const wide = OX + Math.max(36, (18 * dx) / Math.abs(h));
  const [thetaX, thetaY] = wide + 8 > OX + dx ? [OX - 14, base + 4] : [wide, h > 0 ? base - 4 : base + 13];
  return (
    <Figure
      viewBox="0 0 360 280"
      title="2전력계법의 유효전력과 무효전력"
      caption={`P = ${num(w1)} + ${num(w2)} = ${num(P)} W · Q = √3 × (${num(w1)} − ${num(w2)}) = ${num(Q)} var · cosθ = ${f2(pf)}`}
      controls={
        <>
          <Slider label="W₁" min={100} max={600} step={50} value={w1} onChange={setW1} format={(v) => `${v} W`} />
          <Slider label="W₂" min={0} max={600} step={50} value={w2} onChange={setW2} format={(v) => `${v} W`} />
        </>
      }
    >
      {([['W₁', w1, rowY.w1], ['W₂', w2, rowY.w2]] as const).map(([name, w, y]) => (
        <g key={name}>
          <text x={X0 - 6} y={y + 12} fontSize="12" textAnchor="end">{name}</text>
          <rect x={X0} y={y} width={w * px} height={16} fill="var(--muted)" stroke="none" opacity={name === 'W₁' ? 1 : 0.6} />
          <text x={X0 + w * px + 6} y={y + 12} fontSize="12">{`${num(w)} W`}</text>
        </g>
      ))}
      {big > small && <rect x={X0 + small * px} y={diffY} width={(big - small) * px} height={16} fill={isFocus(focus, 'diff') ? diff.color : 'var(--warn)'} stroke={diff.color} strokeWidth={diff.width} />}
      <text x={230} y={smallY + 12} fontSize="12" fill={diff.color}>{`${first ? 'W₁ − W₂' : 'W₂ − W₁'} = ${num(big - small)}`}</text>

      <text x={X0 - 6} y={78} fontSize="12" textAnchor="end" fill={p.color}>P</text>
      <rect x={X0} y={pOn ? 63 : 66} width={w1 * px} height={pOn ? 22 : 16} fill={p.color} stroke="none" />
      <rect x={X0 + w1 * px} y={pOn ? 63 : 66} width={w2 * px} height={pOn ? 22 : 16} fill={p.color} stroke="none" opacity={0.6} />
      <text x={X0 + P * px + 6} y={78} fontSize="12" fill={p.color}>{`${num(P)} W`}</text>

      <Arrow x1={OX} y1={base} x2={OX + dx} y2={base} color={p.color} width={p.width} />
      {!flat && (
        <>
          <Arrow x1={OX + dx} y1={base} x2={OX + dx} y2={base - h} color={q.color} width={q.width} />
          <Arrow x1={OX} y1={base} x2={OX + dx} y2={base - h} color="var(--cc)" width={2.4} />
          <path d={arcPath(OX, base, 24, 0, theta)} fill="none" stroke="currentColor" strokeWidth={1.4} />
          <text x={thetaX} y={thetaY} fontSize="12">θ</text>
          <text x={OX + dx / 2 - 8} y={base - h / 2 + (h > 0 ? -6 : 14)} fontSize="12" textAnchor="end" fill="var(--cc)">{`S = ${num(S)} VA`}</text>
        </>
      )}
      <text x={OX + dx / 2} y={h < 0 ? base - 8 : base + 17} fontSize="12" textAnchor="middle" fill={p.color}>{`P = ${num(P)} W`}</text>
      <text x={OX + dx + 8} y={flat ? base + 4 : base - h / 2 + 4} fontSize="12" fill={q.color}>{flat ? 'Q = 0' : `Q = ${num(Q)} var`}</text>
    </Figure>
  );
}
