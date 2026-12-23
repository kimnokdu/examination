import { Figure } from '../common/Figure';
import { Seg } from '../common/Seg';
import { Arrow } from '../common/Arrow';
import { useSyncedState } from '../common/useSyncedState';
import { arcPath, emph, f2, polar } from '../common/geom';
import { phaseGap } from '../math/machine';
import { isFocus, type VisualBaseProps } from '../types';

/** 병렬로 묶을 두 변압기의 결선(1차-2차) */
type Props = VisualBaseProps & { a?: string; b?: string };

/** 1·2차 사이의 위상차(도) */
const SHIFT: Record<string, number> = { 'Δ-Δ': 0, 'Y-Y': 0, 'Δ-Y': 30, 'Y-Δ': 30 };
const KINDS = Object.keys(SHIFT);
const known = (k: string, other: string) => (k in SHIFT ? k : other);
const [OX, OY, LEN] = [22, 150, 122];
const [GX, GY, CW, CH] = [232, 66, 30, 27]; // 표의 첫 칸, 칸의 폭과 높이

const cross = (x: number, y: number) => `M${x - 5} ${y - 5} L${x + 5} ${y + 5} M${x + 5} ${y - 5} L${x - 5} ${y + 5}`;

export default function ParallelBank({ a: aProp = 'Δ-Δ', b: bProp = 'Δ-Y', focus }: Props) {
  const [a, setA] = useSyncedState(known(aProp, 'Δ-Δ'));
  const [b, setB] = useSyncedState(known(bProp, 'Δ-Y'));
  const gap = Math.abs(SHIFT[a] - SHIFT[b]);
  const ok = gap === 0;
  const shift = emph(focus, 'shift', 'currentColor', 1.6);
  const dv = emph(focus, 'gap', 'var(--bad)', 2.6);
  const [shiftOn, gapOn, gridOn] = ['shift', 'gap', 'grid'].map((k) => isFocus(focus, k));
  const [ax, ay] = polar(OX, OY, LEN, SHIFT[a]);
  const [bx, by] = polar(OX, OY, LEN, SHIFT[b]);
  const verdict = ok ? 'var(--ok)' : 'var(--bad)';
  return (
    <Figure
      viewBox="0 0 360 232"
      title="두 변압기의 결선에 따른 위상차와 병렬운전"
      caption={ok
        ? `${a} 와 ${b}: ${a !== b && SHIFT[a] ? '둘 다 30° 변위. 변위의 방향까지 같게 이으면' : '위상변위가 같다 →'} 병렬운전 가능 (극성·권수비·%임피던스도 같아야 한다)`
        : `${a} 와 ${b}: 위상차 30° → 차전압은 전압의 2 sin15° = ${f2(phaseGap(30))}배 → 순환전류 → 병렬운전 불가`}
      controls={
        <>
          <Seg label="1호기 결선" options={KINDS.map((k) => ({ value: k, label: k }))} value={a} onChange={setA} />
          <Seg label="2호기 결선" options={KINDS.map((k) => ({ value: k, label: k }))} value={b} onChange={setB} />
        </>
      }
    >
      <text x={12} y={24} fontSize="12" fill="var(--cc)">{`1호기 ${a}: ${SHIFT[a]}°`}</text>
      <text x={12} y={44} fontSize="12" fill="var(--pw)">{`2호기 ${b}: ${SHIFT[b]}°`}</text>
      <path d={`M${OX} ${OY} H${OX + LEN + 12}`} stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 3" />
      <Arrow x1={OX} y1={OY} x2={ax} y2={ay} color="var(--cc)" width={6} head={14} />
      <Arrow x1={OX} y1={OY} x2={bx} y2={by} color="var(--pw)" width={2.4} head={10} />
      {!ok && (
        <>
          <path d={arcPath(OX, OY, 46, 0, 30)} fill="none" stroke={shift.color} strokeWidth={shift.width} />
          <text x={OX + 56} y={OY - 11} fontSize={shiftOn ? 15 : 12} fill={shift.color}>30°</text>
          <Arrow x1={ax} y1={ay} x2={bx} y2={by} color={dv.color} width={dv.width} />
          <text x={OX + LEN + 2} y={(ay + by) / 2} fontSize={gapOn ? 16 : 13} fill={dv.color}>ΔV</text>
        </>
      )}
      <text x={12} y={184} fontSize={gapOn ? 14 : 12} fill={gapOn ? dv.color : verdict}>{ok ? '차전압 ΔV = 0' : `차전압 ΔV = 전압의 ${Math.round(100 * phaseGap(30))}%`}</text>
      <text x={12} y={206} fontSize="13" fill={verdict}>{ok ? '병렬운전 가능' : '순환전류가 흘러 병렬 불가'}</text>

      {/* 결선 조합표 */}
      <circle cx={GX + 6} cy={20} r={6} fill="none" stroke="var(--ok)" strokeWidth={2} />
      <text x={GX + 17} y={24} fontSize="12">가능</text>
      <path d={cross(GX + 70, 20)} stroke="var(--bad)" strokeWidth={2} />
      <text x={GX + 81} y={24} fontSize="12">불가</text>
      {KINDS.map((k, i) => (
        <g key={k}>
          <text x={GX + CW * (i + 0.5)} y={GY - 8} fontSize="11" textAnchor="middle" fill={k === b ? 'var(--pw)' : 'var(--muted)'}>{k}</text>
          <text x={GX - 6} y={GY + CH * (i + 0.5) + 4} fontSize="11" textAnchor="end" fill={k === a ? 'var(--cc)' : 'var(--muted)'}>{k}</text>
        </g>
      ))}
      {KINDS.flatMap((row, i) => KINDS.map((col, j) => {
        const fine = SHIFT[row] === SHIFT[col];
        const [x, y] = [GX + CW * j, GY + CH * i];
        const [cx, cy] = [x + CW / 2, y + CH / 2];
        const picked = row === a && col === b;
        return (
          <g key={`${row}${col}`}>
            <rect x={x} y={y} width={CW} height={CH} fill={fine ? 'var(--ok)' : 'none'} fillOpacity={gridOn ? 0.4 : 0.14} stroke="var(--line)" strokeWidth={1} />
            {fine
              ? <circle cx={cx} cy={cy} r={6} fill="none" stroke="var(--ok)" strokeWidth={gridOn ? 3.2 : 2} />
              : <path d={cross(cx, cy)} stroke="var(--bad)" strokeWidth={2} />}
            {picked && <rect x={x + 1.5} y={y + 1.5} width={CW - 3} height={CH - 3} fill="none" stroke="var(--accent)" strokeWidth={3} />}
          </g>
        );
      }))}
      <text x={GX + 4 * CW} y={GY + 4 * CH + 18} fontSize="11" textAnchor="end" fill="var(--muted)">위상차가 같은 것끼리만 가능</text>
    </Figure>
  );
}
