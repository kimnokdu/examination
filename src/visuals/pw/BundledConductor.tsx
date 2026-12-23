import { Figure } from '../common/Figure';
import { Seg } from '../common/Seg';
import { svgSub } from '../common/sub';
import { useSyncedState } from '../common/useSyncedState';
import { emphKeep, f1, f2 } from '../common/geom';
import { bundledLine } from '../math/pw';
import { isFocus, type VisualBaseProps } from '../types';

/** n: 한 상의 소도체 수 */
type Props = VisualBaseProps & { n?: number };

const [CX, CY, K] = [88, 62, 1.6]; // 1 cm = 1.6px. 소도체(반지름 1.5 cm)와 간격(40 cm), 등가 반지름을 같은 축척으로 그린다
const S = 40 * K;
const POS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-S / 2, 0], [S / 2, 0]],
  3: [[0, -S / Math.sqrt(3)], [-S / 2, S / Math.sqrt(12)], [S / 2, S / Math.sqrt(12)]],
  4: [[-S / 2, -S / 2], [S / 2, -S / 2], [-S / 2, S / 2], [S / 2, S / 2]],
};
const FORMULA: Record<number, string> = { 1: 'r', 2: '√(r·s)', 3: '³√(r·s²)', 4: '⁴√(√2·r·s³)' };
const [BX, UNIT] = [112, 86]; // 막대가 시작하는 자리, 1배의 길이
const ONE = bundledLine(1);

export default function BundledConductor({ n: nProp = 2, focus }: Props) {
  const [picked, setN] = useSyncedState(nProp);
  const n = POS[picked] ? picked : 2;
  const now = bundledLine(n);
  const re = emphKeep(focus, 're', 'var(--warn)', 1.6);
  const reOn = isFocus(focus, 're');
  const bars = [
    { key: 'L', name: '인덕턴스 L', v: now.L / ONE.L, color: 'var(--pw)' },
    { key: 'C', name: '정전용량 C', v: now.C / ONE.C, color: 'var(--cc)' },
    { key: 'corona', name: '코로나 임계전압', v: now.corona, color: 'var(--ok)' },
    { key: 'power', name: '송전용량', v: now.power, color: 'var(--ok)' },
  ];
  return (
    <Figure
      viewBox="0 0 360 274"
      title="복도체의 등가 반지름과 선로정수"
      caption={`${n === 1 ? '단도체: L = 0.05 + 0.4605 log_{10}(D/r)' : `${n}도체: L = 0.05/${n} + 0.4605 log_{10}(D/r_e)`} = ${f2(now.L)} mH/km · C = ${now.C.toFixed(4)} μF/km (소도체 반지름 r = 1.5 cm, 간격 s = 40 cm, 선간거리 D = 8 m). 코로나는 소도체 표면에서 가장 센 전계로 견준 값`}
      controls={<Seg label="한 상의 소도체 수" options={[1, 2, 3, 4].map((v) => ({ value: v, label: v === 1 ? '단도체' : `${v}도체` }))} value={n} onChange={setN} />}
    >
      <circle cx={CX} cy={CY} r={now.re * K} fill={re.color} fillOpacity={0.18} stroke={re.color} strokeWidth={re.width} strokeDasharray={n === 1 ? undefined : '4 3'} />
      {POS[n].map(([x, y]) => <circle key={`${x},${y}`} cx={CX + x} cy={CY + y} r={1.5 * K} fill="currentColor" stroke="none" />)}
      <text x={184} y={38} fontSize={reOn ? 15 : 13} fill={re.color}>{svgSub(`r_e = ${FORMULA[n]}`)}</text>
      <text x={184} y={60} fontSize={reOn ? 15 : 13} fill={re.color}>{n === 1 ? '= 1.5 cm' : `= ${f1(now.re)} cm (${f1(now.re / 1.5)}배)`}</text>
      <text x={184} y={82} fontSize="11" fill="var(--muted)">{svgSub('점 = 소도체, 원 = 등가 반지름 r_e')}</text>
      {n === 4 && <text x={184} y={98} fontSize="11" fill="var(--muted)">대각선으로는 √2·s 떨어져 있다</text>}

      {bars.map((b, i) => {
        const y = 136 + i * 28;
        const on = isFocus(focus, b.key);
        return (
          <g key={b.key}>
            <text x={BX - 6} y={y + 12} fontSize="12" textAnchor="end" fill={on ? b.color : 'currentColor'}>{b.name}</text>
            <rect x={BX} y={y} width={b.v * UNIT} height={16} rx={2} fill={b.color} stroke={on ? 'var(--accent)' : 'none'} strokeWidth={3} />
            <text x={BX + Math.max(b.v, 1) * UNIT + 9} y={y + 12} fontSize={on ? 15 : 12} fill={b.color}>{`${f2(b.v)}배`}</text>
          </g>
        );
      })}
      <line x1={BX + UNIT} y1={130} x2={BX + UNIT} y2={242} stroke="currentColor" strokeWidth={1.4} />
      <text x={BX + UNIT} y={258} fontSize="11" textAnchor="middle" fill="var(--muted)">세로선 = 같은 전선 1가닥(단도체)일 때</text>
    </Figure>
  );
}
