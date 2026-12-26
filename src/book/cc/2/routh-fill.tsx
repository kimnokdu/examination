import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { rightRoots, routh, signChanges } from './routh.math';

type Key = 'ok' | 'bad' | 'eps' | 'zero';
const CASES: Record<Key, { c: number[]; tex: string; label: string }> = {
  ok: { c: [1, 2, 7, 4, 3], tex: 's⁴+2s³+7s²+4s+3=0', label: '안정' },
  bad: { c: [1, 2, 3, 8, 2], tex: 's⁴+2s³+3s²+8s+2=0', label: '불안정' },
  eps: { c: [1, 2, 3, 6, 4], tex: 's⁴+2s³+3s²+6s+4=0', label: '첫 칸이 0' },
  zero: { c: [1, 3, 4, 12], tex: 's³+3s²+4s+12=0', label: '한 행이 0' },
};
const SUP = ['⁰', '¹', '²', '³', '⁴'];
const num = (v: number) => minus(Number(v.toFixed(2)));
const [LX, COL0, CW, TOP, RH] = [26, 56, 88, 8, 34];
const cx = (j: number) => COL0 + j * CW + CW / 2;
const cy = (i: number) => TOP + i * RH + RH / 2;

interface Step { row: number; col: number; text: string; from: number | null; note: string }

/** 표에 적는 글자. ε 이 든 칸은 식으로 적는다 */
function shownValue(key: Key, i: number, j: number, v: number) {
  if (key === 'eps' && i === 2 && j === 0) return 'ε';
  if (key === 'eps' && i === 3 && j === 0) return '6−8/ε';
  return num(v);
}

function stepsOf(key: Key): { steps: Step[]; rows: number[][]; n: number } {
  const { c } = CASES[key];
  const n = c.length - 1;
  const t = routh(c);
  const steps: Step[] = [];
  for (let i = 2; i <= n; i++) {
    const count = Math.floor((n - i) / 2) + 1;
    for (let j = 0; j < count; j++) {
      const [a, b] = [t.rows[i - 2], t.rows[i - 1]];
      const [a0, b0, an, bn] = [a[0], b[0], a[j + 1] ?? 0, b[j + 1] ?? 0];
      let note = `(${num(b0)}×${num(an)} − ${num(a0)}×${num(bn)}) ÷ ${num(b0)} = ${num(t.rows[i][j])}`;
      let text = shownValue(key, i, j, t.rows[i][j]);
      if (key === 'eps' && i === 2 && j === 0) note = '(2×3 − 1×6) ÷ 2 = 0. 첫 칸의 0을 아주 작은 양수 ε으로 바꾼다';
      if (key === 'eps' && i === 3) note = '(ε×6 − 2×4) ÷ ε = 6 − 8/ε. ε이 아주 작으므로 음수다';
      if (key === 'eps' && i === 4) note = 's¹ 행의 다음 칸은 0이므로 위의 4가 그대로 내려온다';
      if (key === 'zero' && i === 2) {
        steps.push({ row: i, col: j, text: '0', from: j, note: '(3×4 − 1×12) ÷ 3 = 0. 한 행이 모두 0이 되었다' });
        note = '바로 위 행으로 보조방정식 3s²+12=0을 만들고, 미분한 6s의 6을 적는다';
        text = '6';
        steps.push({ row: i, col: j, text, from: null, note });
        continue;
      }
      steps.push({ row: i, col: j, text, from: j, note });
    }
  }
  return { steps, rows: t.rows, n };
}

