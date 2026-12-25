import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Flow } from '../../../motion/Flow';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Nodes, Round, Sym, Wire, type Pt } from '../../../visuals/common/symbols';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { CIRCUITS, currentPath } from './rectifier-circuit.math';
import { average, conductingThyristors, output, type Load } from './phase-control.math';

const TAU = Math.PI * 2;
const BRIDGE = CIRCUITS.bridge;
/** 3-2절 브리지의 다이오드 자리에 놓는 사이리스터의 이름 */
const NAMES: Record<string, string> = { D1: 'Th_1', D2: 'Th_2', D3: 'Th_3', D4: 'Th_4' };
const NODES: Pt[] = [[140, 30], [210, 30], [210, 175], [140, 175], [140, 75], [210, 125]];

/** 지금 전류의 길. 전원의 동그라미 속은 건너뛴다 */
function pathOf(on: string[]): string {
  if (!on.length) return '';
  const pts = currentPath('bridge', on[0] === 'Th1' ? Math.PI / 2 : (3 * Math.PI) / 2);
  return pts.map((p, i) => {
    const q = pts[i - 1];
    if (!q) return `M${p[0]} ${p[1]}`;
    if (q[0] === 50 && p[0] === 50) return p[1] < q[1] ? `L50 116M50 84L${p[0]} ${p[1]}` : `L50 84M50 116L${p[0]} ${p[1]}`;
    return `L${p[0]} ${p[1]}`;
  }).join('');
}

function Circuit({ load, wt, alpha, at }: { load: Load; wt: number; alpha: number; at: number }) {
  const on = conductingThyristors('full', load, wt, alpha);
  const lit = on.map((t) => t.replace('Th', 'Th_'));
  const e = Math.sin(wt);
  // 큰 코일이고 α ≥ 90° 면 E_d 가 0 이하라, 일정한 전류를 아래로 밀어 줄 직류 전원(아래가 +)이 있어야 한다
  const source = load === 'L' && alpha >= Math.PI / 2 - 1e-9;
  // 전원을 넣을 때는 부하 가지를 위아래로 늘린다
  const wires = source ? BRIDGE.wires.map((w) => w.map(([x, y]): Pt => [x, x === 310 && y === 65 ? 45 : x === 310 && y === 135 ? 165 : y])) : BRIDGE.wires;
  return (
    <svg className="viz-svg" viewBox="0 0 360 200" role="img" aria-label="사이리스터 넷으로 된 단상 브리지 정류회로와 지금 전류가 흐르는 길">
      {wires.map((w, i) => <Wire key={i} pts={w} />)}
      <g fill="none">
        <path d="M134 125H146" stroke="var(--surface)" strokeWidth={4} />
        <path d="M140 118V132" stroke="currentColor" strokeWidth={1.5} />
        <path d="M134 125A6 6 0 0 1 146 125" stroke="currentColor" strokeWidth={1.5} />
      </g>
      <Nodes at={NODES} />
      {BRIDGE.diodes.map(({ id, from, to }) => {
        const name = NAMES[id];
        const isOn = lit.includes(name);
        return (
          <g key={id}>
            <Sym kind="SCR" x={from[0]} y={from[1]} rot={270} len={from[1] - to[1]} color={isOn ? 'var(--flow)' : 'currentColor'} width={isOn ? 3 : 1.6} />
            <text x={from[0] - 13} y={(from[1] + to[1]) / 2 + 4} fontSize="12" textAnchor="end" fill={isOn ? 'var(--flow)' : 'var(--muted)'} fontWeight={isOn ? 700 : 400}>{svgSub(name)}</text>
          </g>
        );
      })}
      <Wire pts={[[50, 75], [50, 87]]} />
      <Wire pts={[[50, 113], [50, 125]]} />
      <Round x={50} y={100} r={13} mark="~" />
      <text x={31} y={104} fontSize="12" textAnchor="end" fill="var(--text)">E</text>
      {Math.abs(e) > 0.05 && (
        <g fontSize="15" fontWeight="700">
          <text x={68} y={94} fill={e > 0 ? 'var(--pole-n)' : 'var(--pole-s)'}>{e > 0 ? '+' : '−'}</text>
          <text x={68} y={116} fill={e > 0 ? 'var(--pole-s)' : 'var(--pole-n)'}>{e > 0 ? '−' : '+'}</text>
        </g>
      )}
      {load === 'R' ? (
        <>
          <Sym kind="R" x={310} y={65} rot={90} len={70} />
          <text x={324} y={104} fontSize="12" fill="var(--text)">R</text>
        </>
      ) : source ? (
        <>
          <Sym kind="R" x={310} y={45} rot={90} len={40} />
          <Sym kind="L" x={310} y={85} rot={90} len={40} />
          {/* 전지 기호는 긴 판(+)이 시작점 쪽이라 아래에서 위로 그린다 */}
          <Sym kind="E" x={310} y={165} rot={270} len={40} />
          <text x={324} y={69} fontSize="12" fill="var(--text)">R</text>
          <text x={324} y={109} fontSize="12" fill="var(--text)">L</text>
          <text x={294} y={149} fontSize="12" textAnchor="end" fill="var(--text)">직류 전원</text>
          <text x={328} y={138} fontSize="15" fontWeight="700" fill="var(--pole-s)">−</text>
          <text x={328} y={166} fontSize="15" fontWeight="700" fill="var(--pole-n)">+</text>
        </>
      ) : (
        <>
          <Sym kind="R" x={310} y={65} rot={90} len={35} />
          <Sym kind="L" x={310} y={100} rot={90} len={35} />
          <text x={324} y={87} fontSize="12" fill="var(--text)">R</text>
          <text x={324} y={122} fontSize="12" fill="var(--text)">L</text>
        </>
      )}
      {on.length > 0 && (
        <>
          <Arrow x1={342} y1={source ? 60 : 80} x2={342} y2={source ? 100 : 120} color="var(--flow)" width={2.6} />
          <text x={342} y={source ? 116 : 136} fontSize="12" textAnchor="middle" fill="var(--flow)">{svgSub('i_d')}</text>
          <Flow d={pathOf(on)} at={at} />
        </>
      )}
    </svg>
  );
}

