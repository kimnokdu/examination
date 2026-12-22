import { Figure } from '../common/Figure';
import { Seg } from '../common/Seg';
import { useSyncedState } from '../common/useSyncedState';
import { isFocus, type VisualBaseProps } from '../types';

const CONDS = [
  { value: 'low', label: '저압' },
  { value: 'high', label: '고압 이상' },
  { value: 'lightning', label: '피뢰시스템 접속' },
] as const;
type Cond = (typeof CONDS)[number]['value'];
type Props = VisualBaseProps & { cond?: Cond | string };

/** 원의 넓이가 단면적에 비례한다(반지름 = √(A/π) × 11px) */
const WIRES = [
  { key: 'cu6', name: '구리 6 mm²', when: '저압', area: 6, cx: 56, color: 'var(--copper)' },
  { key: 'cu16', name: '구리 16 mm²', when: '고압 이상·피뢰 접속', area: 16, cx: 168, color: 'var(--copper)' },
  { key: 'fe50', name: '철 50 mm²', when: '모든 경우', area: 50, cx: 294, color: 'var(--muted)' },
];
const BASE = 128;
const CAPTION: Record<Cond, string> = {
  low: '저압 접지도체: 구리 6 mm² · 철 50 mm² 이상',
  high: '고압 이상 접지도체: 구리 16 mm² · 철 50 mm² 이상',
  lightning: '피뢰시스템이 접속되는 접지도체: 저압이라도 구리 16 mm² · 철 50 mm² 이상',
};

export default function ConductorSize({ cond: condProp = 'low', focus }: Props) {
  const [cond, setCond] = useSyncedState<string>(condProp);
  const cur: Cond = CONDS.find((c) => c.value === cond)?.value ?? 'low';
  const need = [cur === 'low' ? 'cu6' : 'cu16', 'fe50'];
  return (
    <Figure
      viewBox="0 0 360 200"
      title="접지도체 최소 단면적 비교"
      caption={CAPTION[cur]}
      controls={<Seg label="조건" options={CONDS} value={cur} onChange={setCond} />}
    >
      <line x1={8} y1={BASE + 4} x2={352} y2={BASE + 4} stroke="var(--line)" strokeWidth={1.4} />
      {WIRES.map((w) => {
        const r = Math.sqrt(w.area / Math.PI) * 11;
        const on = isFocus(focus, w.key);
        const used = need.includes(w.key);
        return (
          <g key={w.key}>
            <circle
              cx={w.cx} cy={BASE - r} r={r} fill={used ? w.color : 'none'}
              stroke={on ? 'var(--accent)' : w.color} strokeWidth={on ? 5 : 1.8} strokeDasharray={used ? undefined : '5 4'}
            />
            <text x={w.cx} y={BASE + 26} fontSize={on ? 15 : 13} fontWeight={used ? 700 : 400} textAnchor="middle" fill={on ? 'var(--accent)' : used ? 'currentColor' : 'var(--muted)'}>{w.name}</text>
            <text x={w.cx} y={BASE + 48} fontSize="11" textAnchor="middle" fill={on ? 'var(--accent)' : 'var(--muted)'}>{w.when}</text>
          </g>
        );
      })}
      <text x={8} y={18} fontSize="11" fill="var(--muted)">원의 넓이 = 단면적 비율</text>
      <text x={8} y={36} fontSize="11" fill="var(--muted)">채운 원 = 지금 조건의 최소</text>
    </Figure>
  );
}
