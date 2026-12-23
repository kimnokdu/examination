import { Figure } from '../common/Figure';
import { isFocus, type VisualBaseProps } from '../types';

const WIRES = [
  { key: 'L1', color: 'var(--wire-brown)', name: '갈색' },
  { key: 'L2', color: 'var(--wire-black)', name: '검은색' },
  { key: 'L3', color: 'var(--wire-gray)', name: '회색' },
  { key: 'N', color: 'var(--wire-blue)', name: '파란색' },
  { key: 'PE', color: 'var(--wire-green)', name: '녹색-노란색' },
];
const [X0, X1] = [56, 220];

export default function WireColors({ focus }: VisualBaseProps) {
  return (
    <Figure
      viewBox="0 0 360 240"
      title="상선, 중성선, 보호도체의 전선 색"
      caption="L1 갈색 · L2 검은색(흑색) · L3 회색 · 중성선 N 파란색(청색) · 보호도체 PE 녹색-노란색"
    >
      {WIRES.map((w, i) => {
        const on = isFocus(focus, w.key);
        const y = 32 + i * 44;
        const h = on ? 20 : 14;
        const text = { fontSize: on ? 15 : 13, fontWeight: on ? 700 : 400, fill: on ? 'var(--accent)' : 'currentColor' };
        return (
          <g key={w.key}>
            <text x={X0 - 12} y={y + 5} textAnchor="end" {...text}>{w.key}</text>
            <rect x={X1 - 4} y={y - 3} width={46} height={6} rx={2} fill="var(--copper)" />
            <rect x={X0} y={y - h / 2} width={X1 - X0} height={h} rx={h / 2} fill={w.color} />
            {w.key === 'PE' && Array.from({ length: 6 }, (_, k) => {
              const a = X0 + 14 + k * 25;
              return <polygon key={k} points={`${a},${y + h / 2} ${a + 9},${y - h / 2} ${a + 19},${y - h / 2} ${a + 10},${y + h / 2}`} fill="var(--wire-yellow)" />;
            })}
            <rect x={X0} y={y - h / 2} width={X1 - X0} height={h} rx={h / 2} fill="none" stroke={w.key === 'L2' ? 'var(--muted)' : 'var(--line)'} strokeWidth={1.5} />
            <text x={X1 + 52} y={y + 5} {...text}>{w.name}</text>
          </g>
        );
      })}
    </Figure>
  );
}
