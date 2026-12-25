import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { cyclo } from './convert.math';

const TAU = Math.PI * 2;
/** 그림에 담는 전원 주기의 수 */
const SPAN = 6;
type N = '2' | '3' | '6';

function Run({ clock, n }: { clock: Clock; n: number }) {
  useTime(clock);
  const end = SPAN * TAU;
  const wt = clock.phase * end;
  const s = makeScale({ x0: 34, x1: 346, y0: 22, y1: 132 }, [0, end], [-1.15, 1.15]);
  const now = cyclo(n, wt);
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 150" role="img" aria-label="전원 전압과 사이클로컨버터의 출력 전압 파형">
        {Array.from({ length: Math.ceil((2 * SPAN) / n) }, (_, i) => {
          const [a, b] = [i * n * Math.PI, Math.min(end, (i + 1) * n * Math.PI)];
          return (
            <g key={i}>
              {i % 2 === 0 && <rect x={s.x(a)} y={22} width={s.x(b) - s.x(a)} height={110} fill="var(--muted)" opacity={0.12} />}
              <text x={(s.x(a) + s.x(b)) / 2} y={14} fontSize="12" textAnchor="middle" fill="var(--text)">{i % 2 ? 'N' : 'P'}</text>
            </g>
          );
        })}
        <line x1={34} y1={s.y(0)} x2={346} y2={s.y(0)} stroke="var(--line)" strokeWidth={1.4} />
        <path d={s.path((w) => Math.sin(w), 0, end, 720)} fill="none" stroke="var(--muted)" strokeWidth={1.1} strokeDasharray="3 3" />
        <path d={s.path((w) => cyclo(n, w).v, 0, end - 1e-6, 1440)} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
        <line x1={s.x(wt)} y1={22} x2={s.x(wt)} y2={132} stroke="var(--text)" strokeDasharray="3 3" />
        <circle cx={s.x(wt)} cy={s.y(now.v)} r={4.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />
        <text x={34} y={146} fontSize="11" fill="var(--muted)">0</text>
        <text x={346} y={146} fontSize="11" textAnchor="end" fill="var(--muted)">전원 6주기(0.1초)</text>
      </svg>
      <div>
        <p className="legend-row">
          <span><i style={{ background: 'var(--accent)' }} />출력 전압</span>
          <span><i className="dash" style={{ background: 'var(--muted)' }} />전원 60 Hz</span>
          <span>{`${now.group}조가 동작`}</span>
        </p>
        <p className="fig-note" aria-live="polite">{`전원 반 주기 ${n}개마다 조를 바꾼다. 출력은 ${60 / n} Hz다.`}</p>
      </div>
    </>
  );
}

/** 양의 조와 음의 조를 몇 반 주기마다 바꾸느냐에 따라 출력 주파수가 정해진다는 것을 알게 된다 */
export default function CycloWave() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  const [n, setN] = useState<N>('3');
  return (
    <FigFrame title="사이클로컨버터의 출력" host={host}>
      {() => (
        <div className="fig-body">
          <Run clock={clock} n={Number(n)} />
          <TimeBar clock={clock} format={(q) => `${(q * 100).toFixed(0)} ms`} label="시간" />
          <Seg label="조를 바꾸는 간격" options={(['2', '3', '6'] as const).map((v) => ({ value: v, label: `${v}개` }))} value={n} onChange={setN} />
          <p className="fig-note">점호각 0°, 저항 부하로 단순하게 그렸다. P는 +전류, N은 −전류를 맡는 정류회로다.</p>
        </div>
      )}
    </FigFrame>
  );
}