/** 루스표의 새 칸은 위의 두 행에서 첫 칸과 오른쪽 위 칸을 엇갈려 곱해 얻는다는 것과, 첫 열의 부호가 바뀐 횟수를 읽는 법을 알게 된다 */
export default function RouthFill() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(14, host);
  useTime(clock);
  const [key, setKey] = useState<Key>('ok');
  const { steps, rows, n } = stepsOf(key);
  const k = Math.min(steps.length + 1, Math.floor(clock.phase * (steps.length + 2)));
  // k = 0: 위의 두 행만. 1…: 한 칸씩. 끝: 첫 열의 판정
  const done = k > steps.length;
  const now = k >= 1 && !done ? steps[k - 1] : null;
  const cell = new Map<string, string>();
  for (const i of [0, 1]) for (let j = 0; j <= Math.floor((n - i) / 2); j++) cell.set(`${i},${j}`, num(rows[i][j]));
  for (const s of steps.slice(0, k)) cell.set(`${s.row},${s.col}`, s.text);
  const changes = signChanges(rows.map((r) => r[0]));
  const imaginary = key === 'zero';
  const verdict = changes > 0 ? `첫 열의 부호가 ${changes}번 바뀌었다. 오른쪽 반평면의 근이 ${rightRoots(CASES[key].c)}개라 불안정하다`
    : imaginary ? '부호는 바뀌지 않지만 보조방정식의 근 ±j2가 허수축에 있다. 임계안정이다' : '첫 열이 모두 양수다. 근이 모두 왼쪽이라 안정하다';
  return (
    <FigFrame title="루스표 한 칸씩 채우기" host={host}>
      {() => (
        <div className="fig-body">
          <p className="fig-note" style={{ textAlign: 'center', minHeight: 0 }}>{CASES[key].tex}</p>
          <svg className="viz-svg" viewBox="0 0 360 182" role="img" aria-label={`${CASES[key].tex} 의 루스표`}>
            {done && <rect x={COL0 + 6} y={TOP} width={CW - 12} height={(n + 1) * RH} rx={8} fill="none" stroke={changes > 0 ? 'var(--bad)' : 'var(--ok)'} strokeWidth={2} />}
            {now && now.from !== null && (
              <g>
                <line x1={cx(0) + 14} y1={cy(now.row - 1) - 8} x2={cx(now.col + 1) - 18} y2={cy(now.row - 2) + 8} stroke="var(--ph-a)" strokeWidth={2.2} />
                <line x1={cx(0) + 14} y1={cy(now.row - 2) + 8} x2={cx(now.col + 1) - 18} y2={cy(now.row - 1) - 8} stroke="var(--ph-b)" strokeWidth={2.2} strokeDasharray="6 4" />
              </g>
            )}
            {now && <rect x={cx(now.col) - 34} y={cy(now.row) - 14} width={68} height={28} rx={6} fill="var(--ph-c)" opacity={0.22} />}
            {Array.from({ length: n + 1 }, (_, i) => (
              <g key={i}>
                <text x={LX} y={cy(i) + 5} fontSize="14" textAnchor="middle" fill="var(--muted)">{`s${SUP[n - i]}`}</text>
                <line x1={44} y1={TOP + (i + 1) * RH} x2={350} y2={TOP + (i + 1) * RH} stroke="var(--line)" strokeWidth={0.8} />
              </g>
            ))}
            <line x1={44} y1={TOP} x2={44} y2={TOP + (n + 1) * RH} stroke="var(--muted)" />
            {now && now.from !== null && [now.row - 2, now.row - 1].filter((i) => !cell.has(`${i},${now.col + 1}`)).map((i) => (
              <text key={`z${i}`} x={cx(now.col + 1)} y={cy(i) + 5} fontSize="15" textAnchor="middle" fill="var(--muted)" opacity={0.6}>0</text>
            ))}
            {[...cell].map(([at, text]) => {
              const [i, j] = at.split(',').map(Number);
              return <text key={at} x={cx(j)} y={cy(i) + 5} fontSize="15" textAnchor="middle" fill="var(--text)">{svgSub(text)}</text>;
            })}
          </svg>
          <p className="fig-note" style={{ minHeight: '3.4em' }} aria-live="off">{done ? verdict : now ? now.note : '위의 두 행은 계수를 하나씩 건너 적는다.'}</p>
          <TimeBar clock={clock} format={(q) => `${Math.min(steps.length, Math.floor(q * (steps.length + 2)))}/${steps.length}칸`} label="채우는 차례" />
          <Seg label="보기" options={(Object.keys(CASES) as Key[]).map((v) => ({ value: v, label: CASES[v].label }))} value={key} onChange={(v) => { setKey(v); clock.seek(0); }} />
        </div>
      )}
    </FigFrame>
  );
}
