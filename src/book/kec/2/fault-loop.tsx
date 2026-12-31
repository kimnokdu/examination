import { useRef, useState } from 'react';
import type { Clock } from '../../../motion/clock';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Sym } from '../../../visuals/common/symbols';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { BREAKER, RCD, solve, SYSTEMS, type State, type System } from './fault.math';
import { Line } from './parts/Line';

const SYSTEM_OPTIONS = SYSTEMS.map((s) => ({ value: s, label: s }));
const STATES = [{ value: 'normal', label: '정상' }, { value: 'fault', label: '지락' }] as const;
const IT_STATES = [{ value: 'normal', label: '정상' }, { value: 'fault', label: '첫 지락' }, { value: 'second', label: '두 번째 지락' }] as const;

/** 선의 높이: L1, N(또는 PEN), PE, 지표 */
const [YL, YN, YE, YG] = [46, 92, 166, 224];
/** 전원, 외함 1 의 왼쪽과 접지선, 외함 2 의 접지선 */
const [XS, C1, D1, D2] = [34, 224, 250, 326];

/** 고장전류가 도는 길 */
function loop(system: System, state: State): string {
  if (state === 'normal') return `M${XS} ${YN}V${YL}H262V${YN}H${XS}`;
  const head = `M${XS} ${YN}V${YL}H236V32H${C1}`;
  if (system === 'TN-S') return `${head}V142H${D1}V${YE}H${XS}V${YN}`;
  if (system === 'TN-C') return `${head}V118H206V${YN}H${XS}`;
  if (system === 'TN-C-S') return `${head}V142H${D1}V${YE}H110V${YN}H${XS}`;
  if (state === 'second') return `${head}V142H${D1}V${YE}H${D2}V142H346V${YN}H${XS}`;
  return `${head}V142H${D1}V${YG}H${XS}V${YN}`;
}

const amps = (a: number) => (a === 0 ? '0 A' : a < 1 ? `${Math.round(a * 1000)} mA` : a < 10 ? `${a.toFixed(1)} A` : `${Math.round(a)} A`);

const volts = (v: number) => (v > 0 && v < 1 ? v.toFixed(1) : String(Math.round(v)));

function detector(system: System, state: State, fault: number, residual: number): string {
  if (state === 'normal') return '동작할 것이 없다';
  if (fault >= BREAKER.instant) return system === 'TN-C' ? '과전류차단기(누전차단기는 못 쓴다)' : system === 'IT' ? '과전류차단기' : '과전류차단기, 누전차단기';
  if (system === 'IT') return '절연감시장치가 경보를 낸다';
  return residual > RCD ? '누전차단기(16 A 과전류차단기는 모른다)' : '';
}

const SAY: Record<System, Partial<Record<State, string>>> = {
  'TN-S': { normal: '부하 전류는 N으로 돌아온다. PE에는 흐르지 않는다.', fault: 'PE가 곧장 전원으로 데려다주어 단락처럼 큰 전류가 된다.' },
  'TN-C': { normal: '부하 전류가 PEN으로 돌아와 외함에도 작은 전압이 걸린다.', fault: '고장전류가 PEN으로 돌아온다. 큰 전류지만 영상변류기의 합은 0이다.' },
  'TN-C-S': { normal: '갈라지는 곳까지는 PEN이라 그 구간의 전압강하만 외함에 걸린다.', fault: 'PE를 지나 갈라진 점에서 PEN으로 들어가 전원에 닿는다.' },
  TT: { normal: '외함은 설비 접지극에만 이어져 있다.', fault: '두 접지극의 저항을 지나야 해서 전류가 작고 외함 전압이 높다.' },
  IT: { normal: '전원은 큰 임피던스로만 대지에 이어져 있다.', fault: '돌아갈 길에 큰 임피던스가 있어 전류가 아주 작다. 전원은 계속 쓴다.', second: '다른 기기의 N에도 고장이 나면 단락이 되고, 보호도체의 전압강하가 두 외함 사이에 걸린다.' },
};

