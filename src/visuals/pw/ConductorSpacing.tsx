import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Seg } from '../common/Seg';
import { svgSub } from '../common/sub';
import { useSyncedState } from '../common/useSyncedState';
import { emph } from '../common/geom';
import { equivalentSpacing } from '../math/pw';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { layout?: 'flat' | 'triangle' | string; d?: number };

const num = (v: number) => String(Math.round(v * 100) / 100);
const BAR_X = 56;

export default function ConductorSpacing({ layout: layoutProp = 'flat', d: dProp = 2, focus }: Props) {
  const [layout, setLayout] = useSyncedState(layoutProp === 'triangle' ? 'triangle' : 'flat');
  const [d, setD] = useSyncedState(dProp);
  const flat = layout === 'flat';
  const d3 = flat ? 2 * d : d;
  const De = equivalentSpacing(d, d, d3);
  const near = emph(focus, 'near', 'var(--muted)', 1.4);
  const far = emph(focus, 'far', 'var(--muted)', 1.4);
  const deOn = isFocus(focus, 'De');
  const k = 200 / Math.max(d, d3, De); // 가장 긴 값이 200px
  const text = (key: string, color: string) => (isFocus(focus, key) ? color : 'currentColor');
  const conductors: [string, number, number, number, number, 'start' | 'middle' | 'end'][] = flat
    ? [['a', 90, 55, 76, 59, 'end'], ['b', 180, 55, 166, 59, 'end'], ['c', 270, 55, 284, 59, 'start']]
    : [['a', 130, 112, 116, 116, 'end'], ['b', 180, 26, 166, 26, 'end'], ['c', 230, 112, 244, 116, 'start']];
  /** 양 끝에 눈금이 있는 치수선 */
  const dim = (x1: number, x2: number, y: number, st: { color: string; width: number }) => (
    <path d={`M${x1} ${y - 5} V${y + 5} M${x1} ${y} H${x2} M${x2} ${y - 5} V${y + 5}`} fill="none" stroke={st.color} strokeWidth={st.width} />
  );
  const bars = [
    { name: 'D₁', key: 'near', v: d, color: near.color, y: 150 },
    { name: 'D₂', key: 'near', v: d, color: near.color, y: 176 },
    { name: 'D₃', key: 'far', v: d3, color: far.color, y: 202 },
    { name: 'D_e', key: 'De', v: De, color: 'var(--ok)', y: 230 },
  ];
  return (
    <Figure
      viewBox="0 0 360 260"
      title="3상 도체 배치와 등가선간거리"
      caption={flat ? `D_e = ∛(${num(d)} × ${num(d)} × ${num(d3)}) = ${De.toFixed(2)} m = 1.26D` : `정삼각형 배치: D_e = D = ${num(d)} m`}
      controls={
        <>
          <Seg label="도체 배치" options={[{ value: 'flat', label: '수평 배치' }, { value: 'triangle', label: '정삼각형 배치' }]} value={layout} onChange={setLayout} />
          <Slider label="간격 D" min={1} max={6} step={0.5} value={d} onChange={setD} format={(v) => `${v} m`} />
        </>
      }
    >
      {flat ? (
        <g>
          <path d="M70 22 H290 M90 22 V48 M180 22 V48 M270 22 V48" fill="none" stroke="var(--muted)" strokeWidth={2} />
          <path d="M90 64 V118 M180 64 V84 M270 64 V118" fill="none" stroke="var(--line)" strokeWidth={1.2} strokeDasharray="3 3" />
          {dim(92, 178, 80, near)}
          {dim(182, 268, 80, near)}
          {dim(90, 270, 114, far)}
          <text x={135} y={97} fontSize="12" textAnchor="middle" fill={text('near', near.color)}>{`D₁ = ${num(d)} m`}</text>
          <text x={225} y={97} fontSize="12" textAnchor="middle" fill={text('near', near.color)}>{`D₂ = ${num(d)} m`}</text>
          <text x={180} y={131} fontSize="12" textAnchor="middle" fill={text('far', far.color)}>{`D₃ = ${num(d3)} m`}</text>
        </g>
      ) : (
        <g fill="none">
          <line x1={130} y1={112} x2={180} y2={26} stroke={near.color} strokeWidth={near.width} />
          <line x1={180} y1={26} x2={230} y2={112} stroke={near.color} strokeWidth={near.width} />
          <line x1={130} y1={112} x2={230} y2={112} stroke={far.color} strokeWidth={far.width} />
          <text x={145} y={70} fontSize="12" textAnchor="end" fill={text('near', near.color)}>{`D₁ = ${num(d)} m`}</text>
          <text x={215} y={70} fontSize="12" fill={text('near', near.color)}>{`D₂ = ${num(d)} m`}</text>
          <text x={180} y={130} fontSize="12" textAnchor="middle" fill={text('far', far.color)}>{`D₃ = ${num(d3)} m`}</text>
        </g>
      )}
      {conductors.map(([name, x, y, tx, ty, anchor]) => (
        <g key={name}>
          <circle cx={x} cy={y} r={8} fill="var(--pw)" stroke="none" />
          <text x={tx} y={ty} fontSize="13" textAnchor={anchor}>{name}</text>
        </g>
      ))}
      {bars.map((b) => {
        const on = isFocus(focus, b.key);
        const h = on ? 20 : 14;
        const y = b.y - (h - 14) / 2;
        return (
          <g key={b.name}>
            <text x={BAR_X - 8} y={b.y + 11} fontSize={on ? 14 : 12} textAnchor="end" fill={on ? b.color : 'currentColor'}>{svgSub(b.name)}</text>
            <rect x={BAR_X} y={y} width={b.v * k} height={h} rx={2} fill={b.color} stroke={on && deOn && b.key === 'De' ? 'var(--accent)' : 'none'} strokeWidth={3} />
            <text x={BAR_X + b.v * k + 8} y={b.y + 11} fontSize={on ? 14 : 12} fill={b.color}>{`${b.key === 'De' ? b.v.toFixed(2) : num(b.v)} m`}</text>
          </g>
        );
      })}
    </Figure>
  );
}
