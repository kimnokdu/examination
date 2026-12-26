import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { firstOrder, timeToReach } from './transient.math';

const s = makeScale({ x0: 34, x1: 344, y0: 22, y1: 210 }, [0, 5], [0, 1.08]);
const [T10, T90] = [timeToReach(0.1, 1), timeToReach(0.9, 1)];
const pct = (v: number) => (v * 100).toFixed(1);

/** τ 가 지날 때마다 남은 차이의 63.2 % 를 메운다. 10 % 에서 90 % 까지는 2.2τ 다 */
export default function TimeConstant() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  useTime(clock);
  const [rise, setRise] = useState(true);
  const x = clock.phase * 5;
  const f = (u: number) => (rise ? firstOrder(0, 1, 1, u) : firstOrder(1, 0, 1, u));
  const y = f(x);
  const shown = Number(pct(y));
  const level = rise ? 0.1 : 0.9;
  return (
    <FigFrame title="시정수를 자로 삼은 곡선" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 246" role="img" aria-label="시간을 시정수의 배수로 잡은 지수 곡선">
            <Axes s={s} xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[0, 0.25, 0.5, 0.75, 1]} fmtX={(v) => (v ? `${v}τ` : '0')} fmtY={(v) => `${v * 100}%`} xLabel="t" yLabel={rise ? '올라간 양' : '남은 양'} />
            <line x1={s.x(0)} y1={s.y(f(0))} x2={s.x(1)} y2={s.y(rise ? 1 : 0)} stroke="var(--ph-a)" strokeWidth={1.6} strokeDasharray="6 4" />
            {[T10, T90].map((u) => <line key={u} x1={s.x(u)} y1={s.y(level)} x2={s.x(u)} y2={s.y(f(u))} stroke="var(--ph-b)" strokeDasharray="3 3" />)}
            <line x1={s.x(T10)} y1={s.y(level)} x2={s.x(T90)} y2={s.y(level)} stroke="var(--ph-b)" strokeWidth={2} />
            <text x={s.x(1.4)} y={s.y(level) - 6} fontSize="12" textAnchor="middle" fill="var(--ph-b)">{rise ? '10→90 %: 2.2τ' : '90→10 %: 2.2τ'}</text>
            <path d={s.path(f, 0, 5, 300)} fill="none" stroke="var(--muted)" strokeWidth={1.4} />
            <path d={s.path(f, 0, Math.max(x, 0.001), 200)} fill="none" stroke="var(--text)" strokeWidth={2.8} />
            {[1, 2, 3, 4, 5].map((n) => {
              // 2τ 는 오른쪽의 세로 점선을 피해 왼쪽에, 4τ 는 5τ 의 값과 붙어 읽히지 않게 점의 위 가운데에 적는다
              const left = n === 2 || n === 5;
              const dy = n === 4 ? -8 : n === 2 ? (rise ? -6 : 16) : rise ? 16 : -6;
              return (
                <g key={n}>
                  <circle cx={s.x(n)} cy={s.y(f(n))} r={3.5} fill="var(--ph-a)" opacity={x >= n - 0.02 ? 1 : 0.45} />
                  <text x={s.x(n) + (n === 4 ? 0 : left ? -5 : 5)} y={s.y(f(n)) + dy} fontSize="12" textAnchor={n === 4 ? 'middle' : left ? 'end' : 'start'} fill="var(--ph-a)">{pct(f(n))}</text>
                </g>
              );
            })}
            <circle cx={s.x(x)} cy={s.y(y)} r={5} fill="var(--text)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * 5).toFixed(2)}τ`} label="시간" />
            <Seg label="양" options={[{ value: true, label: '오르는 양' }, { value: false, label: '줄어드는 양' }]} value={rise} onChange={(v) => { setRise(v); clock.seek(0); }} />
            <p className="fig-note">
              <strong>{rise ? `올라간 양 ${shown.toFixed(1)} %, 남은 차이 ${(100 - shown).toFixed(1)} %` : `남은 양 ${shown.toFixed(1)} %, 줄어든 양 ${(100 - shown).toFixed(1)} %`}</strong><br />
              굵은 점의 숫자는 τ의 1배에서 5배까지의 값(%)이다. 점선 곧은 선은 처음 빠르기가 그대로였을 때의 길이다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
