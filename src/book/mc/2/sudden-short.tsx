import { useId, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Slider } from '../../../visuals/common/Slider';
import { makeScale } from '../../../visuals/common/plot';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { actingReactance, envelope, firstCurrent, SHORT_AT, shortWave, steadyCurrent, type Fault } from './sync-short.math';

const CYCLES = 12;
const S = makeScale({ x0: 30, x1: 348, y0: 40, y1: 186 }, [0, CYCLES], [-7, 7]);
/** 리액턴스 막대의 눈금: 1.6 pu 가 250 */
const BAR = (x: number) => 30 + x * 180;

function Scope({ clock, f }: { clock: Clock; f: Fault }) {
  useTime(clock);
  const id = useId();
  const t = clock.phase * CYCLES;
  const n = t - SHORT_AT;
  const shorted = n >= 0;
  const x = shorted ? actingReactance(n, f) : 0;
  const end = steadyCurrent(f);
  const env = (s: 1 | -1) => S.path((u) => s * envelope(u - SHORT_AT, f), SHORT_AT, CYCLES);
  return (
    <svg className="viz-svg" viewBox="0 0 360 272" role="img" aria-label="무부하 발전기를 갑자기 3상 단락했을 때 전류가 크게 솟았다가 줄어드는 파형과, 그때 전류를 막는 리액턴스의 크기">
      <clipPath id={id}><rect x={30} y={40} width={318} height={146} /></clipPath>
      {[-5, 0, 5].map((v) => (
        <g key={v}>
          <line x1={30} y1={S.y(v)} x2={348} y2={S.y(v)} stroke="var(--line)" strokeWidth={v ? 0.8 : 1.4} />
          <text x={25} y={S.y(v) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{v < 0 ? '−5' : v}</text>
        </g>
      ))}
      <text x={14} y={13} fontSize="12" fill="var(--muted)">단락전류 [정격의 몇 배]</text>
      <line x1={S.x(SHORT_AT)} y1={40} x2={S.x(SHORT_AT)} y2={186} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="3 3" />
      
      <g clipPath={`url(#${id})`} fill="none">
        <path d={env(1)} stroke="var(--accent)" strokeWidth={1.4} strokeDasharray="5 4" />
        <path d={env(-1)} stroke="var(--accent)" strokeWidth={1.4} strokeDasharray="5 4" />
        <path d={S.path((u) => shortWave(u, f), 0, CYCLES, 600)} stroke="var(--flow)" strokeWidth={2} />
      </g>
      <line x1={S.x(t)} y1={40} x2={S.x(t)} y2={186} stroke="var(--text)" strokeWidth={1} />
      <circle cx={S.x(t)} cy={S.y(shortWave(t, f))} r={4} fill="var(--flow)" />
      <text x={14} y={31} fontSize="12" fill="var(--accent)">{`세로 점선에서 단락: 처음 ${firstCurrent(f).toFixed(1)}배 → 나중 ${end.toFixed(1)}배`}</text>
      <text x={14} y={206} fontSize="13" fill="var(--text)">{shorted ? `지금 전류의 크기: 정격의 ${envelope(n, f).toFixed(1)}배` : '지금: 단락 전(무부하라 전류 0)'}</text>
      <text x={14} y={224} fontSize="12" fill="var(--muted)">{shorted ? `전류를 막는 리액턴스 ${x.toFixed(2)} pu` : '전류를 막는 리액턴스: 단락하면 나타난다'}</text>
      <rect x={BAR(0)} y={232} width={BAR(f.xl + f.xa) - BAR(0)} height={14} fill="none" stroke="var(--line)" />
      {shorted && <>
        <rect x={BAR(0)} y={232} width={BAR(f.xl) - BAR(0)} height={14} fill="var(--muted)" />
        <rect x={BAR(f.xl)} y={232} width={Math.max(0, BAR(x) - BAR(f.xl))} height={14} fill="var(--ph-c)" />
      </>}
      <text x={BAR(0)} y={262} fontSize="12" fill="var(--muted)">{svgSub(`누설 X_l ${f.xl.toFixed(2)}`)}</text>
      <text x={130} y={262} fontSize="12" fill="var(--ph-c)">{svgSub(`반작용 X_a ${f.xa.toFixed(1)}까지 자란다`)}</text>
    </svg>
  );
}

/** 단락한 순간에는 누설리액턴스만, 시간이 지나면 동기리액턴스가 전류를 막아 전류가 줄어든다 */
export default function SuddenShort() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  const [f, setF] = useState<Fault>({ xl: 0.2, xa: 0.8 });
  return (
    <FigFrame title="갑자기 단락하면" host={host}>
      {() => (
        <>
          <Scope clock={clock} f={f} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * CYCLES).toFixed(1)}주기`} label="시간" />
            <Slider label="누설 X_l" min={0.15} max={0.3} step={0.05} value={f.xl} onChange={(xl) => setF({ ...f, xl })} format={(v) => `${v.toFixed(2)} pu`} />
            <Slider label="반작용 X_a" min={0.6} max={1.2} step={0.2} value={f.xa} onChange={(xa) => setF({ ...f, xa })} format={(v) => `${v.toFixed(1)} pu`} />
            <p className="fig-note">세로 눈금은 정격전류의 최댓값이 1이라, 점선의 높이가 곧 전류 크기의 배수다. 한쪽으로 치우치는 직류분은 뺐고, 실제보다 훨씬 빨리 줄게 그렸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