function Ground({ x }: { x: number }) {
  return <path d={`M${x - 11} ${YG}H${x + 11}M${x - 7} ${YG + 5}H${x + 7}M${x - 3} ${YG + 10}H${x + 3}`} stroke="var(--text)" strokeWidth={1.8} fill="none" />;
}
/** 외함과 그 속의 부하 */
function Case({ x, w, hot }: { x: number; w: number; hot: boolean }) {
  return (
    <g>
      <rect x={x} y={32} width={w} height={110} rx={4} fill="none" stroke={hot ? 'var(--bad)' : 'var(--muted)'} strokeWidth={hot ? 3 : 2} />
      <Sym kind="Z" x={x + w - (w > 40 ? 30 : 12)} y={YL} rot={90} len={YN - YL} />
    </g>
  );
}

function Drawing({ clock, system, state, ra }: { clock: Clock; system: System; state: State; ra: number }) {
  const t = useTime(clock);
  const r = solve(system, state, ra);
  const local = system === 'TT' || system === 'IT';
  const it = system === 'IT';
  const d = loop(system, state);
  const hot = r.touch > 50;
  const hot2 = r.touch2 > 50;
  const nName = system === 'TN-C' ? 'PEN' : 'N';
  return (
    <svg className="viz-svg" viewBox="0 0 360 258" role="img" aria-label={`${system} 계통의 ${state === 'normal' ? '정상 전류' : '지락전류'}가 도는 길`}>
      <path d={`M6 ${YG}H354`} stroke="var(--line)" strokeWidth={1.5} strokeDasharray="6 4" />
      <text x={354} y={YG - 6} fontSize="12" textAnchor="end" fill="var(--muted)">대지</text>
      {/* 전원과 전원측 접지 */}
      <path d={`M${XS} ${YN}V${YG}`} stroke="var(--text)" strokeWidth={1.8} fill="none" />
      <Sym kind="L" x={XS} y={YL} rot={90} len={YN - YL} />
      <text x={XS - 9} y={YL + 27} fontSize="12" textAnchor="end" fill="var(--text)">전원</text>
      {it && <rect x={XS - 7} y={180} width={14} height={28} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.8} />}
      {it && <text x={XS + 12} y={199} fontSize="12" fill="var(--text)">임피던스</text>}
      <Ground x={XS} />
      <text x={XS - 12} y={YG + 28} fontSize="12" fill="var(--text)">전원 접지</text>
      {/* 배전선 */}
      <Line kind="L1" d={`M${XS} ${YL}H${it ? 334 : 262}`} />
      <text x={66} y={YL - 7} fontSize="13" fill="var(--text)">L1</text>
      {system === 'TN-C' ? <Line kind="PEN" d={`M${XS} ${YN}H262M206 ${YN}V118H${C1}`} />
        : system === 'TN-C-S' ? <><Line kind="PEN" d={`M${XS} ${YN}H110`} /><Line kind="N" d={`M110 ${YN}H262`} /></>
          : <Line kind="N" d={`M${XS} ${YN}H${it ? 334 : 262}`} />}
      {state === 'second' && <path d={`M334 ${YN}H346`} stroke="var(--bad)" strokeWidth={3} fill="none" />}
      <text x={66} y={YN - 7} fontSize="13" fill="var(--text)">{system === 'TN-C-S' ? 'PEN' : nName}</text>
      {system === 'TN-C-S' && <text x={126} y={YN - 7} fontSize="13" fill="var(--text)">N</text>}
      {system === 'TN-S' && <Line kind="PE" d={`M${XS} ${YE}H${D1}V142`} />}
      {system === 'TN-C-S' && <Line kind="PE" d={`M110 ${YN}V${YE}H${D1}V142`} />}
      {(system === 'TN-S' || system === 'TN-C-S') && <text x={132} y={YE - 7} fontSize="13" fill="var(--text)">PE</text>}
      {local && <Line kind="PE" d={it ? `M${D1} 142V${YG - 2}M${D1} ${YE}H${D2}V142` : `M${D1} 142V${YG - 2}`} />}
      {local && (
        <>
          <Ground x={D1} />
          <rect x={D1 - 7} y={180} width={14} height={28} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.8} />
          <text x={D1 + 12} y={199} fontSize="12" fill="var(--text)">{svgSub(`R_A ${ra} Ω`)}</text>
          <text x={D1 - 30} y={YG + 28} fontSize="12" fill="var(--text)">설비 접지</text>
        </>
      )}
      {/* 누전차단기의 영상변류기: L1 과 N(PEN)을 함께 감싼다 */}
      <ellipse cx={170} cy={(YL + YN) / 2} rx={9} ry={34} fill="none" stroke={system === 'TN-C' ? 'var(--muted)' : 'var(--text)'} strokeWidth={3} strokeDasharray={system === 'TN-C' ? '4 4' : undefined} />
      <text x={170} y={15} fontSize="12" textAnchor="middle" fill="var(--text)">{`누전차단기가 보는 합 ${amps(r.residual)}`}</text>
      <Case x={C1} w={it ? 62 : 70} hot={hot} />
      {it && <Case x={310} w={36} hot={hot2} />}
      <text x={C1 + 40} y={26} fontSize="12" textAnchor="middle" fill={hot ? 'var(--bad)' : 'var(--text)'}>{it ? '외함 1' : '외함'}</text>
      {it && <text x={328} y={26} fontSize="12" textAnchor="middle" fill={hot2 ? 'var(--bad)' : 'var(--text)'}>외함 2</text>}
      {state !== 'normal' && <path d="M236 46L231 41L240 41L236 32" stroke="var(--bad)" strokeWidth={3} fill="none" />}
      {state === 'second' && <path d={`M346 ${YN}L339 ${YN - 6}L345 ${YN - 6}L340 ${YN - 14}`} stroke="var(--bad)" strokeWidth={3} fill="none" />}
      {/* 중성선의 파랑 위에서도 점이 보이게 테를 두른다 */}
      <Flow d={d} at={t * 40} gap={18} r={4.6} color="var(--surface)" />
      <Flow d={d} at={t * 40} gap={18} r={3} color={state === 'normal' ? 'var(--flow)' : 'var(--bad)'} />
    </svg>
  );
}

