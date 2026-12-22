import { Figure } from '../common/Figure';
import { Seg } from '../common/Seg';
import { HBar } from '../common/HBar';
import { useSyncedState } from '../common/useSyncedState';
import { emph, polar } from '../common/geom';
import { syncSpeed } from '../math/machine';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { p?: number; f?: number };

const POLES = [2, 4, 6, 8];
const [CX, CY, R] = [76, 74, 34];
const [WX0, WX1, WY, AMP] = [158, 346, 68, 34];
const comma = (v: number) => Math.round(v).toLocaleString('en-US');

export default function SyncPoles({ p: pProp = 4, f: fProp = 60, focus }: Props) {
  const [p, setP] = useSyncedState(POLES.includes(pProp) ? pProp : 4);
  const [f, setF] = useSyncedState(fProp);
  const rpm = syncSpeed(f, p);
  const pairs = p / 2;
  const poles = isFocus(focus, 'poles');
  const cyc = emph(focus, 'cycles', 'var(--cc)', 2);
  const cycOn = isFocus(focus, 'cycles');
  const speed = isFocus(focus, 'speed');
  const wave = Array.from({ length: 181 }, (_, i) => `${i ? 'L' : 'M'}${(WX0 + ((WX1 - WX0) * i) / 180).toFixed(1)} ${(WY - AMP * Math.sin((2 * Math.PI * pairs * i) / 180)).toFixed(1)}`).join(' ');
  // 회전 화살표: 고정자 바깥을 반시계로 도는 호와 화살촉
  const [ax, ay] = polar(CX, CY, 60, 20);
  const [bx, by] = polar(CX, CY, 60, 75);
  const [h1x, h1y] = polar(CX, CY, 55, 68);
  const [h2x, h2y] = polar(CX, CY, 66, 68);
  return (
    <Figure
      viewBox="0 0 360 270"
      title="극수와 동기속도"
      caption={`N_s = 120f/p = 120 × ${f}/${p} = ${comma(rpm)} rpm · 한 바퀴에 극쌍 수만큼(${pairs}주기) 전압이 생긴다`}
      controls={
        <>
          <Seg label="극수" options={POLES.map((v) => ({ value: v, label: `${v}극` }))} value={p} onChange={setP} />
          <Seg label="주파수" options={[{ value: 50, label: '50 Hz' }, { value: 60, label: '60 Hz' }]} value={f} onChange={setF} />
        </>
      }
    >
      <circle cx={CX} cy={CY} r={48} fill="none" stroke="var(--muted)" strokeWidth={7} opacity={0.45} />
      {Array.from({ length: p }, (_, i) => {
        const [a1, a2, mid] = [90 - (180 / p) + (360 / p) * i, 90 + (180 / p) + (360 / p) * i, 90 + (360 / p) * i];
        const [x1, y1] = polar(CX, CY, R, a1);
        const [x2, y2] = polar(CX, CY, R, a2);
        const [tx, ty] = polar(CX, CY, 23, mid);
        return (
          <g key={i}>
            <path d={`M${CX} ${CY} L${x1} ${y1} A${R} ${R} 0 0 0 ${x2} ${y2} Z`} fill={i % 2 ? 'var(--cc)' : 'var(--bad)'} stroke="var(--bg)" strokeWidth={1} />
            <text className="on-fill" x={tx} y={ty + 4} fontSize="12" textAnchor="middle" fill="var(--bg)">{i % 2 ? 'S' : 'N'}</text>
          </g>
        );
      })}
      {poles && <circle cx={CX} cy={CY} r={R + 3} fill="none" stroke="var(--accent)" strokeWidth={4} />}
      <path d={`M${ax} ${ay} A60 60 0 0 0 ${bx} ${by}`} fill="none" stroke="currentColor" strokeWidth={2} />
      <polygon points={`${polar(CX, CY, 60, 84).join(',')} ${h1x},${h1y} ${h2x},${h2y}`} fill="currentColor" stroke="none" />
      <text x={CX} y={140} fontSize={poles ? 14 : 12} textAnchor="middle" fill={poles ? 'var(--accent)' : 'currentColor'}>{`회전자 ${p}극`}</text>

      <line x1={WX0} y1={WY} x2={WX1} y2={WY} stroke="var(--line)" strokeWidth={1.2} />
      <line x1={WX0} y1={WY - AMP - 4} x2={WX0} y2={WY + AMP + 4} stroke="var(--line)" strokeWidth={1.2} />
      <text x={WX0} y={24} fontSize="11" fill="var(--muted)">유도전압</text>
      <path d={wave} fill="none" stroke={cyc.color} strokeWidth={cyc.width} />
      <text x={WX0} y={118} fontSize="11" fill="var(--muted)">0°</text>
      <text x={WX1} y={118} fontSize="11" textAnchor="end" fill="var(--muted)">360°</text>
      <text x={(WX0 + WX1) / 2} y={138} fontSize={cycOn ? 15 : 12} textAnchor="middle" fill={cycOn ? cyc.color : 'currentColor'}>{`한 바퀴 = ${pairs}주기`}</text>

      <text x={348} y={158} fontSize="11" textAnchor="end" fill="var(--muted)">{`동기속도 [rpm], ${f} Hz`}</text>
      {POLES.map((v, i) => {
        const n = syncSpeed(f, v);
        const on = v === p;
        const y = 165 + i * 26;
        const w = (n / 3600) * 210;
        return (
          <g key={v} opacity={on ? 1 : 0.75}>
            <HBar x={62} y={y} name={`${v}극`} value={comma(n)} width={w} color={on ? 'var(--ok)' : 'var(--muted)'} />
            {on && speed && <rect x={60} y={y - 3} width={w + 4} height={22} rx={3} fill="none" stroke="var(--accent)" strokeWidth={3} />}
          </g>
        );
      })}
    </Figure>
  );
}
