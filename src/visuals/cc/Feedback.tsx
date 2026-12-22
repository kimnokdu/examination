import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Seg } from '../common/Seg';
import { Arrow } from '../common/Arrow';
import { Frac } from '../common/Frac';
import { useSyncedState } from '../common/useSyncedState';
import { emph, f1, f2 } from '../common/geom';
import { closedLoopGain } from '../math/ac';
import { isFocus, type VisualBaseProps } from '../types';

/** 전달함수는 [분자, 분모?] */
type Props = VisualBaseProps & { g?: string[]; h?: string[]; closed?: string[]; closedPos?: string[]; positive?: boolean };

const inline = ([num, den]: string[]) => (den ? `${num}/(${den})` : num);

/** 블록 안(또는 결과 자리)의 전달함수. (x, y) 는 가운데 */
function Value({ x, y, tf, color, fontSize = 14 }: { x: number; y: number; tf: string[]; color?: string; fontSize?: number }) {
  const [num, den] = tf;
  return den
    ? <Frac x={x} y={y} num={num} den={den} color={color} fontSize={fontSize} />
    : <text x={x} y={y + 5} fontSize={fontSize} textAnchor="middle" fill={color}>{num}</text>;
}

export default function Feedback({ g, h = ['1'], closed, closedPos, positive: posProp = false, focus }: Props) {
  const [positive, setPositive] = useSyncedState(posProp);
  const [G, setG] = useSyncedState(10);
  const [H, setH] = useSyncedState(1);
  const numeric = !g;
  const gain = closedLoopGain(G, H, positive);
  const sign = positive ? '−' : '+'; // 분모의 부호
  const result = numeric ? [gain === null ? '발산' : f2(gain)] : ((positive ? closedPos : closed) ?? ['?']);
  const caption = numeric
    ? `C/R = ${G}/(1 ${sign} ${G} × ${H}) ${gain === null ? '→ 발산 (GH ≥ 1)' : `= ${f2(gain)}`}${!positive && H > 0 ? ' · GH 가 크면 1/H 에 가까워진다' : ''}`
    : `${positive ? '정궤환' : '부궤환'}: C/R = G/(1 ${sign} GH) = ${inline(result)}`;
  const gE = emph(focus, 'G', 'var(--text)', 1.6);
  const hE = emph(focus, 'H', 'var(--text)', 1.6);
  const loop = emph(focus, 'loop', 'var(--text)', 1.6);
  const sum = emph(focus, 'sum', 'var(--text)', 1.6);
  const res = emph(focus, 'result', numeric && gain === null ? 'var(--bad)' : 'var(--ok)', 2);
  const on = isFocus(focus, 'result');
  const hBox = isFocus(focus, 'H') ? hE : loop;
  return (
    <Figure
      viewBox="0 0 360 270"
      title="피드백 블록선도와 폐루프 전달함수"
      caption={caption}
      controls={
        <>
          <Seg label="궤환 방식" options={[{ value: false, label: '부궤환' }, { value: true, label: '정궤환' }]} value={positive} onChange={setPositive} />
          {numeric && <Slider label="G" min={1} max={50} step={1} value={G} onChange={setG} />}
          {numeric && <Slider label="H" min={0} max={2} step={0.1} value={H} onChange={setH} format={f1} />}
        </>
      }
    >
      <Arrow x1={14} y1={60} x2={59} y2={60} />
      <Arrow x1={81} y1={60} x2={126} y2={60} />
      <Arrow x1={222} y1={60} x2={342} y2={60} />
      <text x={16} y={50} fontSize="14">R</text>
      <text x={330} y={50} fontSize="14">C</text>

      <circle cx={70} cy={60} r={11} fill="none" stroke={sum.color} strokeWidth={sum.width} />
      <text x={50} y={49} fontSize={isFocus(focus, 'sum') ? 18 : 15} textAnchor="middle" fill={sum.color}>+</text>
      <text x={57} y={87} fontSize={isFocus(focus, 'sum') ? 18 : 15} textAnchor="middle" fill={sum.color}>{positive ? '+' : '−'}</text>

      <rect x={126} y={32} width={96} height={56} rx={4} fill="none" stroke={gE.color} strokeWidth={gE.width} />
      <text x={174} y={24} fontSize="12" textAnchor="middle" fill="var(--muted)">G</text>
      <Value x={174} y={60} tf={numeric ? [String(G)] : g} />

      <path d="M266 60 V144 H222 M126 144 H70 V120" fill="none" stroke={loop.color} strokeWidth={loop.width} />
      <Arrow x1={70} y1={120} x2={70} y2={71} color={loop.color} width={loop.width} />
      <circle cx={266} cy={60} r={3.5} fill={loop.color} stroke="none" />
      <rect x={126} y={116} width={96} height={56} rx={4} fill="none" stroke={hBox.color} strokeWidth={hBox.width} />
      <text x={174} y={108} fontSize="12" textAnchor="middle" fill="var(--muted)">H</text>
      <Value x={174} y={144} tf={numeric ? [String(H)] : h} />

      <text x={214} y={225} fontSize="15" textAnchor="end">{`C/R = G/(1 ${sign} GH) =`}</text>
      <Value x={266} y={220} tf={result} color={res.color} fontSize={on ? 18 : 15} />
      {on && <rect x={228} y={194} width={76} height={54} rx={6} fill="none" stroke={res.color} strokeWidth={res.width} />}
    </Figure>
  );
}
