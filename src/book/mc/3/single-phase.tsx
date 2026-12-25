import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Flow } from '../../../motion/Flow';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Round, Sym, Wire, Nodes } from '../../../visuals/common/symbols';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { CIRCUITS, currentPath, sourceVoltage, type Pt } from './rectifier-circuit.math';
import { conducting, diodeOneVoltage, figures, isThreePhase, output, phaseVoltages, sourcePeak, type DiodeRectifier } from './rectifier-waves.math';

const TAU = Math.PI * 2;
const PHASE_COLOR = ['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'];
const NODES: Record<DiodeRectifier, Pt[]> = {
  half: [],
  center: [[60, 100], [260, 100]],
  bridge: [[140, 30], [210, 30], [210, 175], [140, 175], [140, 75], [210, 125]],
  'three-half': [[30, 80], [30, 125], [230, 80], [230, 35]],
  'three-full': [[20, 105], [150, 75], [200, 105], [250, 135], [200, 25], [250, 25], [200, 185], [250, 185]],
};
/** 선이 서로 잇지 않고 엇갈리는 곳(가로선이 넘어간다) */
const HOPS: Partial<Record<DiodeRectifier, Pt[]>> = { bridge: [[140, 125]], 'three-full': [[150, 105], [150, 135], [200, 135]] };
/** 다이오드 이름을 놓는 쪽 */
const DIODE_NAME: Record<DiodeRectifier, (from: Pt, to: Pt) => [number, number, 'start' | 'middle' | 'end']> = {
  half: (a, b) => [(a[0] + b[0]) / 2, a[1] - 16, 'middle'],
  center: (a, b) => [(a[0] + b[0]) / 2, a[1] === 30 ? 14 : 194, 'middle'],
  bridge: (a, b) => [a[0] - 13, (a[1] + b[1]) / 2 + 4, 'end'],
  'three-half': (a, b) => [(a[0] + b[0]) / 2, a[1] - 15, 'middle'],
  'three-full': (a, b) => [a[0] - 11, (a[1] + b[1]) / 2 + 4, 'end'],
};
/** 전류의 점이 지나는 길. 전원의 동그라미 속은 건너뛴다(곧은 선분마다 살핀다) */
function flowPath(pts: readonly Pt[], holes: readonly { c: Pt; r: number }[]): string {
  let out = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [p, q] = [pts[i - 1], pts[i]];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const [ux, uy] = [(q[0] - p[0]) / len, (q[1] - p[1]) / len];
    const cuts = holes
      .map(({ c, r }) => ({ t: (c[0] - p[0]) * ux + (c[1] - p[1]) * uy, off: Math.abs((c[0] - p[0]) * uy - (c[1] - p[1]) * ux), r }))
      .filter((h) => h.off < 0.5 && h.t - h.r >= 0 && h.t + h.r <= len)
      .sort((a, b) => a.t - b.t);
    for (const { t, r } of cuts) out += `L${p[0] + ux * (t - r)} ${p[1] + uy * (t - r)}M${p[0] + ux * (t + r)} ${p[1] + uy * (t + r)}`;
    out += `L${q[0]} ${q[1]}`;
  }
  return out;
}

