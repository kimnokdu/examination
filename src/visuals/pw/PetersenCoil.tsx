import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { BarArrow } from '../common/Arrow';
import { svgSub } from '../common/sub';
import { useSyncedState } from '../common/useSyncedState';
import { emphKeep, f1, f2 } from '../common/geom';
import { petersen } from '../math/pw';
import { isFocus, type VisualBaseProps } from '../types';

/** ratio: 리액터의 L 이 공진값 1/(3ω²C) 의 몇 배인가 */
type Props = VisualBaseProps & { ratio?: number };

const [NX, NY] = [58, 52]; // 중성점
const PHASE = [30, 52, 74];
const GROUND = 158;
const FAULT = 300;
const [ZX, UNIT] = [136, 92]; // 전류 화살표의 0, I_C 의 길이

export default function PetersenCoil({ ratio: ratioProp = 1, focus }: Props) {
  const [ratio, setRatio] = useSyncedState(ratioProp);
  const { il, ig } = petersen(ratio);
  const zero = Math.abs(ig) < 0.005;
  const coil = emphKeep(focus, 'coil', 'var(--pw)', 2.2);
  const cap = emphKeep(focus, 'cap', 'var(--cc)', 2);
  const fault = emphKeep(focus, 'fault', zero ? 'var(--ok)' : 'var(--bad)', 2.4);
  const [coilOn, capOn, faultOn] = ['coil', 'cap', 'fault'].map((k) => isFocus(focus, k));
  const rows = [
    { key: 'cap', name: 'I_C = 1 (진상)', from: 0, to: 1, y: 196, st: cap, on: capOn },
    { key: 'coil', name: `I_L = ${f2(il)} (지상)`, from: 1, to: 1 - il, y: 222, st: coil, on: coilOn },
    { key: 'fault', name: zero ? '지락전류 = 0' : `지락전류 = ${f2(Math.abs(ig))}`, from: 0, to: ig, y: 248, st: fault, on: faultOn },
  ];
  return (
    <Figure
      viewBox="0 0 360 274"
      title="소호리액터 접지 계통의 1선 지락"
      caption={zero
        ? 'L = 1/(3ω²C) → ωL = 1/(3ωC) → I_L = I_C → 지락전류 0'
        : `L 이 공진값의 ${f1(ratio)}배 → I_L = I_C ÷ ${f1(ratio)} → 지락전류 ${f2(Math.abs(ig))}·I_C 가 남는다 (${ig > 0 ? '부족보상' : '과보상'})`}
      controls={<Slider label="리액터 L" min={0.5} max={3} step={0.1} value={ratio} onChange={setRatio} format={(v) => (v === 1 ? '공진값' : `${f1(v)}배`)} />}
    >
      {/* 변압기 2차(Y)와 3상 선로 */}
      <circle cx={NX} cy={NY} r={26} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <path d={`M${NX} ${NY} L${NX + 18} ${PHASE[0] + 4} M${NX} ${NY} H${NX + 24} M${NX} ${NY} L${NX + 18} ${PHASE[2] - 4}`} stroke="currentColor" strokeWidth={1.6} />
      {PHASE.map((y, i) => <path key={y} d={`M${NX + [14, 26, 14][i]} ${y} H336`} stroke="currentColor" strokeWidth={1.6} />)}
      <circle cx={NX} cy={NY} r={3} fill="currentColor" stroke="none" />
      <text x={NX - 6} y={NY - 5} fontSize="12" textAnchor="end">N</text>

      {/* 소호리액터 */}
      <path d={`M${NX} ${NY} V96 ${'a7 6 0 0 1 0 12 '.repeat(3)}V${GROUND}`} fill="none" stroke={coil.color} strokeWidth={coil.width} />
      <text x={NX - 6} y={118} fontSize={coilOn ? 17 : 14} textAnchor="end" fill={coil.color}>L</text>

      {/* 대지 정전용량 */}
      {[140, 172, 204].map((x, i) => (
        <g key={x} stroke={cap.color} strokeWidth={cap.width} opacity={i === 2 ? 0.4 : 1}>
          <circle cx={x} cy={PHASE[i]} r={2.5} fill={cap.color} stroke="none" />
          <path d={`M${x} ${PHASE[i]} V116 M${x - 9} 116 H${x + 9} M${x - 9} 122 H${x + 9} M${x} 122 V${GROUND}`} fill="none" />
        </g>
      ))}
      <text x={218} y={114} fontSize={capOn ? 14 : 12} fill={cap.color}>상마다 C</text>
      <text x={218} y={132} fontSize={capOn ? 14 : 12} fill={cap.color}>합 3C</text>

      {/* 지락점과 대지 */}
      <path d={`M${NX - 14} ${GROUND} H${FAULT + 20}`} stroke="var(--muted)" strokeWidth={2.4} />
      <path d={Array.from({ length: 14 }, (_, i) => `M${50 + 20 * i} ${GROUND} L${44 + 20 * i} ${GROUND + 8}`).join(' ')} stroke="var(--muted)" strokeWidth={1.2} />
      <path d={`M${FAULT} ${PHASE[2]} L${FAULT - 7} ${PHASE[2] + 26} H${FAULT + 5} L${FAULT} ${GROUND - 2}`} fill="none" stroke={fault.color} strokeWidth={fault.width} strokeDasharray={zero ? '4 4' : undefined} />
      <text x={FAULT + 12} y={124} fontSize={faultOn ? 14 : 12} fill={fault.color}>지락</text>

      {/* 지락점의 전류: I_C 에서 I_L 을 뺀 나머지 */}
      <path d={`M${ZX} 184 V262`} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="3 3" />
      {rows.map((row) => {
        const [x1, x2] = [ZX + UNIT * row.from, ZX + UNIT * row.to];
        return (
          <g key={row.key}>
            {Math.abs(x2 - x1) < 0.5
              ? <circle cx={ZX} cy={row.y} r={5} fill={row.st.color} stroke="none" />
              : <BarArrow x1={x1} x2={x2} y={row.y} color={row.st.color} width={row.st.width + 2.5} head={13} />}
            <text x={ZX + UNIT + 12} y={row.y + 4} fontSize={row.on ? 14 : 12} fill={row.st.color}>{svgSub(row.name)}</text>
          </g>
        );
      })}
    </Figure>
  );
}
