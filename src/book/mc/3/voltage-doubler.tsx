import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Flow } from '../../../motion/Flow';
import { Seg } from '../../../visuals/common/Seg';
import { Nodes, Round, Sym, Wire } from '../../../visuals/common/symbols';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { doublerCycle, STEPS_PER_CYCLE, type DoublerSample } from './voltage-doubler.math';

/** 전원(가운데 점 m 과 a 사이) → D1 → C1 → 전원 */
const CHARGE1 = 'M230 100L196 100M164 100L130 100L130 92L130 58L130 35L230 35L230 100';
/** 전원 → C2 → D2 → 전원 */
const CHARGE2 = 'M130 100L164 100M196 100L230 100L230 165L130 165L130 158L130 124L130 100';
/** 부하 전류: C1 위 → R → C2 아래 → C2 → C1 */
const LOAD = 'M230 35L310 35L310 65L310 135L310 165L230 165L230 100L230 35';
const C_NAMES = ['C_1', 'C_2'] as const;

function Run({ clock, cycle, loaded }: { clock: Clock; cycle: readonly DoublerSample[]; loaded: boolean }) {
  useTime(clock);
  const i = Math.min(STEPS_PER_CYCLE - 1, Math.floor(clock.phase * STEPS_PER_CYCLE));
  const x = cycle[i];
  const at = (w: number) => cycle[Math.min(STEPS_PER_CYCLE - 1, Math.floor((w / (Math.PI * 2)) * STEPS_PER_CYCLE))];
  const s = makeScale({ x0: 34, x1: 346, y0: 6, y1: 108 }, [0, Math.PI * 2], [-1.2, 2.3]);
  const out = x.v1 + x.v2;
  const lines = [
    { name: '전원', color: 'var(--muted)', dash: '4 3', f: (w: number) => at(w).s, width: 1.4 },
    { name: 'C_1 의 전압', color: 'var(--ph-a)', f: (w: number) => at(w).v1, width: 1.6 },
    { name: 'C_2 의 전압', color: 'var(--ph-c)', f: (w: number) => at(w).v2, width: 1.6 },
    { name: '출력(C_1+C_2)', color: 'var(--flow)', f: (w: number) => at(w).v1 + at(w).v2, width: 2.8 },
  ];
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 200" role="img" aria-label="다이오드 두 개와 콘덴서 두 개로 만든 배전압 정류회로">
        <Wire pts={[[130, 100], [130, 92]]} />
        <Sym kind="D" x={130} y={92} rot={270} len={34} color={x.d1 ? 'var(--flow)' : 'currentColor'} width={x.d1 ? 3 : 1.6} />
        <Wire pts={[[130, 58], [130, 35], [310, 35], [310, 65]]} />
        <Wire pts={[[130, 100], [130, 124]]} />
        <Sym kind="D" x={130} y={158} rot={270} len={34} color={x.d2 ? 'var(--flow)' : 'currentColor'} width={x.d2 ? 3 : 1.6} />
        <Wire pts={[[130, 158], [130, 165], [310, 165], [310, 135]]} />
        <Sym kind="C" x={230} y={35} rot={90} len={65} />
        <Sym kind="C" x={230} y={100} rot={90} len={65} />
        <Wire pts={[[130, 100], [167, 100]]} />
        <Wire pts={[[193, 100], [230, 100]]} />
        <Round x={180} y={100} r={13} mark="~" />
        <text x={180} y={130} fontSize="12" textAnchor="middle" fill="var(--text)">E</text>
        {Math.abs(x.s) > 0.05 && <text x={160} y={91} fontSize="15" fontWeight="700" textAnchor="middle" fill={x.s > 0 ? 'var(--pole-n)' : 'var(--pole-s)'}>{x.s > 0 ? '+' : '−'}</text>}
        <Nodes at={[[130, 100], [230, 100], [230, 35], [230, 165]]} />
        <text x={115} y={79} fontSize="12" textAnchor="end" fill={x.d1 ? 'var(--flow)' : 'var(--muted)'}>{svgSub('D_1')}</text>
        <text x={115} y={145} fontSize="12" textAnchor="end" fill={x.d2 ? 'var(--flow)' : 'var(--muted)'}>{svgSub('D_2')}</text>
        {C_NAMES.map((n, k) => <text key={n} x={246} y={72 + k * 65} fontSize="12" fill={k ? 'var(--ph-c)' : 'var(--ph-a)'}>{svgSub(n)}</text>)}
        {loaded ? <><Sym kind="R" x={310} y={65} rot={90} len={70} /><text x={322} y={104} fontSize="12" fill="var(--text)">R</text></> : <><circle cx={310} cy={65} r={3} fill="var(--surface)" stroke="currentColor" /><circle cx={310} cy={135} r={3} fill="var(--surface)" stroke="currentColor" /></>}
        <text x={310} y={25} fontSize="15" textAnchor="middle" fill="var(--pole-n)">+</text>
        <text x={310} y={187} fontSize="15" textAnchor="middle" fill="var(--pole-s)">−</text>
        {x.d1 && <Flow d={CHARGE1} at={clock.t * 70} />}
        {x.d2 && <Flow d={CHARGE2} at={clock.t * 70} />}
        {loaded && <Flow d={LOAD} at={clock.t * 40} r={1.6} />}
      </svg>
      <svg className="viz-svg" viewBox="0 0 360 126" role="img" aria-label="전원, 두 콘덴서, 출력의 전압 파형">
        {[2, 1, 0].map((v) => <g key={v}><line x1={34} y1={s.y(v)} x2={346} y2={s.y(v)} stroke="var(--line)" /><text x={29} y={s.y(v) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{v}</text></g>)}
        {lines.map((l) => <path key={l.name} d={s.path(l.f, 0, Math.PI * 2, 480)} fill="none" stroke={l.color} strokeWidth={l.width} strokeDasharray={l.dash} />)}
        <line x1={s.x(clock.phase * Math.PI * 2)} y1={6} x2={s.x(clock.phase * Math.PI * 2)} y2={108} stroke="var(--text)" strokeDasharray="3 3" />
        {[0, 180, 360].map((v) => <text key={v} x={s.x((v * Math.PI) / 180)} y={122} fontSize="11" textAnchor={v === 0 ? 'start' : v === 360 ? 'end' : 'middle'} fill="var(--muted)">{`${v}°`}</text>)}
      </svg>
      <div>
      <p className="legend-row">{lines.map((l) => <span key={l.name}><i className={l.dash ? 'dash' : undefined} style={{ background: l.color }} /><bdi>{htmlSub(l.name)}</bdi></span>)}</p>
      <p className="fig-note" aria-live="polite">
        {htmlSub(`지금 출력은 √2E 의 ${out.toFixed(2)}배. ${x.d1 ? 'D_1 이 열려 C_1 을 채운다.' : x.d2 ? 'D_2 가 열려 C_2 를 채운다.' : loaded ? '두 다이오드가 막고, 콘덴서가 부하에 전류를 준다.' : '두 콘덴서가 다 차서 전류가 흐르지 않는다.'}`)}
      </p>
      </div>
    </>
  );
}

/** 두 콘덴서를 반 주기씩 번갈아 채워 직렬로 쓰면 전원 최댓값의 두 배가 나온다는 것을 알게 된다 */
export default function VoltageDoubler() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [load, setLoad] = useState<'no' | 'yes'>('yes');
  const cycle = useMemo(() => doublerCycle(load === 'yes' ? 20 : Infinity), [load]);
  return (
    <FigFrame title="배전압 정류" host={host}>
      {() => (
        <>
          <div className="fig-body">
            <Run clock={clock} cycle={cycle} loaded={load === 'yes'} />
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
            <Seg label="부하" options={[{ value: 'yes', label: '잇는다' }, { value: 'no', label: '없다' }]} value={load} onChange={setLoad} />
            <p className="fig-note">파형의 세로 눈금은 전원의 최댓값 √2E를 1로 잰 것이다. 부하가 없으면 C₁과 C₂의 선이 1에서 겹친다. 부하를 이은 그림은 ωCR = 20으로 정해 셈했고, 처음 몇 주기가 지나 자리 잡은 모습이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
