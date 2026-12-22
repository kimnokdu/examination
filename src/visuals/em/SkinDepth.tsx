import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { useSyncedState } from '../common/useSyncedState';
import { emph, f2 } from '../common/geom';
import { skinDepthRatio } from '../math/em';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { n?: number };

const R = 60;
const CY = 92;
const D1 = 30; // 왼쪽(주파수 f) 표피 두께(px)
const RINGS = 20;
const num = (v: number) => String(Number(v.toFixed(2)));

function Section({ cx, depth, title, label, focus, name }: { cx: number; depth: number; title: string; label: string; focus?: string[]; name: string }) {
  const on = isFocus(focus, name);
  const E = emph(focus, name, 'currentColor', 1.4);
  const step = R / RINGS;
  const [inner, outer] = [cx + R - depth, cx + R];
  return (
    <g>
      <text x={cx} y={20} fontSize="13" textAnchor="middle">{title}</text>
      {Array.from({ length: RINGS }, (_, i) => (
        <circle key={i} cx={cx} cy={CY} r={R - step * (i + 0.5)} fill="none" stroke="var(--pw)" strokeWidth={step + 0.3} strokeOpacity={Math.exp(-(step * (i + 0.5)) / depth)} />
      ))}
      <circle cx={cx} cy={CY} r={R} fill="none" stroke="var(--pw)" strokeWidth={1.4} />
      <circle cx={cx} cy={CY} r={R - depth} fill="none" stroke={E.color} strokeWidth={on ? 3 : 1} strokeDasharray="4 3" />
      <g stroke={E.color}>
        <line x1={inner} y1={CY} x2={inner} y2={174} strokeWidth={1} />
        <line x1={outer} y1={CY} x2={outer} y2={174} strokeWidth={1} />
        <line x1={inner} y1={168} x2={outer} y2={168} strokeWidth={on ? 6 : 2.4} />
      </g>
      <text x={(inner + outer) / 2} y={190} fontSize={on ? 15 : 13} textAnchor="middle" fill={E.color}>{label}</text>
    </g>
  );
}

export default function SkinDepth({ n: nProp = 4, focus }: Props) {
  const [n, setN] = useSyncedState(nProp);
  const ratio = skinDepthRatio(n);
  const times = n === 1 ? '' : String(n);
  return (
    <Figure
      viewBox="0 0 360 230"
      title="주파수에 따른 표피 두께"
      caption={`δ = 1/√(πfμσ) ∝ 1/√f · 주파수 ${n}배 → 표피 두께 1/√${n} = ${f2(ratio)}배${n === 1 ? '' : ' · 전류가 표면으로 몰린다'}`}
      controls={<Slider label="주파수 배율" min={1} max={25} step={1} value={n} onChange={setN} format={(v) => `${v}배`} />}
    >
      <Section cx={95} depth={D1} title="주파수 f" label="δ" focus={focus} name="depth1" />
      <Section cx={265} depth={D1 * ratio} title={`주파수 ${times}f`} label={`δ′ = ${n === 1 ? '' : num(ratio)}δ`} focus={focus} name="depth2" />
      <text x={180} y={218} fontSize="12" textAnchor="middle" fill="var(--muted)">색이 진한 곳일수록 전류밀도가 크다</text>
    </Figure>
  );
}
