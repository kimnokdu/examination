import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { useSyncedState } from '../common/useSyncedState';
import { emph } from '../common/geom';
import { voltageClassOf, type VoltageClass as Cls } from '../math/kec';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { volts?: number };

const VOLTS = [220, 380, 600, 750, 1000, 1200, 1500, 3300, 6600, 7000, 22900, 154000];
const [X0, X1] = [40, 340];
const x = (v: number) => X0 + (Math.log10(v / 100) / Math.log10(2000)) * (X1 - X0);
const label = (v: number) => (v < 1000 ? `${v} V` : `${v / 1000} kV`);
const nearest = (v: number) => VOLTS.reduce((best, w, i) => (Math.abs(w - v) < Math.abs(VOLTS[best] - v) ? i : best), 0);

const ROWS = [
  { kind: 'ac' as const, name: '교류', y: 52, low: 1000, old: 600 },
  { kind: 'dc' as const, name: '직류', y: 126, low: 1500, old: 750 },
];
const H = 34;
const CELLS: { key: string; name: Cls; color: string }[] = [
  { key: 'low', name: '저압', color: 'var(--ok)' },
  { key: 'high', name: '고압', color: 'var(--warn)' },
  { key: 'special', name: '특고압', color: 'var(--bad)' },
];

export default function VoltageClass({ volts = 1000, focus }: Props) {
  const [index, setIndex] = useSyncedState(nearest(volts));
  const v = VOLTS[index];
  const now = x(v);
  const [ac, dc] = ROWS.map((r) => voltageClassOf(r.kind, v));
  const why = (cls: Cls, low: number) => (cls === '저압' ? `${label(low)} 이하` : cls === '고압' ? `${label(low)} 초과` : '7 kV 초과');
  const old = emph(focus, 'old', 'var(--muted)', 1.4);
  const seven = emph(focus, 'limit7', 'currentColor', 1.6);
  const oldOn = isFocus(focus, 'old');
  const sevenOn = isFocus(focus, 'limit7');
  return (
    <Figure
      viewBox="0 0 360 250"
      title="교류와 직류의 전압 구분"
      caption={`${label(v)} → 교류는 ${ac}(${why(ac, 1000)}) · 직류는 ${dc}(${why(dc, 1500)})`}
      controls={<Slider label="전압" min={0} max={VOLTS.length - 1} step={1} value={index} onChange={setIndex} format={(i) => label(VOLTS[i])} />}
    >
      {ROWS.map((r) => {
        const edges = [X0, x(r.low), x(7000), X1];
        const cls = voltageClassOf(r.kind, v);
        return (
          <g key={r.kind}>
            <text x={X0 - 5} y={r.y + H / 2 + 4} fontSize="12" textAnchor="end">{r.name}</text>
            {CELLS.map((c, i) => {
              const on = isFocus(focus, c.key);
              return (
                <g key={c.key}>
                  <rect x={edges[i]} y={r.y} width={edges[i + 1] - edges[i]} height={H} fill={c.color} fillOpacity={on ? 0.55 : 0.18} stroke={on ? 'var(--accent)' : c.color} strokeWidth={on ? 3 : 1} />
                  <text x={(edges[i] + edges[i + 1]) / 2} y={r.y + 15} fontSize={on ? 14 : 12} fontWeight={cls === c.name ? 700 : 400} textAnchor="middle">{c.name}</text>
                </g>
              );
            })}
            <line x1={edges[1]} y1={r.y} x2={edges[1]} y2={r.y + H} stroke="currentColor" strokeWidth={1.6} />
            <text x={edges[1]} y={r.y - 5} fontSize="11" textAnchor="middle">{label(r.low)}</text>
            <line x1={edges[2]} y1={r.y} x2={edges[2]} y2={r.y + H} stroke={seven.color} strokeWidth={seven.width} />
            <text x={edges[2]} y={r.y - 5} fontSize={sevenOn ? 14 : 11} fontWeight={sevenOn ? 700 : 400} textAnchor="middle" fill={seven.color}>7 kV</text>
            <line x1={x(r.old)} y1={r.y} x2={x(r.old)} y2={r.y + H + 4} stroke={old.color} strokeWidth={old.width} strokeDasharray="4 3" />
            <text x={x(r.old)} y={r.y + H + 15} fontSize={oldOn ? 13 : 11} textAnchor="middle" fill={old.color}>{`구 기준 ${label(r.old)}`}</text>
          </g>
        );
      })}
      {/* 지금 전압: 글자가 있는 띠는 비우고 긋는다 */}
      <path d={`M${now} 22 V34 M${now} 71 V88 M${now} 105 V109 M${now} 145 V164`} fill="none" stroke="currentColor" strokeWidth={2.4} />
      {ROWS.map((r) => <circle key={r.kind} cx={now} cy={r.y + 26} r={4.5} fill="currentColor" stroke="none" />)}
      <text x={Math.min(now, 334)} y={16} fontSize="14" fontWeight={700} textAnchor="middle">{label(v)}</text>
      <line x1={X0} y1={186} x2={X1} y2={186} stroke="var(--muted)" strokeWidth={1.2} />
      {[100, 1000, 10000, 100000].map((t) => (
        <g key={t}>
          <line x1={x(t)} y1={182} x2={x(t)} y2={190} stroke="var(--muted)" strokeWidth={1.2} />
          <text x={x(t)} y={204} fontSize="11" textAnchor="middle" fill="var(--muted)">{label(t)}</text>
        </g>
      ))}
      <text x={X1} y={226} fontSize="11" textAnchor="end" fill="var(--muted)">한 칸에 10배</text>
    </Figure>
  );
}
