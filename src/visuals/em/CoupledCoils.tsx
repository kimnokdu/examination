import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Seg } from '../common/Seg';
import { HBar } from '../common/HBar';
import { Arrow } from '../common/Arrow';
import { useSyncedState } from '../common/useSyncedState';
import { emph, f2 } from '../common/geom';
import { mutualInductance, seriesInductance } from '../math/em';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { L1?: number; L2?: number; k?: number; aiding?: boolean };

const [Y, C1, C2, W] = [54, 50, 220, 90]; // 코일 높이, 두 코일의 왼쪽 끝, 코일 길이
const X0 = 64;
const FULL = 246; // 결합계수 1 의 막대 끝에 값 글자가 들어갈 자리를 남긴다
const num = (v: number) => String(Number(v.toFixed(2)));
/** 반원 5개로 그린 코일 */
const coilPath = (x: number) => `M${x} ${Y} ${'a9 13 0 0 1 18 0 '.repeat(5)}`;

export default function CoupledCoils({ L1 = 4, L2 = 9, k: kProp = 0.5, aiding: aidProp = true, focus }: Props) {
  const [k, setK] = useSyncedState(kProp);
  const [aiding, setAiding] = useSyncedState(aidProp);
  const M = mutualInductance(L1, L2, k);
  const L = seriesInductance(L1, L2, M, aiding);
  const px = FULL / (L1 + L2 + 2 * Math.sqrt(L1 * L2));
  const [xMid, xSum] = [X0 + L1 * px, X0 + (L1 + L2) * px];
  const xEnd = X0 + L * px;
  const sign = aiding ? '+' : '−';
  const m = emph(focus, 'M', 'var(--muted)', 1.4);
  const twoM = emph(focus, 'M', 'var(--warn)', 2);
  const flux = emph(focus, 'flux', 'var(--pw)', 2.2);
  const total = emph(focus, 'total', 'var(--ok)', 2);
  const dot2 = aiding ? C2 : C2 + W;
  return (
    <Figure
      viewBox="0 0 360 240"
      title="직렬로 이은 두 코일의 합성 인덕턴스"
      caption={`M = k√(L₁L₂) = ${f2(k)} × ${num(Math.sqrt(L1 * L2))} = ${num(M)} mH · ${aiding ? '가동' : '차동'}: L = L₁ + L₂ ${sign} 2M = ${num(L)} mH`}
      controls={
        <>
          <Seg label="접속 방법" options={[{ value: true, label: '가동접속' }, { value: false, label: '차동접속' }]} value={aiding} onChange={setAiding} />
          <Slider label="결합계수 k" min={0} max={1} step={0.05} value={k} onChange={setK} format={f2} />
        </>
      }
    >
      <g fill="none" stroke="var(--text)" strokeWidth={2}>
        <path d={`M10 ${Y} H${C1} M${C1 + W} ${Y} H${C2} M${C2 + W} ${Y} H350`} />
        <path d={coilPath(C1)} />
        <path d={coilPath(C2)} />
      </g>
      <Arrow x1={14} y1={Y} x2={40} y2={Y} color="var(--pw)" width={2} />
      <text x={24} y={Y - 8} fontSize="13" fill="var(--pw)">i</text>
      <Arrow x1={318} y1={Y} x2={346} y2={Y} color="var(--pw)" width={2} />
      <circle cx={C1} cy={Y - 17} r={isFocus(focus, 'flux') ? 6 : 4} fill={flux.color} stroke="none" />
      <circle cx={dot2} cy={Y - 17} r={isFocus(focus, 'flux') ? 6 : 4} fill={flux.color} stroke="none" />
      <path d={`M${C1 + W / 2} ${Y - 19} Q180 ${Y - 52} ${C2 + W / 2} ${Y - 19}`} fill="none" stroke={m.color} strokeWidth={m.width} strokeDasharray="5 3" />
      <text x={180} y={Y - 41} fontSize={isFocus(focus, 'M') ? 16 : 13} textAnchor="middle" fill={m.color}>M</text>

      <Arrow x1={C1 + 12} y1={Y + 18} x2={C1 + W - 12} y2={Y + 18} color={flux.color} width={flux.width} />
      <Arrow x1={aiding ? C2 + 12 : C2 + W - 12} y1={Y + 18} x2={aiding ? C2 + W - 12 : C2 + 12} y2={Y + 18} color={flux.color} width={flux.width} />
      <text x={C1 + W / 2} y={Y + 35} fontSize="12" textAnchor="middle" fill={flux.color}>Φ₁</text>
      <text x={C2 + W / 2} y={Y + 35} fontSize="12" textAnchor="middle" fill={flux.color}>Φ₂</text>

      <text x={X0 - 6} y={136} fontSize="12" textAnchor="end">L₁ + L₂</text>
      <rect x={X0} y={124} width={L1 * px} height={16} fill="var(--muted)" stroke="none" />
      <rect x={xMid} y={124} width={L2 * px} height={16} fill="var(--muted)" stroke="none" opacity={0.6} />
      <text x={(X0 + xMid) / 2} y={119} fontSize="12" textAnchor="middle">{num(L1)}</text>
      <text x={(xMid + xSum) / 2} y={119} fontSize="12" textAnchor="middle">{num(L2)}</text>

      <line x1={xSum} y1={140} x2={xSum} y2={168} stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 3" />
      <text x={X0 - 6} y={172} fontSize="12" textAnchor="end">{`${sign}2M`}</text>
      <Arrow x1={xSum} y1={168} x2={xEnd} y2={168} color={twoM.color} width={isFocus(focus, 'M') ? 12 : 8} head={16} />
      <text x={aiding ? xSum - 7 : xSum + 7} y={172} fontSize="12" textAnchor={aiding ? 'end' : 'start'} fill={twoM.color}>{`${sign}2M = ${aiding || M === 0 ? '' : '−'}${num(2 * M)}`}</text>

      <line x1={xEnd} y1={168} x2={xEnd} y2={204} stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 3" />
      <HBar x={X0} y={204} name="합성 L" value={`${num(L)} mH`} width={L * px} color={total.color} h={isFocus(focus, 'total') ? 22 : 16} />
    </Figure>
  );
}