/** 계통접지를 바꾸고 지락을 내면 전류가 어느 길로 돌아가는지, 그래서 얼마나 크고 외함에 몇 V 가 걸리는지 보인다 */
export default function FaultLoop() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const [system, setSystem] = useState<System>('TN-S');
  const [chosen, setState] = useState<State>('fault');
  const [ra, setRa] = useState(100);
  const state = system !== 'IT' && chosen === 'second' ? 'fault' : chosen;
  const r = solve(system, state, ra);
  return (
    <FigFrame title="지락전류가 돌아가는 길" host={host}>
      {() => (
        <div className="fig-body">
          <Seg label="계통접지" options={SYSTEM_OPTIONS} value={system} onChange={setSystem} />
          <Seg label="상태" options={system === 'IT' ? IT_STATES : STATES} value={state} onChange={setState} />
          <Drawing clock={clock} system={system} state={state} ra={ra} />
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)}%`} label="흐름" />
          <p className="fig-note" style={{ minHeight: '10.4em' }}>
            {state === 'normal' ? <>부하 전류 <b>{amps(r.load)}</b></> : <>고장전류 <b>{amps(r.fault)}</b></>}
            {state === 'second'
              ? <>, 외함 1–대지 <b>{volts(r.touch)} V</b>, 외함 2–대지 <b>{volts(r.touch2)} V</b>, 두 외함 사이 <b>{volts(r.between)} V</b></>
              : <>, 외함–대지 <b>{volts(r.touch)} V</b></>}<br />
            알아채는 것: {detector(system, state, r.fault, r.residual)}<br />
            {SAY[system][state]}
          </p>
          {(system === 'TT' || system === 'IT') && <Slider label="설비 접지저항" min={10} max={100} step={10} value={ra} onChange={setRa} format={(v) => `${v} Ω`} />}
          <p className="fig-note">점은 고장전류(정상이면 부하 전류)가 도는 길과 한쪽 방향만 보인다. 선 0.2 Ω, 전원 접지 10 Ω, IT의 임피던스 21,900 Ω은 그림을 위한 보기 값이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
