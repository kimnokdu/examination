import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Arrow } from '../../../visuals/common/Arrow';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { dropParts, exactRegulation, maxAngle, regulation, zeroAngle } from './regulation-pf.math';

const P = 2;
const phaseOf = (theta: number) => Math.min(0.9999, (theta + 90) / 180);
const thetaAt = (phase: number) => 180 * phase - 90;
const fix = (x: number) => (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace('-', '−');
const angleText = (t: number) => (Math.abs(t) < 0.5 ? '역률 1' : `${t > 0 ? '지상' : '진상'} ${Math.abs(t).toFixed(0)}°`);

/** V₂ₙ 의 끝(T) 둘레를 크게 본다. K: 1% 의 길이 */
const [TX, TY, K] = [200, 120, 17];
const ORIGIN = TX - 100 * K;
const s = makeScale({ x0: 34, x1: 322, y0: 16, y1: 104 }, [-90, 90], [-6, 7]);

function Graphs({ clock, q }: { clock: Clock; q: number }) {
  useTime(clock);
  const theta = thetaAt(clock.phase);
  const { along, across } = dropParts(P, q, theta);
  const rad = (theta * Math.PI) / 180;
  const mid = [TX + K * P * Math.cos(rad), TY + K * P * Math.sin(rad)] as const;
  const tip = [TX + K * along, TY - K * across] as const;
  const foot = tip[0]; // V₂ₙ 의 연장선에 내린 발: 나란한 성분의 끝
  const start = (x: number) => TY + ((tip[1] - TY) * (x - ORIGIN)) / (tip[0] - ORIGIN);
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 180" role="img" aria-label="2차 단자전압의 끝에 저항강하와 리액턴스강하를 이어 무부하 전압을 만드는 벡터도">
        <line x1={TX} y1={TY} x2={foot} y2={TY} stroke="var(--ok)" strokeWidth={10} opacity={0.45} />
        <Arrow x1={10} y1={TY} x2={TX} y2={TY} color="var(--text)" width={2.2} head={9} />
        <path d={`M84 ${TY + 7}L90 ${TY - 7}M92 ${TY + 7}L98 ${TY - 7}`} stroke="var(--muted)" strokeWidth={1.4} />
        <Arrow x1={10} y1={start(10)} x2={tip[0]} y2={tip[1]} color="var(--text)" width={1.6} dashed head={9} />
        <line x1={tip[0]} y1={tip[1]} x2={foot} y2={TY} stroke="var(--muted)" strokeDasharray="4 3" />
        <Arrow x1={40} y1={TY} x2={40 + 34 * Math.cos(rad)} y2={TY + 34 * Math.sin(rad)} color="var(--flow)" width={2} head={8} />
        <Arrow x1={TX} y1={TY} x2={mid[0]} y2={mid[1]} color="var(--ph-a)" head={8} />
        <Arrow x1={mid[0]} y1={mid[1]} x2={tip[0]} y2={tip[1]} color="var(--ph-c)" head={8} />
        <text x={10} y={174} fontSize="12" fill="var(--text)">{svgSub('점선 V_{20}: 부하를 뗀 전압')}</text>
        <text x={350} y={174} fontSize="12" textAnchor="end" fill="var(--ok)">{`초록 막대 ε = ${fix(Number((P * Math.cos(rad)).toFixed(2)) + Number((q * Math.sin(rad)).toFixed(2)))}%`}</text>
      </svg>
      <svg className="viz-svg" viewBox="0 0 360 136" role="img" aria-label="역률각에 따른 전압변동률 그래프">
        <Axes s={s} xTicks={[-90, -45, 0, 45, 90]} yTicks={[-4, 0, 4]} yLabel="ε [%] (근사식)" fmtX={(v) => (v === 0 ? '역률 1' : `${v < 0 ? '진상' : '지상'} ${Math.abs(v)}°`).replace(/^(진상|지상) 45°$/, '45°')} />
        <line x1={34} y1={s.y(0)} x2={322} y2={s.y(0)} stroke="var(--muted)" />
        <path d={s.path((t) => regulation(P, q, t))} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
        <circle cx={s.x(maxAngle(P, q))} cy={s.y(regulation(P, q, maxAngle(P, q)))} r={4} fill="var(--surface)" stroke="var(--accent)" strokeWidth={2} />
        <circle cx={s.x(zeroAngle(P, q))} cy={s.y(0)} r={4} fill="var(--surface)" stroke="var(--accent)" strokeWidth={2} />
        <line x1={s.x(theta)} y1={16} x2={s.x(theta)} y2={104} stroke="var(--text)" strokeDasharray="3 3" />
        <circle cx={s.x(theta)} cy={s.y(regulation(P, q, theta))} r={4.5} fill="var(--ok)" />
        <text x={34} y={134} fontSize="11" fill="var(--muted)">← 진상</text>
        <text x={322} y={134} fontSize="11" textAnchor="end" fill="var(--muted)">지상 →</text>
      </svg>
    </>
  );
}

function Readout({ clock, q }: { clock: Clock; q: number }) {
  useTime(clock);
  const theta = thetaAt(clock.phase);
  const rad = (theta * Math.PI) / 180;
  const a = Number((P * Math.cos(rad)).toFixed(2));
  const b = Number((q * Math.sin(rad)).toFixed(2));
  return <p className="fig-note">근사식: p cos θ + q sin θ = {fix(a)} {b < -0.004 ? '−' : '+'} {fix(Math.abs(b))} = <strong>{fix(a + b)}%</strong>. V<sub>20</sub>의 길이로 정확히 셈하면 {fix(exactRegulation(P, q, theta))}%다. p = 2%이고, 전류(파란 짧은 화살표)는 길이를 늘 같게 그렸다.</p>;
}

/** 부하의 역률을 지상에서 진상까지 돌리면 전압변동률이 어떻게 바뀌는가 */
export default function RegulationPf() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host, false);
  useState(() => { clock.seek(phaseOf((Math.acos(0.8) * 180) / Math.PI)); return null; });
  const [q, setQ] = useState(3);
  const go = (theta: number) => { clock.pause(); clock.seek(phaseOf(theta)); };
  return (
    <FigFrame title="역률과 전압변동률" host={host}>
      {() => (
        <>
          <Graphs clock={clock} q={q} />
          <div className="fig-body">
            <p className="legend-row"><span><i style={{ background: 'var(--ph-a)' }} />저항강하 p</span><span><i style={{ background: 'var(--ph-c)' }} />리액턴스강하 q</span><span><i style={{ background: 'var(--text)' }} /><span>V<sub>2n</sub>(가운데를 잘라 그림)</span></span></p>
            <TimeBar clock={clock} format={(ph) => angleText(thetaAt(ph))} label="부하의 역률각" />
            <Slider label="강하 q" min={1} max={6} step={0.5} value={q} onChange={setQ} format={(v) => `${v}%`} />
            <div className="chips" role="group" aria-label="볼 역률 고르기">
              <button type="button" onClick={() => go(maxAngle(P, q))}>ε가 최대</button>
              <button type="button" onClick={() => go(0)}>역률 1</button>
              <button type="button" onClick={() => go(zeroAngle(P, q))}>ε가 0</button>
            </div>
            <Readout clock={clock} q={q} />
          </div>
        </>
      )}
    </FigFrame>
  );
}