function Wave({ load, wt, alpha }: { load: Load; wt: number; alpha: number }) {
  const s = makeScale({ x0: 34, x1: 346, y0: 16, y1: 124 }, [0, TAU], [-1.5, 1.5]);
  const f = (w: number) => output('full', load, w, alpha);
  const mean = average('full', load, (alpha * 180) / Math.PI);
  return (
    <svg className="viz-svg" viewBox="0 0 360 144" role="img" aria-label="전원 전압, 게이트 펄스를 주는 때, 부하 전압의 파형">
      <line x1={34} y1={s.y(0)} x2={346} y2={s.y(0)} stroke="var(--line)" strokeWidth={1.4} />
      <text x={29} y={s.y(0) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">0</text>
      {[1, -1].map((sign) => <path key={sign} d={s.path((w) => sign * Math.SQRT2 * Math.sin(w), 0, TAU, 180)} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 3" opacity={0.75} />)}
      {[alpha, alpha + Math.PI].map((g, i) => (
        <g key={i}>
          <line x1={s.x(g)} y1={14} x2={s.x(g)} y2={124} stroke="var(--ph-c)" strokeWidth={1.4} />
          <text x={s.x(g) + 3} y={11} fontSize="12" textAnchor="start" fill="var(--ph-c)">{svgSub(i ? 'Th_{3·4}' : 'Th_{1·2}')}</text>
        </g>
      ))}
      <line x1={34} y1={s.y(mean)} x2={346} y2={s.y(mean)} stroke="var(--text)" strokeWidth={1.1} strokeDasharray="7 3" />
      <text x={29} y={Math.abs(mean) < 0.3 ? s.y(0) + (mean < -0.02 ? 19 : -11) : s.y(mean) + 4} fontSize="12" textAnchor="end" fill="var(--text)">{svgSub('E_d')}</text>
      <path d={s.path(f, 0, TAU, 720)} fill="none" stroke="var(--text)" strokeWidth={2.6} />
      <line x1={s.x(wt)} y1={16} x2={s.x(wt)} y2={124} stroke="var(--text)" strokeDasharray="3 3" />
      <circle cx={s.x(wt)} cy={s.y(f(wt))} r={4.5} fill="var(--text)" stroke="var(--surface)" strokeWidth={1.5} />
      {[0, 180, 360].map((v) => <text key={v} x={s.x((v * Math.PI) / 180)} y={140} fontSize="11" textAnchor={v === 0 ? 'start' : v === 360 ? 'end' : 'middle'} fill="var(--muted)">{`${v}°`}</text>)}
    </svg>
  );
}

function note(load: Load, deg: number): string {
  const ed = `E_d = ${average('full', load, deg).toFixed(2).replace('-', '−')}E.`;
  if (deg === 0) return `${ed} 다이오드 브리지와 같은 파형이다.`;
  if (load === 'R') return `${ed} 전압이 0이 되면 전류도 0이 되어 꺼진다.`;
  if (deg < 90) return `${ed} 음인 토막이 있어도 평균은 +다.`;
  if (deg === 90) return `${ed} 직류 전원이 있어야 전류가 이어진다.`;
  return `${ed} 부하 쪽 직류 전원이 전류를 밀어 준다.`;
}

function Run({ clock, load, deg, big }: { clock: Clock; load: Load; deg: number; big: boolean }) {
  useTime(clock);
  const wt = clock.phase * TAU;
  const alpha = (deg * Math.PI) / 180;
  const on = conductingThyristors('full', load, wt, alpha);
  return (
    <>
      <div style={big ? { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } : undefined}>
        <div style={big ? { flex: '1 1 320px', minWidth: 0 } : undefined}><Circuit load={load} wt={wt} alpha={alpha} at={clock.t * 60} /></div>
        <div style={big ? { flex: '1 1 320px', minWidth: 0 } : undefined}><Wave load={load} wt={wt} alpha={alpha} /></div>
      </div>
      <div>
        <p className="legend-row">
          <span><i style={{ background: 'var(--text)' }} /><bdi>{htmlSub('부하 전압 e_d')}</bdi></span>
          <span><i style={{ background: 'var(--ph-c)' }} />펄스</span>
          <span style={{ flexBasis: '100%' }}><bdi>{on.length ? htmlSub(`켜짐 ${on.map((t) => t.replace('Th', 'Th_')).join(', ')}`) : '모두 꺼짐'}</bdi></span>
        </p>
        <p className="fig-note" aria-live="polite">{htmlSub(note(load, deg))}</p>
      </div>
    </>
  );
}

/** 펄스를 늦게 줄수록 앞부분이 잘리고, 코일이 있으면 전원이 음이 된 뒤에도 켜져 있어 음의 전압이 나온다는 것을 알게 된다 */
export default function BridgeControl() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [load, setLoad] = useState<Load>('R');
  const [deg, setDeg] = useState(60);
  return (
    <FigFrame title="단상 브리지의 위상제어" host={host}>
      {(big) => (
        <div className="fig-body">
          <Run clock={clock} load={load} deg={deg} big={big} />
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
          <Slider label="점호각 α" min={0} max={150} step={5} value={deg} onChange={setDeg} format={(v) => `${v}°`} />
          <Seg label="부하" options={[{ value: 'R', label: '저항 R' }, { value: 'L', label: '저항과 큰 코일' }]} value={load} onChange={setLoad} />
          <p className="fig-note">이상적인 소자로 그렸다. 코일은 아주 커서 전류가 일정하다고 본다. α가 90° 이상이면 직류 전원을 넣는다.</p>
        </div>
      )}
    </FigFrame>
  );
}
