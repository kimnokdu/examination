import { Figure } from './common/Figure';
import { Slider } from './common/Slider';
import { Arrow } from './common/Arrow';
import { svgSub } from './common/sub';
import { useSyncedState } from './common/useSyncedState';
import { emph, f1, f2 } from './common/geom';
import { isFocus, type VisualBaseProps } from './types';

interface Item { label: string; pz: number }
type Props = VisualBaseProps & { mode?: 'pi' | 'ferranti' | 'fault' | string; items?: Item[]; baseMVA?: number; kv?: number; charging?: number };

const VIEW = '0 0 360 220';
const DEFAULT_ITEMS: Item[] = [{ label: '발전기', pz: 10 }, { label: '변압기', pz: 5 }];

function Cap({ x, y, color, width }: { x: number; y: number; color: string; width: number }) {
  return (
    <g stroke={color} strokeWidth={width} fill="none">
      <line x1={x} y1={y} x2={x} y2={y + 14} />
      <line x1={x - 12} y1={y + 14} x2={x + 12} y2={y + 14} />
      <line x1={x - 12} y1={y + 22} x2={x + 12} y2={y + 22} />
      <line x1={x} y1={y + 22} x2={x} y2={y + 38} />
      <line x1={x - 12} y1={y + 38} x2={x + 12} y2={y + 38} />
      <line x1={x - 7} y1={y + 43} x2={x + 7} y2={y + 43} />
      <line x1={x - 3} y1={y + 48} x2={x + 3} y2={y + 48} />
    </g>
  );
}

function Pi({ focus }: Props) {
  const Z = emph(focus, 'Z', 'var(--text)', 2);
  const Y = emph(focus, 'Y', 'var(--cc)', 2);
  const Vs = emph(focus, 'Vs', 'var(--pw)', 2.4);
  const Vr = emph(focus, 'Vr', 'var(--pw)', 2.4);
  return (
    <Figure viewBox={VIEW} title="중거리 π형 선로" caption="중거리 π형: Z 직렬, Y/2 양끝">
      <line x1={40} y1={70} x2={130} y2={70} stroke={Z.color} strokeWidth={Z.width} />
      <rect x={130} y={54} width={100} height={32} fill="none" stroke={Z.color} strokeWidth={Z.width} />
      <text x={180} y={75} fontSize="12" textAnchor="middle" fill={Z.color}>Z = R + jX</text>
      <line x1={230} y1={70} x2={320} y2={70} stroke={Z.color} strokeWidth={Z.width} />
      <line x1={80} y1={70} x2={80} y2={95} stroke={Y.color} strokeWidth={Y.width} />
      <line x1={280} y1={70} x2={280} y2={95} stroke={Y.color} strokeWidth={Y.width} />
      <circle cx={80} cy={70} r={3} fill={Y.color} stroke="none" />
      <circle cx={280} cy={70} r={3} fill={Y.color} stroke="none" />
      <Cap x={80} y={81} color={Y.color} width={Y.width} />
      <Cap x={280} y={81} color={Y.color} width={Y.width} />
      <text x={100} y={115} fontSize="12" fill={Y.color}>Y/2</text>
      <text x={254} y={115} fontSize="12" fill={Y.color}>Y/2</text>
      <circle cx={40} cy={70} r={4} fill={Vs.color} stroke="none" />
      <circle cx={320} cy={70} r={4} fill={Vr.color} stroke="none" />
      <text x={40} y={52} fontSize="13" textAnchor="middle" fill={Vs.color}>{svgSub('V_s')}</text>
      <text x={40} y={92} fontSize="11" textAnchor="middle" fill="var(--muted)">송전단</text>
      <text x={320} y={52} fontSize="13" textAnchor="middle" fill={Vr.color}>{svgSub('V_r')}</text>
      <text x={320} y={92} fontSize="11" textAnchor="middle" fill="var(--muted)">수전단</text>
      <text x={180} y={180} fontSize="11" textAnchor="middle" fill="var(--muted)">선로 전체의 Y를 양끝에 절반씩 둔다</text>
    </Figure>
  );
}

