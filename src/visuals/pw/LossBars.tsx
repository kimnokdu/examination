import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Axes, makeScale } from '../common/plot';
import { svgSub } from '../common/sub';
import { useSyncedState } from '../common/useSyncedState';
import { emph, f2 } from '../common/geom';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { n?: number };

const s = makeScale({ x0: 36, x1: 348, y0: 34, y1: 180 }, [0, 3], [0, 3]);
const W = 34;

export default function LossBars({ n: nProp = 2, focus }: Props) {
  const [n, setN] = useSyncedState(nProp);
  const groups = [
    { key: 'V', name: '전압 V', after: n, color: 'var(--cc)' },
    { key: 'I', name: '전류 I', after: 1 / n, color: 'var(--pw)' },
    { key: 'loss', name: '손실 3I²R', after: 1 / (n * n), color: 'var(--ok)' },
  ];
  return (
    <Figure
      viewBox="0 0 360 230"
      title="송전전압을 올렸을 때의 전류와 선로손실"
      caption={`전압 ${n}배 → 전류 1/${n} = ${f2(1 / n)}배 → 손실 ${f2(1 / n)}² = ${f2(1 / (n * n))}배 (같은 전력·역률)`}
      controls={<Slider label="전압 배율 n" min={1} max={3} step={0.5} value={n} onChange={setN} format={(v) => `${v}배`} />}
    >
      <Axes s={s} yTicks={[0, 1, 2, 3]} />
      <text x={348} y={16} fontSize="11" textAnchor="end" fill="var(--muted)">처음 값 = 1</text>
      {groups.map((g, i) => {
        const cx = s.x(i + 0.5);
        const on = isFocus(focus, g.key);
        const frame = emph(focus, g.key, 'none', 0);
        return (
          <g key={g.key}>
            {[{ v: 1, x: cx - W - 3, fill: 'var(--muted)' }, { v: g.after, x: cx + 3, fill: g.color }].map((b) => (
              <g key={b.x}>
                <rect x={b.x} y={s.y(b.v)} width={W} height={s.y(0) - s.y(b.v)} fill={b.fill} stroke={frame.color} strokeWidth={frame.width} />
                <text x={b.x + W / 2} y={s.y(b.v) - (on ? 7 : 5)} fontSize={on ? 15 : 12} textAnchor="middle" fill={b.fill}>{f2(b.v)}</text>
              </g>
            ))}
            <text x={cx} y={199} fontSize={on ? 15 : 13} textAnchor="middle" fill={on ? g.color : 'currentColor'}>{svgSub(g.name)}</text>
          </g>
        );
      })}
      <text x={180} y={221} fontSize="11" textAnchor="middle" fill="var(--muted)">{`회색 = 처음 · 색 막대 = 전압을 ${n}배로 올린 뒤`}</text>
    </Figure>
  );
}
