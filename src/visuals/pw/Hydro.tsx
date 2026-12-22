import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Arrow } from '../common/Arrow';
import { HBar } from '../common/HBar';
import { useSyncedState } from '../common/useSyncedState';
import { emph, f2 } from '../common/geom';
import { hydroPower } from '../math/pw';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { Q?: number; H?: number; eta?: number };

const TAIL = 140; // 방수면의 y
const CY = TAIL - 2; // 수차·발전기의 중심. 방수면 높이에 두어 H = 20 m 에서도 수압관이 눈에 띄게 내려간다
const num = (v: number) => Math.round(v).toLocaleString('en-US');

export default function Hydro({ Q = 20, H: hProp = 50, eta: etaProp = 0.8, focus }: Props) {
  const [H, setH] = useSyncedState(hProp);
  const [eta, setEta] = useSyncedState(etaProp);
  const surf = TAIL - H * 1.1; // 수면
  const theory = hydroPower(Q, H);
  const out = hydroPower(Q, H, eta);
  const q = emph(focus, 'Q', 'var(--cc)', 2.4);
  const h = emph(focus, 'H', 'currentColor', 1.4);
  const qOn = isFocus(focus, 'Q');
  const hOn = isFocus(focus, 'H');
  // 수압관: 취수구 → 수차
  const [ax, ay, bx, by] = [80, surf + 3, 187, CY];
  const len = Math.hypot(bx - ax, by - ay);
  const [nx, ny] = [(by - ay) / len, -(bx - ax) / len]; // 관에 수직, 위쪽
  const at = (t: number, off: number): [number, number] => [ax + (bx - ax) * t + nx * off, ay + (by - ay) * t + ny * off];
  const [q1x, q1y] = at(0.2, 13);
  const [q2x, q2y] = at(0.62, 13);
  const [qx, qy] = at(0.4, 24);
  const bar = (key: 'theory' | 'output', y: number, name: string, value: number, color: string) => {
    const on = isFocus(focus, key);
    const w = (190 * value) / theory;
    return (
      <g>
        <HBar x={104} y={on ? y - 3 : y} h={on ? 22 : 16} name={name} value={`${num(value)} kW`} width={w} color={color} />
        {on && <rect x={102} y={y - 5} width={w + 4} height={26} rx={3} fill="none" stroke="var(--accent)" strokeWidth={2.4} />}
      </g>
    );
  };
  return (
    <Figure
      viewBox="0 0 360 230"
      title="수력발전의 낙차와 출력"
      caption={`P = 9.8QHη = 9.8 × ${Q} × ${H} × ${f2(eta)} = ${num(out)} kW`}
      controls={
        <>
          <Slider label="유효낙차 H" min={20} max={100} step={5} value={H} onChange={setH} format={(v) => `${v} m`} />
          <Slider label="효율 η" min={0.5} max={1} step={0.05} value={eta} onChange={setEta} format={f2} />
        </>
      }
    >
      {/* 수면 기준선. 수차·발전기 뒤로 지나가게 먼저 그린다 */}
      <path d={`M80 ${surf} H344`} fill="none" stroke="var(--muted)" strokeWidth={1} strokeDasharray="4 3" />
      <rect x={8} y={surf} width={72} height={24} fill="var(--cc)" stroke="none" opacity={0.35} />
      <path d={`M8 ${surf - 6} V${surf + 24} H80 V${surf - 6}`} fill="none" stroke="var(--text)" strokeWidth={1.6} />
      <text x={44} y={surf + 16} fontSize="11" textAnchor="middle">저수지</text>
      <line x1={ax} y1={ay} x2={bx} y2={by} stroke="var(--cc)" strokeWidth={7} opacity={0.55} />
      <Arrow x1={q1x} y1={q1y} x2={q2x} y2={q2y} color={q.color} width={q.width} />
      <text x={qx} y={qy} fontSize={qOn ? 14 : 12} fill={q.color}>{`Q = ${Q} m³/s`}</text>

      <rect x={190} y={TAIL} width={160} height={18} fill="var(--cc)" stroke="none" opacity={0.35} />
      <text x={310} y={TAIL + 13} fontSize="11" textAnchor="middle">방수로</text>
      <line x1={213} y1={CY} x2={246} y2={CY} stroke="var(--text)" strokeWidth={3} />
      <g fill="var(--bg)" stroke="var(--text)" strokeWidth={1.6}>
        <circle cx={200} cy={CY} r={13} />
        <circle cx={265} cy={CY} r={19} />
      </g>
      <text x={200} y={CY + 4} fontSize="11" textAnchor="middle">수차</text>
      <text x={265} y={CY + 4} fontSize="11" textAnchor="middle">발전기</text>

      <path d={`M330 ${surf} H344 M337 ${surf} V${TAIL} M330 ${TAIL} H344`} fill="none" stroke={h.color} strokeWidth={h.width} />
      <text x={354} y={surf - 6} fontSize={hOn ? 15 : 13} textAnchor="end" fill={h.color}>{`H = ${H} m`}</text>

      {bar('theory', 174, '이론 출력 9.8QH', theory, 'var(--warn)')}
      {bar('output', 204, '실제 출력 × η', out, 'var(--ok)')}
    </Figure>
  );
}
