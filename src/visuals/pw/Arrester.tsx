import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Axes, makeScale } from '../common/plot';
import { useSyncedState } from '../common/useSyncedState';
import { emph, f2 } from '../common/geom';
import { arresterVoltage, sparkTime, surgeWave } from '../math/pw';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { limit?: number };

const s = makeScale({ x0: 44, x1: 340, y0: 26, y1: 204 }, [0, 60], [0, 2]);
const PEAK = 1.8; // 들어온 서지의 최대값 (BIL = 1)

export default function Arrester({ limit: limitProp = 0.6, focus }: Props) {
  const [limit, setLimit] = useSyncedState(limitProp);
  const spark = limit + 0.12;
  const ts = sparkTime(PEAK, spark);
  const safe = limit <= 1;
  const equal = Math.abs(limit - 1) < 1e-9;
  const thick = s.y(limit) - s.y(1) >= 16; // 여유 띠 안에 글자가 들어가는가
  const sparkY = s.y(spark) - (safe ? 4 : 0); // BIL 을 넘으면 위쪽으로 서지 꼬리가 지나간다
  // "방전개시" 가 BIL 선에 걸리면 선 위로 올린다
  const sparkLabelY = sparkY > s.y(1) - 4 && sparkY < s.y(1) + 12 ? s.y(1) - 6 : sparkY;
  // 방전개시점에서 꺾이도록 그 시각을 끼워 넣는다
  const pts: [number, number][] = Array.from({ length: 601 }, (_, i) => [i / 10, arresterVoltage(i / 10, PEAK, spark, limit)] as [number, number])
    .filter(([t]) => Math.abs(t - ts) > 0.05);
  pts.push([ts, spark], [ts + 0.001, limit]);
  pts.sort((a, b) => a[0] - b[0]);
  const line = (list: [number, number][]) => list.map(([t, v], i) => `${i ? 'L' : 'M'}${s.x(t).toFixed(1)} ${s.y(v).toFixed(1)}`).join(' ');
  const over = pts.filter(([, v]) => v > 1);
  const surge = emph(focus, 'surge', 'var(--muted)', 1.6);
  const lim = emph(focus, 'limit', 'var(--warn)', 1.4);
  const bil = emph(focus, 'bil', 'var(--bad)', 1.8);
  const sparkOn = isFocus(focus, 'spark');
  const bilOn = isFocus(focus, 'bil'); // 강조해도 빨강은 두고 굵기만 바꾼다
  const limOn = isFocus(focus, 'limit');
  return (
    <Figure
      viewBox="0 0 360 240"
      title="피뢰기의 제한전압과 기준충격절연강도"
      caption={equal
        ? '제한전압이 BIL 과 같다 → 여유가 없다'
        : safe
          ? `제한전압 ${f2(limit)} × BIL → 기기 절연강도보다 낮아 안전 · 낮을수록 좋다`
          : '제한전압이 BIL 보다 높다 → 기기 절연이 먼저 깨진다'}
      controls={<Slider label="제한전압" min={0.3} max={1.2} step={0.05} value={limit} onChange={setLimit} format={(v) => `${f2(v)} BIL`} />}
    >
      {safe && <rect x={s.box.x0} y={s.y(1)} width={s.box.x1 - s.box.x0} height={s.y(limit) - s.y(1)} fill="var(--ok)" stroke="none" opacity={0.15} />}
      {!safe && over.length > 1 && (
        <path d={`${line(over)} L${s.x(over[over.length - 1][0]).toFixed(1)} ${s.y(1)} L${s.x(over[0][0]).toFixed(1)} ${s.y(1)} Z`} fill="var(--bad)" stroke="none" opacity={0.22} />
      )}
      <Axes s={s} xTicks={[0, 20, 40, 60]} yTicks={[0, 1, 2]} xLabel="시간 [μs]" yLabel="전압 (BIL = 1)" />
      <path d={s.path((t) => PEAK * surgeWave(t), 0, 60, 600)} fill="none" stroke={surge.color} strokeWidth={surge.width} strokeDasharray="5 4" />
      <line x1={s.box.x0} y1={s.y(1)} x2={s.box.x1} y2={s.y(1)} stroke="var(--bad)" strokeWidth={bil.width} />
      <line x1={s.box.x0} y1={s.y(limit)} x2={s.box.x1} y2={s.y(limit)} stroke={lim.color} strokeWidth={lim.width} strokeDasharray="8 3" />
      <path d={line(pts)} fill="none" stroke="var(--cc)" strokeWidth={limOn ? 4 : 2.6} strokeLinejoin="round" />
      <text x={s.x(10)} y={s.box.y0 + 16} fontSize={isFocus(focus, 'surge') ? 14 : 12} fill={surge.color}>들어온 서지</text>
      {/* 제한전압이 BIL 을 넘으면 오른쪽은 서지 꼬리가 지나가므로 왼쪽 선 아래에 둔다 */}
      <text x={safe ? s.box.x1 - 2 : s.x(4)} y={s.y(1) + (safe ? -5 : 16)} fontSize={bilOn ? 14 : 12} textAnchor={safe ? 'end' : 'start'} fill="var(--bad)">기기 절연강도(BIL)</text>
      {/* BIL 이하일 때는 선 아래 왼쪽이, 넘으면 선 위 오른쪽이 비어 있다 */}
      <text x={safe ? s.x(12) : s.box.x1 - 2} y={s.y(limit) + (safe ? 15 : -6)} fontSize={limOn ? 14 : 12} textAnchor={safe ? 'middle' : 'end'} fill={lim.color}>제한전압</text>
      {/* 띠가 좁으면 제한전압 선 바로 아래에 같은 색으로 쓴다 */}
      {safe && !equal && <text x={s.x(thick ? 20 : 22)} y={thick ? (s.y(1) + s.y(limit)) / 2 + 4 : s.y(limit) + 15} fontSize="12" textAnchor="middle" fill="var(--ok)">여유</text>}
      {!safe && <text x={s.x(4)} y={s.y(1) + 33} fontSize="12" fill="var(--bad)">절연 파괴</text>}
      <circle cx={s.x(ts)} cy={s.y(spark)} r={sparkOn ? 7 : 4} fill={sparkOn ? 'var(--accent)' : 'var(--cc)'} stroke="none" />
      <text x={s.x(ts) + 11} y={sparkLabelY} fontSize={sparkOn ? 14 : 12} fill={sparkOn ? 'var(--accent)' : 'var(--cc)'}>방전개시</text>
    </Figure>
  );
}
