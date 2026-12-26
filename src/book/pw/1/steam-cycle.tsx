import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { along, SF10, stateOn, legAt, legs, PIPE, RESULT, type Leg, type Mode } from './cycle.math';
import { SAT } from './steam.data';

const WATER = 'var(--pole-s)';
const STEAM = 'var(--ph-c)';
const HEAT = 'var(--ph-a)';
const PERIOD = 14;
const s = makeScale({ x0: 34, x1: 348, y0: 16, y1: 150 }, [0, 9.4], [-60, 560]);
type Pt = readonly [number, number];
const line = (pts: readonly Pt[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
const onChart = (pts: readonly Pt[]) => pts.map(([a, t]): Pt => [s.x(a), s.y(t)]);
const DOME = line(onChart([...SAT.map(([T, f]): Pt => [f, T]), ...[...SAT].reverse().map(([T, , g]): Pt => [g, T])]));

/** 관: 색과 가운데의 화살촉 */
function Pipe({ pts, color }: { pts: readonly Pt[]; color: string }) {
  let best = 0;
  const len = (i: number) => Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  for (let i = 1; i < pts.length - 1; i++) if (len(i) > len(best)) best = i;
  const [a, b] = [pts[best], pts[best + 1]];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const m: Pt = [(a[0] + b[0]) / 2 + 4 * Math.cos(ang), (a[1] + b[1]) / 2 + 4 * Math.sin(ang)];
  const wing = (d: number): Pt => [m[0] - 8 * Math.cos(ang + d), m[1] - 8 * Math.sin(ang + d)];
  return (
    <g>
      <path d={line(pts)} fill="none" stroke={color} strokeWidth={3} />
      <path d={`${line([wing(0.5), m, wing(-0.5)])} Z`} fill={color} />
    </g>
  );
}
const PUMP = (x: number) => (
  <g>
    <circle cx={x} cy={134} r={9} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />
    <path d={`M${x + 4} ${129} L${x - 6} 134 L${x + 4} 139 Z`} fill="var(--text)" />
  </g>
);

/** 장치 그림 */
function Plant({ mode, dot, side }: { mode: Mode; dot: { at: Pt; color: string }; side: { at: Pt; color: string } | null }) {
  const reheat = mode === 'reheat';
  const regen = mode === 'regen';
  return (
    <svg className="viz-svg" viewBox="0 0 360 163" role="img" aria-label="보일러, 터빈, 복수기, 급수펌프로 이어지는 증기의 길">
      <rect x={12} y={6} width={84} height={146} rx={5} fill="none" stroke="var(--text)" strokeWidth={1.5} />
      <Pipe pts={[[96, 134], [28, 134], [28, 80]]} color={WATER} />
      <Pipe pts={[[28, 80], [28, 28], [96, 28]]} color={STEAM} />
      {reheat ? (
        <>
          <Pipe pts={PIPE.toHigh} color={STEAM} />
          <Pipe pts={PIPE.cold} color={STEAM} />
          <Pipe pts={PIPE.reheater} color={STEAM} />
          <Pipe pts={PIPE.hot} color={STEAM} />
        </>
      ) : <Pipe pts={PIPE.main} color={STEAM} />}
      <Pipe pts={PIPE.exhaust} color={STEAM} />
      <Pipe pts={[...PIPE.toPump]} color={WATER} />
      {regen ? (
        <>
          <Pipe pts={PIPE.bleed} color={STEAM} />
          <Pipe pts={PIPE.feed} color={WATER} />
          <Pipe pts={PIPE.feed2} color={WATER} />
          <rect x={148} y={120} width={48} height={28} rx={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />
          {PUMP(122)}
          <text x={172} y={160} fontSize="12" textAnchor="middle">급수가열기</text>
          <text x={208} y={98} fontSize="12" fill={STEAM}>추기</text>
        </>
      ) : <Pipe pts={[[244, 134], [96, 134]]} color={WATER} />}
      {PUMP(262)}
      <text x={262} y={160} fontSize="12" textAnchor="middle">급수펌프</text>

      {reheat ? (
        <>
          <path d="M130 32 L166 24 V52 L130 44 Z" fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />
          <path d="M204 30 L244 14 V62 L204 46 Z" fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />
          <line x1={166} y1={38} x2={204} y2={38} stroke="var(--text)" strokeWidth={1.5} strokeDasharray="5 3" />
          <text x={148} y={66} fontSize="12" textAnchor="middle">고압</text>
          <text x={220} y={76} fontSize="12" textAnchor="middle">저압</text>
          <text x={75} y={88} fontSize="12" textAnchor="middle">재열기</text>
        </>
      ) : (
        <>
          <path d="M176 30 L244 14 V62 L176 46 Z" fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />
          <text x={212} y={14} fontSize="12" textAnchor="middle">터빈</text>
        </>
      )}
      <line x1={244} y1={38} x2={296} y2={38} stroke="var(--text)" strokeWidth={3} />
      <circle cx={312} cy={38} r={16} fill="none" stroke="var(--text)" strokeWidth={1.5} />
      <text x={312} y={70} fontSize="12" textAnchor="middle">발전기</text>

      <rect x={266} y={94} width={62} height={24} rx={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />
      <text x={258} y={111} fontSize="12" textAnchor="end">복수기</text>
      <path d="M328 106 H352 M346 101 L353 106 L346 111" fill="none" stroke={HEAT} strokeWidth={2.5} />
      <text x={356} y={90} fontSize="12" textAnchor="end" fill={HEAT}>버리는 열</text>
      <path d="M80 62 H42 M48 57 L41 62 L48 67" fill="none" stroke={HEAT} strokeWidth={2.5} />
      <text x={62} y={49} fontSize="12" textAnchor="middle" fill={HEAT}>받는 열</text>
      <text x={54} y={120} fontSize="12" textAnchor="middle">보일러</text>
      <text x={62} y={19} fontSize="12" textAnchor="middle">과열기</text>

      {side && <circle cx={side.at[0]} cy={side.at[1]} r={4.5} fill={side.color} stroke="var(--text)" strokeWidth={1.5} />}
      <circle cx={dot.at[0]} cy={dot.at[1]} r={6} fill={dot.color} stroke="var(--text)" strokeWidth={1.8} />
    </svg>
  );
}

/** T-s 선도의 점 번호와 자리(글자의 비킴) */
function marks(list: readonly Leg[], mode: Mode) {
  const starts = list.map((l) => l.ts[0]);
  if (mode === 'rankine') return [['1·2', starts[0], 5, 15], ['3', starts[2], 8, 2], ['4', starts[3], 8, -6]] as const;
  if (mode === 'reheat') return [['1·2', starts[0], 5, 15], ['3', starts[2], -4, -8], ['4', starts[3], 7, 13], ['5', starts[4], 8, 2], ['6', starts[5], 4, 15]] as const;
  return [['1·2', starts[0], 5, 15], ['6·7', starts[2], -18, -4], ['3', starts[4], 8, 2], ['5', starts[5], 10, 2], ['4', starts[6], 8, -6]] as const;
}

function Moving({ clock, mode }: { clock: Clock; mode: Mode }) {
  const t = useTime(clock);
  const list = useMemo(() => legs(mode), [mode]);
  const { index, u } = legAt(list, t / PERIOD);
  const leg = list[index];
  const [sx, sy] = [s.x(1) - s.x(0), s.y(1) - s.y(0)];
  // 선도의 점은 장치 그림의 점이 장치 안에 있을 때만 움직인다
  const { q, pipe } = stateOn(leg, u, sx, sy);
  const here = along(onChart(leg.ts), q);
  const boiled = leg.id === 'boil' && here[0] > s.x(SF10) + 0.1;
  const color = leg.fluid === 'steam' || boiled ? STEAM : WATER;
  const side = leg.side && { ...leg.side, q: stateOn(leg.side, u, sx, sy).q };
  const sideAt = side && (side.ts.length > 1 ? along(onChart(side.ts), side.q) : onChart(side.ts)[0]);
  const sideColor = side && side.q > 0.999 ? WATER : STEAM;
  return (
    <>
      <Plant mode={mode} dot={{ at: along(leg.plant, u), color }} side={side ? { at: along(side.plant, u), color: sideColor } : null} />
      <svg className="viz-svg" viewBox="0 0 360 184" role="img" aria-label="온도와 엔트로피의 선도 위에서 사이클을 도는 점">
        <path d={`M34 16 V150 H348`} fill="none" stroke="var(--muted)" strokeWidth={1.2} />
        {[100, 300, 500].map((v) => <text key={v} x={29} y={s.y(v) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{v}</text>)}
        {[0, 2, 4, 6, 8].map((v) => <text key={v} x={s.x(v)} y={164} fontSize="11" textAnchor="middle" fill="var(--muted)">{v}</text>)}
        <text x={6} y={11} fontSize="12" fill="var(--muted)">온도 T [℃]</text>
        <text x={348} y={180} fontSize="12" textAnchor="end" fill="var(--muted)">엔트로피 s [kJ/(kg·K)]</text>
        <path d={DOME} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 3" />
        {list.map((l) => (
          <g key={l.id} fill="none" strokeWidth={(l.id === leg.id ? 4.5 : 2) * (l.part ? 0.55 : 1)}>
            <path d={line(onChart(l.id === 'boil' ? l.ts.filter(([a]) => a <= SF10 + 1e-3) : l.ts))} stroke={l.fluid === 'steam' ? STEAM : WATER} />
            {l.id === 'boil' && <path d={line(onChart(l.ts.filter(([a]) => a >= SF10 - 1e-3)))} stroke={STEAM} />}
          </g>
        ))}
        {list.map((l) => l.id === 'heater' && l.side && <path key="side" d={line(onChart(l.side.ts))} fill="none" stroke={STEAM} strokeWidth={2} strokeDasharray="5 3" />)}
        {marks(list, mode).map(([name, [a, T], dx, dy]) => <text key={name} x={s.x(a) + dx} y={s.y(T) + dy} fontSize="12" fontWeight={700} textAnchor={dx < 0 ? 'end' : 'start'}>{name}</text>)}
        {sideAt && <circle cx={sideAt[0]} cy={sideAt[1]} r={4.5} fill={sideColor} stroke="var(--text)" strokeWidth={1.5} />}
        <circle cx={here[0]} cy={here[1]} r={6} fill={color} stroke="var(--text)" strokeWidth={1.8} />
      </svg>
      {/* 모든 구간의 글을 한자리에 겹쳐 두어, 도는 동안 높이가 가장 긴 글에 맞춰져 아래 단추가 움직이지 않는다 */}
      <div style={{ display: 'grid' }}>
        {list.map((l) => (
          <p key={l.id} className="fig-note" style={{ gridArea: '1 / 1', visibility: l.id === leg.id ? 'visible' : 'hidden' }}>
            <strong>{l.name}.</strong> {l.text}<em style={{ visibility: l.id === leg.id && pipe ? 'inherit' : 'hidden' }}> 지금은 장치 밖의 관이라 상태가 그대로다.</em>
          </p>
        ))}
      </div>
    </>
  );
}

/** 증기 1 kg이 장치를 한 바퀴 돌 때 T-s 선도의 점이 어떻게 움직이고, 재열과 재생이 그 모양을 어떻게 바꾸는가 */
export default function SteamCycle() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const [mode, setMode] = useState<Mode>('rankine');
  const r = RESULT[mode]();
  return (
    <FigFrame title="증기와 함께 사이클 한 바퀴" host={host}>
      {() => (
        <div className="fig-body">
          <Seg label="사이클" options={[{ value: 'rankine', label: '랭킨' }, { value: 'reheat', label: '재열' }, { value: 'regen', label: '재생' }]} value={mode} onChange={setMode} />
          <p className="legend-row">
            <span><i style={{ background: WATER }} />물</span><span><i style={{ background: STEAM }} />증기</span><span><i style={{ background: HEAT }} />열(화살표)</span>
            <span>열효율 <output>{(r.eta * 100).toFixed(1)} %</output></span>
          </p>
          <Moving clock={clock} mode={mode} />
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)} %`} label="한 바퀴에서의 자리" />
        </div>
      )}
    </FigFrame>
  );
}
