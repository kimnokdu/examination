import { Figure } from '../common/Figure';
import { Seg } from '../common/Seg';
import { useSyncedState } from '../common/useSyncedState';
import { isFocus, type VisualBaseProps } from '../types';

const CLASSES = [
  { value: 'selv', label: 'SELV·PELV', name: ['SELV·PELV'], full: 'SELV·PELV', volts: 250, mohm: '0.5' },
  { value: 'le500', label: '500 V 이하', name: ['FELV를 포함한', '500 V 이하'], full: 'FELV를 포함한 500 V 이하', volts: 500, mohm: '1.0' },
  { value: 'gt500', label: '500 V 초과', name: ['500 V 초과'], full: '500 V 초과', volts: 1000, mohm: '1.0' },
] as const;
type Cls = (typeof CLASSES)[number]['value'];
type Props = VisualBaseProps & { cls?: Cls | string };

const [VX, RX] = [112, 266];
const volt = (v: number) => `DC ${v.toLocaleString('en-US')} V`;

export default function InsulationTest({ cls: clsProp = 'le500', focus }: Props) {
  const [cls, setCls] = useSyncedState<string>(clsProp);
  const cur = CLASSES.find((c) => c.value === cls) ?? CLASSES[1];
  const test = isFocus(focus, 'test');
  const limit = isFocus(focus, 'limit');
  const row = isFocus(focus, 'row');
  return (
    <Figure
      viewBox="0 0 360 254"
      title="저압 전로의 절연저항 측정과 기준값"
      caption={`${cur.full} → ${volt(cur.volts)} 로 재서 ${cur.mohm} MΩ 이상`}
      controls={<Seg label="전로의 구분" options={CLASSES} value={cur.value} onChange={setCls} />}
    >
      {/* 절연저항계 한 단자는 전로, 다른 단자는 대지 */}
      <rect x={8} y={20} width={92} height={56} rx={6} fill="none" stroke="currentColor" strokeWidth={1.8} />
      <text x={54} y={42} fontSize="12" textAnchor="middle">절연저항계</text>
      <text x={54} y={64} fontSize={test ? 14 : 12} fontWeight={test ? 700 : 400} textAnchor="middle" fill="var(--cc)">{volt(cur.volts)}</text>
      <path d="M100 32 H344" fill="none" stroke="var(--cc)" strokeWidth={3} />
      <path d="M100 64 H136 V90" fill="none" stroke="currentColor" strokeWidth={1.8} />
      <path d="M208 32 V46 M208 72 V90" fill="none" stroke="currentColor" strokeWidth={1.8} />
      <rect x={201} y={46} width={14} height={26} fill="none" stroke={limit ? 'var(--accent)' : 'var(--ok)'} strokeWidth={limit ? 3.5 : 2} />
      <circle cx={208} cy={32} r={3} fill="currentColor" />
      <text x={224} y={64} fontSize={limit ? 15 : 12} fontWeight={limit ? 700 : 400} fill="var(--ok)">{`R ≥ ${cur.mohm} MΩ`}</text>
      <text x={344} y={24} fontSize="11" textAnchor="end">전로</text>
      <line x1={116} y1={90} x2={344} y2={90} stroke="currentColor" strokeWidth={1.8} />
      <path d="M122 96 L116 102 M150 96 L144 102 M178 96 L172 102 M206 96 L200 102 M234 96 L228 102 M262 96 L256 102 M290 96 L284 102" fill="none" stroke="var(--muted)" strokeWidth={1} />
      <text x={344} y={105} fontSize="11" textAnchor="end">대지</text>

      <text x={VX} y={124} fontSize="11" fill="var(--muted)">시험전압</text>
      <text x={RX} y={124} fontSize="11" fill="var(--muted)">절연저항(이상)</text>
      {CLASSES.map((c, i) => {
        const y = 132 + i * 40;
        const here = c === cur;
        const strong = here && row;
        const vw = (c.volts / 1000) * 72;
        const rw = Number(c.mohm) * 44;
        const name = { fontSize: strong ? 12 : 11, fontWeight: here ? 700 : 400, fill: strong ? 'var(--accent)' : 'currentColor' };
        return (
          <g key={c.value}>
            {here && <rect x={2} y={y} width={356} height={36} rx={6} fill="var(--accent)" fillOpacity={row ? 0.22 : 0.09} stroke={row ? 'var(--accent)' : 'none'} strokeWidth={2} />}
            {c.name.map((t, k) => <text key={t} x={8} y={y + (c.name.length > 1 ? 15 + k * 15 : 22)} {...name}>{t}</text>)}
            <rect x={VX} y={y + 10} width={vw} height={16} rx={2} fill="var(--cc)" stroke={test ? 'var(--accent)' : 'none'} strokeWidth={3} />
            <text x={VX + vw + 6} y={y + 22} fontSize={test ? 12 : 11} fontWeight={test ? 700 : 400} fill="var(--cc)">{volt(c.volts)}</text>
            <rect x={RX} y={y + 10} width={rw} height={16} rx={2} fill="var(--ok)" stroke={limit ? 'var(--accent)' : 'none'} strokeWidth={3} />
            <text x={RX + rw + 5} y={y + 22} fontSize="11" fontWeight={limit ? 700 : 400} fill="var(--ok)">{`${c.mohm} MΩ`}</text>
          </g>
        );
      })}
    </Figure>
  );
}