/** a-b 의 가운데에 반지름 r 인 원을 둘 때 a 쪽 도선이 끝나는 점 */
function along(a: Pt, b: Pt, r: number): Pt {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const t = 0.5 - r / len;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function Sign({ x, y, plus }: { x: number; y: number; plus: boolean }) {
  return <text x={x} y={y + 5} fontSize="15" fontWeight="700" textAnchor="middle" fill={plus ? 'var(--pole-n)' : 'var(--pole-s)'}>{plus ? '+' : '−'}</text>;
}

function CircuitView({ kind, wt, at }: { kind: DiodeRectifier; wt: number; at: number }) {
  const c = CIRCUITS[kind];
  const on = conducting(kind, wt);
  const path = currentPath(kind, wt);
  const { top, bottom } = c.load;
  const flat = top[1] === bottom[1];
  const three = isThreePhase(kind);
  return (
    <svg className="viz-svg" viewBox={`0 0 360 ${c.height}`} role="img" aria-label={`${NAME[kind]} 정류회로와 지금 전류가 흐르는 길`}>
      {c.wires.map((w, i) => <Wire key={i} pts={w} />)}
      {(HOPS[kind] ?? []).map(([x, y]) => (
        <g key={`${x},${y}`} fill="none">
          <path d={`M${x - 6} ${y}H${x + 6}`} stroke="var(--surface)" strokeWidth={4} />
          <path d={`M${x} ${y - 7}V${y + 7}`} stroke="currentColor" strokeWidth={1.5} />
          <path d={`M${x - 6} ${y}A6 6 0 0 1 ${x + 6} ${y}`} stroke="currentColor" strokeWidth={1.5} />
        </g>
      ))}
      <Nodes at={NODES[kind]} />
      {c.diodes.map(({ id, from, to }) => {
        const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
        const rot = to[0] > from[0] ? 0 : 270;
        const [x, y, anchor] = DIODE_NAME[kind](from, to);
        const lit = on.includes(id);
        return (
          <g key={id}>
            <Sym kind="D" x={from[0]} y={from[1]} rot={rot} len={len} color={lit ? 'var(--flow)' : 'currentColor'} width={lit ? 3 : 1.6} />
            <text x={x} y={y} fontSize="12" textAnchor={anchor} fill={lit ? 'var(--flow)' : 'var(--muted)'} fontWeight={lit ? 700 : 400}>{svgSub(`D_${id.slice(1)}`)}</text>
          </g>
        );
      })}
      {c.sources.map(({ id, a, b }, i) => {
        const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const upright = a[0] === b[0];
        const v = sourceVoltage(kind, id, wt);
        const color = three ? PHASE_COLOR[i] : 'currentColor';
        return (
          <g key={id}>
            <Wire pts={[a, along(a, b, three ? 11 : 13)]} />
            <Wire pts={[along(b, a, three ? 11 : 13), b]} />
            <Round x={mx} y={my} r={three ? 11 : 13} mark="~" color={color} />
            {three && <text x={mx - 13} y={my - 7} fontSize="12" textAnchor="end" fill={color}>{id}</text>}
            {!three && <text x={mx - 19} y={my + 4} fontSize="12" textAnchor="end" fill="var(--text)">E</text>}
            {!three && upright && Math.abs(v) > 0.05 && <><Sign x={mx + 18} y={my - 11} plus={v > 0} /><Sign x={mx + 18} y={my + 11} plus={v < 0} /></>}
          </g>
        );
      })}
      <Sym kind="R" x={top[0]} y={top[1]} rot={flat ? 180 : 90} len={flat ? top[0] - bottom[0] : bottom[1] - top[1]} />
      {flat ? (
        <>
          <text x={(top[0] + bottom[0]) / 2} y={top[1] + 22} fontSize="12" textAnchor="middle" fill="var(--text)">부하 R</text>
          <Sign x={top[0] + 2} y={top[1] + 16} plus />
          <Sign x={bottom[0] - 2} y={bottom[1] + 16} plus={false} />
          {path.length > 0 && <><Arrow x1={188} y1={84} x2={146} y2={84} color="var(--flow)" width={2.6} /><text x={138} y={88} fontSize="12" textAnchor="end" fill="var(--flow)">{svgSub('i_d')}</text></>}
        </>
      ) : (
        <>
          <text x={top[0] + 12} y={(top[1] + bottom[1]) / 2 + 4} fontSize="12" fill="var(--text)">R</text>
          <Sign x={top[0] + 17} y={top[1] + 6} plus />
          <Sign x={top[0] + 17} y={bottom[1] - 6} plus={false} />
          {path.length > 0 && <><Arrow x1={top[0] + 34} y1={(top[1] + bottom[1]) / 2 - 20} x2={top[0] + 34} y2={(top[1] + bottom[1]) / 2 + 20} color="var(--flow)" width={2.6} /><text x={top[0] + 40} y={(top[1] + bottom[1]) / 2 + 4} fontSize="12" fill="var(--flow)">{svgSub('i_d')}</text></>}
        </>
      )}
      {path.length > 0 && <Flow d={flowPath(path, c.sources.map(({ a, b }) => ({ c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r: three ? 14 : 16 })))} at={at} />}
    </svg>
  );
}

const NAME: Record<DiodeRectifier, string> = { half: '단상 반파', center: '중간탭 전파', bridge: '브리지 전파', 'three-half': '3상 반파', 'three-full': '3상 전파' };

function WaveView({ kind, wt, show }: { kind: DiodeRectifier; wt: number; show: 'out' | 'diode' }) {
  const f = figures(kind);
  const range: [number, number] = show === 'out' ? [-1.6, 1.75] : [-3.1, 1.75];
  const s = makeScale({ x0: 34, x1: 346, y0: 6, y1: 108 }, [0, TAU], range);
  const main = (w: number) => (show === 'out' ? output(kind, w) : diodeOneVoltage(kind, w));
  const refs = isThreePhase(kind)
    ? [0, 1, 2].map((i) => ({ color: PHASE_COLOR[i], f: (w: number) => phaseVoltages(kind, w)[i] }))
    : (kind === 'center' ? [1, -1] : [1]).map((sign) => ({ color: 'var(--muted)', f: (w: number) => sign * sourcePeak(kind) * Math.sin(w) }));
  const color = show === 'out' ? 'var(--flow)' : 'var(--accent)';
  const mark = show === 'out' ? f.average : -f.peakInverse;
  return (
    <svg className="viz-svg" viewBox="0 0 360 126" role="img" aria-label={show === 'out' ? '전원 전압과 부하 전압의 파형' : '다이오드 D1에 걸리는 전압의 파형'}>
      <line x1={34} y1={s.y(0)} x2={346} y2={s.y(0)} stroke="var(--line)" strokeWidth={1.4} />
      <text x={29} y={s.y(0) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">0</text>
      {refs.map((r, i) => <path key={i} d={s.path(r.f)} fill="none" stroke={r.color} strokeWidth={1.2} strokeDasharray="4 3" opacity={0.75} />)}
      <line x1={34} y1={s.y(mark)} x2={346} y2={s.y(mark)} stroke="var(--text)" strokeWidth={1.1} strokeDasharray="7 3" />
      <path d={s.path(main, 0, TAU, 720)} fill="none" stroke={color} strokeWidth={2.6} />
      <line x1={s.x(wt)} y1={6} x2={s.x(wt)} y2={108} stroke="var(--text)" strokeDasharray="3 3" />
      <circle cx={s.x(wt)} cy={s.y(main(wt))} r={4.5} fill={color} stroke="var(--surface)" strokeWidth={1.5} />
      <text x={29} y={s.y(mark) + 4} fontSize="12" textAnchor="end" fill="var(--text)">{show === 'out' ? svgSub('E_d') : '−PIV'}</text>
      {[0, 180, 360].map((v) => <text key={v} x={s.x((v * Math.PI) / 180)} y={122} fontSize="11" textAnchor={v === 0 ? 'start' : v === 360 ? 'end' : 'middle'} fill="var(--muted)">{`${v}°`}</text>)}
    </svg>
  );
}

function Run({ clock, kind, show, big }: { clock: Clock; kind: DiodeRectifier; show: 'out' | 'diode'; big: boolean }) {
  useTime(clock);
  const wt = clock.phase * TAU;
  const on = conducting(kind, wt);
  const f = figures(kind);
  return (
    <>
      {/* 크게 볼 때 폭이 넓으면 회로와 파형을 옆으로 놓는다 */}
      <div style={big ? { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } : undefined}>
        <div style={big ? { flex: '1 1 320px', minWidth: 0 } : undefined}><CircuitView kind={kind} wt={wt} at={clock.t * 60} /></div>
        <div style={big ? { flex: '1 1 320px', minWidth: 0 } : undefined}><WaveView kind={kind} wt={wt} show={show} /></div>
      </div>
      <div>
      <p className="legend-row">
        <span><i style={{ background: show === 'out' ? 'var(--flow)' : 'var(--accent)' }} /><bdi>{htmlSub(show === 'out' ? '부하 전압 e_d' : 'D_1 에 걸리는 전압')}</bdi></span>
        <span><i className="dash" style={{ background: 'var(--muted)' }} />전원 전압</span>
        <span><bdi>{on.length ? htmlSub(`흐르는 다이오드 ${on.map((x) => `D_${x.slice(1)}`).join(', ')}`) : '흐르는 다이오드 없음'}</bdi></span>
      </p>
      <p className="fig-note" aria-live="polite">
        {htmlSub(show === 'out'
          ? `E_d = ${f.average.toFixed(2)}E, 맥동률 ${kind === 'three-half' ? '약 17%(셈하면 18%)' : `약 ${Math.round(f.ripple * 100)}%`}, 전원 한 주기에 ${f.pulses}번 오르내린다.`
          : `첨두역전압 PIV = ${f.peakInverse.toFixed(2)}E = ${(f.peakInverse / f.average).toFixed(2)}E_d. 전압이 − 인 동안 D_1 은 막고 있다.`)}
      </p>
      </div>
    </>
  );
}

export function RectifierFigure({ title, kinds, note }: { title: string; kinds: readonly DiodeRectifier[]; note: string }) {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [kind, setKind] = useState(kinds[0]);
  const [show, setShow] = useState<'out' | 'diode'>('out');
  return (
    <FigFrame title={title} host={host}>
      {(big) => (
        <>
          <div className="fig-body">
            <Run clock={clock} kind={kind} show={show} big={big} />
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
            <Seg label="회로" options={kinds.map((k) => ({ value: k, label: NAME[k] }))} value={kind} onChange={setKind} />
            <Seg label="아래 파형" options={[{ value: 'out', label: '부하 전압' }, { value: 'diode', label: '다이오드 전압' }]} value={show} onChange={setShow} />
            <p className="fig-note">{note}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}

const KINDS = ['half', 'center', 'bridge'] as const;

/** 전원의 +, − 가 바뀔 때 전류가 어느 다이오드를 지나는지, 그래도 부하에는 같은 쪽으로 흐르는지 알게 된다 */
export default function SinglePhase() {
  return <RectifierFigure title="단상 정류: 전류의 길" kinds={KINDS} note="E는 전원(변압기 2차)의 실효값이고, 중간탭형은 한쪽 절반의 실효값이다. 다이오드는 이상적인 것으로 보았다." />;
}