function Ferranti({ charging: icProp = 0.6, focus }: Props) {
  const [ic, setIc] = useSyncedState(icProp);
  const C = emph(focus, 'charging', 'var(--pw)', 2.4);
  const Vs = emph(focus, 'Vs', 'var(--cc)', 2.4);
  const Vr = emph(focus, 'Vr', 'var(--ok)', 2.4);
  const [ox, oy] = [210, 120];
  const vr = 100;
  const k = 60 * ic; // jX·Ic 길이
  const vsLen = vr - k;
  return (
    <Figure
      viewBox={VIEW}
      title="페란티 현상"
      caption={ic > 0 ? `무부하·경부하: V_r > V_s → 분로리액터로 억제 · |V_s|/|V_r| = ${f2(vsLen / vr)}` : '충전전류가 없으면 V_r = V_s'}
      controls={<Slider label="충전전류" min={0} max={1} step={0.05} value={ic} onChange={setIc} format={f2} />}
    >
      <circle cx={20} cy={50} r={4} fill={Vs.color} stroke="none" />
      <text x={20} y={34} fontSize="12" textAnchor="middle" fill={Vs.color}>{svgSub('V_s')}</text>
      <line x1={20} y1={50} x2={55} y2={50} stroke="var(--text)" strokeWidth={2} />
      <rect x={55} y={40} width={40} height={20} fill="none" stroke="var(--text)" strokeWidth={2} />
      <text x={75} y={54} fontSize="11" textAnchor="middle" fill="currentColor">jX</text>
      <line x1={95} y1={50} x2={150} y2={50} stroke="var(--text)" strokeWidth={2} />
      <circle cx={150} cy={50} r={4} fill={Vr.color} stroke="none" />
      <text x={150} y={34} fontSize="12" textAnchor="middle" fill={Vr.color}>{svgSub('V_r')}</text>
      <text x={150} y={22} fontSize="11" textAnchor="middle" fill="var(--muted)">무부하</text>
      <Cap x={120} y={50} color="var(--cc)" width={2} />
      <text x={20} y={110} fontSize="11" fill="var(--muted)">선로 충전용량</text>
      <Arrow x1={30} y1={72} x2={100} y2={72} color={C.color} width={C.width} />
      <text x={36} y={88} fontSize="12" fill={C.color}>{svgSub('I_c')}</text>
      <Arrow x1={ox} y1={oy} x2={ox + vr} y2={oy} color={Vr.color} width={Vr.width} />
      <text x={ox + vr + 6} y={oy + 4} fontSize="12" fill={Vr.color}>{svgSub('V_r')}</text>
      <Arrow x1={ox} y1={oy} x2={ox} y2={oy - 70 * ic} color={C.color} width={C.width} />
      <text x={ox + 8} y={Math.min(oy - 70 * ic + 5, oy - 10)} fontSize="12" fill={C.color}>{svgSub('I_c (+90°)')}</text>
      <Arrow x1={ox + vr} y1={oy + 24} x2={ox + vr - k} y2={oy + 24} color="var(--muted)" width={2} />
      <text x={ox + vr + 6} y={oy + 28} fontSize="11" fill="var(--muted)">{svgSub('jX·I_c')}</text>
      <Arrow x1={ox} y1={oy + 48} x2={ox + vsLen} y2={oy + 48} color={Vs.color} width={Vs.width} />
      <text x={ox + vsLen + 6} y={oy + 52} fontSize="12" fill={Vs.color}>{svgSub('V_s')}</text>
      <text x={ox} y={oy + 76} fontSize="11" fill="var(--muted)">{svgSub('V_s = V_r + jX·I_c')}</text>
    </Figure>
  );
}

