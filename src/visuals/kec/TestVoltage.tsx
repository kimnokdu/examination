import { Figure } from '../common/Figure';
import { Seg } from '../common/Seg';
import { useSyncedState } from '../common/useSyncedState';
import { WITHSTAND, withstandTest, type NeutralGrounding, type WithstandRow } from '../math/kec';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { kv?: number; grounding?: NeutralGrounding | string };

const GROUNDINGS: readonly NeutralGrounding[] = ['none', 'grounded', 'multi', 'direct', 'directStation'];
const VIEWS: { label: string; kv: number; grounding: NeutralGrounding }[] = [
  { label: '6.9 kV', kv: 6.9, grounding: 'none' },
  { label: '22.9 kV 다중접지', kv: 22.9, grounding: 'multi' },
  { label: '22.9 kV 그 밖', kv: 22.9, grounding: 'none' },
  { label: '66 kV 비접지', kv: 66, grounding: 'none' },
  { label: '154 kV 직접접지', kv: 154, grounding: 'direct' },
  { label: '345 kV 발·변전소', kv: 345, grounding: 'directStation' },
];
const BX = 170;
const ONE = BX + 100;
const num = (v: number) => String(Number(v.toFixed(3)));

export default function TestVoltage({ kv: kvProp = 6.9, grounding: gProp = 'none', focus }: Props) {
  const [kv, setKv] = useSyncedState(kvProp);
  const [g, setG] = useSyncedState<string>(gProp);
  const grounding = GROUNDINGS.find((v) => v === g) ?? 'none';
  const t = withstandTest(kv, grounding);
  const { name, k, min } = WITHSTAND[t.row];
  const bar = isFocus(focus, 'bar');
  const others = isFocus(focus, 'others');
  const result = isFocus(focus, 'result');
  const caption = t.byMin
    ? `최대사용전압 ${kv} kV(${name}) × ${k} = ${num(kv * k)} kV → 최저 ${min} kV 를 10분간`
    : `최대사용전압 ${kv} kV(${name}) × ${k} = ${num(t.value)} kV 를 10분간`;
  return (
    <Figure
      viewBox="0 0 360 250"
      title="전로의 절연내력 시험전압 배수"
      caption={caption}
      controls={
        <Seg
          label="전로" options={VIEWS.map((v, i) => ({ value: i, label: v.label }))}
          value={VIEWS.findIndex((v) => v.kv === kv && v.grounding === grounding)}
          onChange={(i) => { setKv(VIEWS[i].kv); setG(VIEWS[i].grounding); }}
        />
      }
    >
      <text x={ONE} y={14} fontSize="11" textAnchor="middle" fill="var(--muted)">× 1 (최대사용전압)</text>
      <line x1={ONE} y1={20} x2={ONE} y2={198} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 3" />
      {(Object.keys(WITHSTAND) as WithstandRow[]).map((key, i) => {
        const row = WITHSTAND[key];
        const y = 26 + i * 24;
        const chosen = key === t.row;
        const lit = chosen ? bar : others;
        const color = chosen ? 'var(--cc)' : others ? 'var(--accent)' : 'var(--muted)';
        const w = row.k * 100;
        // 1.0 점선에 걸리는 값은 점선 오른쪽에 쓴다
        const lx = BX + w < ONE && BX + w + 30 > ONE ? ONE + 4 : BX + w + 5;
        return (
          <g key={key}>
            <text x={BX - 6} y={y + 15} fontSize="11" fontWeight={chosen ? 700 : 400} textAnchor="end" fill={chosen && bar ? 'var(--accent)' : 'currentColor'}>{row.name}</text>
            <rect x={BX} y={y + 3} width={w} height={16} rx={2} fill={color} fillOpacity={chosen || others ? 1 : 0.4} stroke={chosen && bar ? 'var(--accent)' : 'none'} strokeWidth={3} />
            <text x={lx} y={y + 15} fontSize={lit ? 13 : 11} fontWeight={chosen || lit ? 700 : 400} fill={color}>{String(row.k)}</text>
          </g>
        );
      })}
      {result && <rect x={40} y={210} width={280} height={34} rx={8} fill="var(--accent)" fillOpacity={0.14} stroke="var(--accent)" strokeWidth={2} />}
      <text x={180} y={234} fontSize={result ? 21 : 18} fontWeight={700} textAnchor="middle" fill="var(--cc)">{t.byMin ? `최저 ${min} kV` : `${kv} × ${k} = ${num(t.value)} kV`}</text>
    </Figure>
  );
}
