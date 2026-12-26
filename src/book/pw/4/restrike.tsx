import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { switching, trappedAfter } from './surge.math';

const [T0, T1] = [-0.5, 1.5];
const [X0, X1, Y0, Y1, TOP] = [34, 348, 26, 236, 5.6];
const x = (t: number) => X0 + ((t - T0) / (T1 - T0)) * (X1 - X0);
const y = (v: number) => (Y0 + Y1) / 2 - (v / TOP) * ((Y1 - Y0) / 2);
const path = (f: (t: number) => number, a: number, b: number, n = 320) =>
  Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return `${i ? 'L' : 'M'}${x(t).toFixed(1)} ${y(f(t)).toFixed(1)}`; }).join('');
const num = (v: number) => { const r = Math.round(v * 100) / 100; return (r === 0 ? 0 : r).toFixed(2).replace('-', '−'); };
const NAMES = ['재점호 없음', '재점호 한 번', '재점호 두 번'];

/** 전류가 0일 때 끊으면 선로에 최댓값이 남고, 다시 점호할 때마다 그 크기가 3배, 5배로 뛴다 */
export default function Restrike() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  useTime(clock);
  const [n, setN] = useState(1);
  const t = T0 + (T1 - T0) * clock.phase;
  const now = switching(t, n);
  return (
    <FigFrame title="무부하 선로의 충전전류를 끊을 때" host={host}>
      {() => (
        <>
          <div className="fig-body">
            <p className="legend-row">
              <span><i style={{ background: 'var(--text)' }} />선로 전압<output>{num(now.v)}</output></span>
              <span><i className="dash" style={{ background: 'var(--muted)' }} />전원 전압<output>{num(now.e)}</output></span>
              <span><i style={{ background: 'var(--flow)' }} />충전전류</span>
              <span>차단기 양단<output>{now.on ? '이어짐(0)' : num(now.across)}</output></span>
            </p>
            <svg className="viz-svg" viewBox="0 0 360 256" role="img" aria-label="전류가 0인 때에 끊으면 선로 전압이 최댓값에 머물고, 재점호할 때마다 반대쪽으로 크게 뛰는 그래프">
              {[-3, -1, 0, 1, 5].map((v) => (
                <g key={v}>
                  <line x1={X0} y1={y(v)} x2={X1} y2={y(v)} stroke="var(--line)" strokeWidth={v === 0 ? 1.4 : 0.8} />
                  <text x={X0 - 6} y={y(v) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{String(v).replace('-', '−')}</text>
                </g>
              ))}
              <line x1={x(0)} y1={Y0} x2={x(0)} y2={Y1} stroke="var(--line)" strokeWidth={1.4} strokeDasharray="2 3" />
              <path d={path((u) => switching(u, n).e, T0, T1)} fill="none" stroke="var(--muted)" strokeWidth={1.6} strokeDasharray="6 4" />
              <path d={path((u) => switching(Math.min(u, -1e-9), n).i, T0, 0, 80)} fill="none" stroke="var(--flow)" strokeWidth={2} />
              <path d={path((u) => switching(u, n).v, T0, T1)} fill="none" stroke="var(--text)" strokeWidth={2.8} strokeLinejoin="round" />
              <line x1={x(t)} y1={Y0} x2={x(t)} y2={Y1} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
              <circle cx={x(t)} cy={y(now.v)} r={4} fill="var(--text)" stroke="var(--surface)" strokeWidth={1.5} />
              <text x={X1} y={16} fontSize="13" textAnchor="end" fill="var(--text)">{`끝에 남는 전압 ${String(trappedAfter(n)).replace('-', '−')}배`}</text>
              <text x={x(0)} y={252} fontSize="11" textAnchor="middle" fill="var(--muted)">끊음</text>
              <text x={x(0.5)} y={252} fontSize="11" textAnchor="middle" fill="var(--muted)">반 주기</text>
              <text x={x(1)} y={252} fontSize="11" textAnchor="middle" fill="var(--muted)">한 주기</text>
            </svg>
            <TimeBar clock={clock} label="시간(주기)" format={(q) => num(T0 + (T1 - T0) * q)} />
            <Seg label="재점호 횟수" options={NAMES.map((label, value) => ({ value, label }))} value={n} onChange={setN} />
            <p className="fig-note">세로는 전원의 최댓값을 1로 본 값이다. 손실이 없다고 본 이상적인 값이며, 급히 뛰는 부분은 실제보다 넓게 그렸다. 전류의 높이는 전압과 견주지 않고, 뛰는 동안의 고주파 전류는 그리지 않았다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