function Fault({ items: itemsProp, baseMVA = 10, kv = 22.9, focus }: Props) {
  const raw = Array.isArray(itemsProp) && itemsProp.length > 0 ? itemsProp : DEFAULT_ITEMS;
  const items = raw.filter((i) => i && Number.isFinite(i.pz) && i.pz >= 0);
  const total = Number(items.reduce((a, i) => a + i.pz, 0).toFixed(3)); // 0.1 + 0.2 의 꼬리 숫자를 지운다
  const n = Math.max(1, items.length);
  const bw = Math.min(62, (236 - (n - 1) * 12) / n);
  const PZ = emph(focus, 'pz', 'var(--text)', 1.8);
  const FA = emph(focus, 'fault', 'var(--bad)', 2.4);
  const ok = total > 0 && baseMVA > 0 && kv > 0;
  const ps = ok ? (100 / total) * baseMVA : 0;
  const inA = ok ? (baseMVA * 1000) / (Math.sqrt(3) * kv) : 0;
  const isA = ok ? (100 / total) * inA : 0;
  const x0 = 70;
  const lastX = x0 + n * bw + (n - 1) * 12;
  return (
    <Figure
      viewBox={VIEW}
      title="단락전류·단락용량 계산"
      caption={ok ? `합성 %Z = ${total}% → P_s = ${f1(ps)} MVA · I_s = ${f1(isA)} A` : '%Z 합계가 0이라 계산할 수 없습니다'}
    >
      <circle cx={36} cy={70} r={16} fill="none" stroke="var(--text)" strokeWidth={1.8} />
      <text x={36} y={75} fontSize="13" textAnchor="middle" fill="currentColor">G</text>
      <line x1={52} y1={70} x2={x0} y2={70} stroke="var(--text)" strokeWidth={1.8} />
      {items.map((it, i) => {
        const x = x0 + i * (bw + 12);
        return (
          <g key={`${it.label}-${i}`}>
            <rect x={x} y={48} width={bw} height={44} fill="none" stroke={PZ.color} strokeWidth={PZ.width} />
            <text x={x + bw / 2} y={67} fontSize="11" textAnchor="middle" fill={isFocus(focus, 'pz') ? PZ.color : 'currentColor'}>{it.label}</text>
            <text x={x + bw / 2} y={83} fontSize="11" textAnchor="middle" fill={isFocus(focus, 'pz') ? PZ.color : 'currentColor'}>%Z={it.pz}%</text>
            {i < items.length - 1 && <line x1={x + bw} y1={70} x2={x + bw + 12} y2={70} stroke="var(--text)" strokeWidth={1.8} />}
          </g>
        );
      })}
      <line x1={lastX} y1={70} x2={lastX + 24} y2={70} stroke="var(--text)" strokeWidth={1.8} />
      <polygon points={`${lastX + 30},46 ${lastX + 20},72 ${lastX + 28},72 ${lastX + 22},96 ${lastX + 40},64 ${lastX + 31},64 ${lastX + 38},46`} fill={FA.color} stroke="none" />
      <text x={lastX + 42} y={92} fontSize="12" fill={FA.color}>F</text>
      {ok ? (
        <g fontSize="11" fill="currentColor">
          <text x={20} y={130}>합성 %Z = {items.map((i) => i.pz).join(' + ')} = {total}% ({baseMVA} MVA 기준)</text>
          <text x={20} y={150}>{svgSub(`I_s = 100/${total} × I_n · P_s = 100/${total} × ${baseMVA} = ${f1(ps)} MVA`)}</text>
          <text x={20} y={170}>{svgSub(`I_n = P/(√3V) = ${baseMVA} MVA/(√3×${kv} kV) = ${f1(inA)} A`)}</text>
          <text x={20} y={190}>{svgSub(`I_s = 100/${total} × ${f1(inA)} = ${f1(isA)} A`)}</text>
        </g>
      ) : (
        <text x={20} y={140} fontSize="11" fill="var(--muted)">%Z 합계·기준용량·전압을 확인하세요</text>
      )}
    </Figure>
  );
}

export default function TransmissionLine(props: Props) {
  if (props.mode === 'ferranti') return <Ferranti {...props} />;
  if (props.mode === 'fault') return <Fault {...props} />;
  return <Pi {...props} />;
}
