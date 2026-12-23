import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { makeScale } from '../common/plot';
import { useSyncedState } from '../common/useSyncedState';
import { emph, f2 } from '../common/geom';
import { cubicRoots, routhColumn, signChanges } from '../math/poly';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { a2?: number; a1?: number; K?: number };

const s = makeScale({ x0: 24, x1: 214, y0: 24, y1: 236 }, [-3, 1], [-2.5, 2.5]);
const num = (v: number) => String(Number(v.toFixed(2))).replace('-', '−');

export default function PolePlane({ a2 = 2, a1 = 3, K: kProp = 3, focus }: Props) {
  const [K, setK] = useSyncedState(kProp);
  const col = routhColumn(a2, a1, K);
  const changes = signChanges(col);
  const limit = a2 * a1;
  const caption =
    Math.abs(K - limit) < 1e-9
      ? `K = ${num(K)} → s¹ 행이 0 · 허수축 근 ±j${f2(Math.sqrt(a1))} → 임계안정`
      : Math.abs(K) < 1e-9
        ? 'K = 0 → 원점에 근 → 임계안정'
        : changes === 0
          ? `K = ${num(K)} → 부호 변화 0번 · 세 근 모두 왼쪽 → 안정(0 < K < ${num(limit)})`
          : `K = ${num(K)} → 부호 변화 ${changes}번 · 오른쪽 근 ${changes}개 → 불안정`;
  const axis = emph(focus, 'axis', 'var(--text)', 2.6);
  const poles = emph(focus, 'poles', 'currentColor', 2.4);
  const routh = emph(focus, 'routh', 'var(--line)', 1.2);
  const [x0, y0] = [s.x(0), s.y(0)];
  const r = isFocus(focus, 'poles') ? 7 : 5;
  const rows = [
    ['s³', '1', col[0]],
    ['s²', num(a2), col[1]],
    ['s¹', `(${num(limit)}−K)/${num(a2)} = ${num(col[2])}`, col[2]],
    ['s⁰', `K = ${num(K)}`, col[3]],
  ] as const;
  return (
    <Figure
      viewBox="0 0 360 260"
      title="특성근의 위치와 루스표"
      caption={caption}
      controls={<Slider label="이득 K" min={-2} max={10} step={0.5} value={K} onChange={setK} format={num} />}
    >
      <rect x={x0} y={s.box.y0} width={s.box.x1 - x0} height={s.box.y1 - s.box.y0} fill="var(--bad)" opacity={0.12} stroke="none" />
      <line x1={s.box.x0} y1={y0} x2={s.box.x1} y2={y0} stroke="var(--muted)" strokeWidth={1.2} />
      <line x1={x0} y1={s.box.y0} x2={x0} y2={s.box.y1} stroke={axis.color} strokeWidth={axis.width} />
      <text x={s.box.x0 + 4} y={s.y(0.8)} fontSize="12" fill="var(--ok)">안정</text>
      <text x={s.box.x1 - 3} y={s.y(0.8)} fontSize="12" textAnchor="end" fill="var(--bad)">불안정</text>
      <text x={x0} y={s.box.y0 - 7} fontSize="11" textAnchor="middle" fill="var(--muted)">jω</text>
      <text x={s.box.x1 + 2} y={y0 - 5} fontSize="11" textAnchor="end" fill="var(--muted)">σ</text>
      <text x={x0 - 9} y={y0 + 17} fontSize="11" textAnchor="middle" fill="var(--muted)">0</text>
      {[-2, -1].map((v) => (
        <g key={v}>
          <line x1={s.x(v)} y1={y0 - 3} x2={s.x(v)} y2={y0 + 3} stroke="var(--muted)" />
          <text x={s.x(v)} y={y0 + 17} fontSize="11" textAnchor="middle" fill="var(--muted)">{num(v)}</text>
        </g>
      ))}
      {cubicRoots(a2, a1, K).map((z, i) => {
        const [x, y] = [s.x(z.re), s.y(z.im)];
        const color = z.re > 1e-9 ? 'var(--bad)' : poles.color; // 오른쪽 근은 강조해도 빨강
        return <path key={i} d={`M${x - r} ${y - r} L${x + r} ${y + r} M${x - r} ${y + r} L${x + r} ${y - r}`} fill="none" stroke={color} strokeWidth={poles.width} />;
      })}

      <text x={s.box.x0} y={253} fontSize="12">{`특성방정식 s³ + ${num(a2)}s² + ${num(a1)}s + K = 0`}</text>

      <text x={291} y={20} fontSize="12" textAnchor="middle">루스표 1열</text>
      {rows.map(([power, text, v], i) => {
        const y = 30 + i * 52;
        const color = Math.abs(v) < 1e-9 ? 'var(--warn)' : v > 0 ? 'var(--ok)' : 'var(--bad)';
        return (
          <g key={power}>
            <rect x={226} y={y} width={130} height={42} rx={5} fill="none" stroke={routh.color} strokeWidth={routh.width} />
            <text x={232} y={y + 26} fontSize="13" fill="var(--muted)">{power}</text>
            <text x={250} y={y + 26} fontSize="13" fill={color}>{text}</text>
          </g>
        );
      })}
    </Figure>
  );
}
