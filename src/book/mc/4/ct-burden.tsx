import { useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { makeScale } from '../../../visuals/common/plot';
import { Nodes, Round, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { ctCore } from './instrument.math';

const TAU = 2 * Math.PI;
const STATES = [{ value: 'meter', label: '전류계를 이음' }, { value: 'short', label: '2차를 단락' }, { value: 'open', label: '2차를 엶' }] as const;
type State = (typeof STATES)[number]['value'];
const NOTE: Record<State, string> = {
  meter: '두 기자력이 거의 지워진다. 합은 막대로 보이지 않을 만큼 작고, 철심의 자속과 2차 전압도 작다.',
  short: '전류는 단락한 길로 흐르고 두 기자력은 여전히 지워진다. 이 상태에서 전류계를 떼면 안전하다.',
  open: '2차 전류가 없어 1차 기자력이 그대로 남는다. 자속이 포화하고, 1차 전류가 0을 지날 때마다 전압이 솟는다.',
};
const COIL = 'M220 48C196 50 166 54 158 60M222 66C196 68 166 72 158 78M222 84C196 86 166 90 158 96';
/** 2차 전류의 길: 코일 위 끝으로 들어가 아래 끝으로 나와 오른쪽으로 돈다 */
const LOOP = { meter: ['M218 102H262V84', 'M262 58V40H220'], short: ['M218 102H240V40H220'] };
const half = 52 / 10;
const BARS = [{ key: 'first', name: '1차', x: 290 }, { key: 'second', name: '2차', x: 314 }, { key: 'net', name: '합', x: 338 }] as const;
const fluxScale = makeScale({ x0: 14, x1: 346, y0: 20, y1: 64 }, [0, 2 * TAU], [-1.1, 1.1]);
const voltScale = makeScale({ x0: 14, x1: 346, y0: 88, y1: 144 }, [0, 2 * TAU], [-10.5, 10.5]);

function Core({ clock, state }: { clock: Clock; state: State }) {
  useTime(clock);
  const a = clock.phase * 2 * TAU;
  const s = ctCore(a, state === 'open');
  const i = Math.sin(a);
  const ring = 62; // 자속이 도는 반지름
  const w = 7 * Math.abs(s.flux);
  // 자속의 화살촉: 합 기자력이 + 이면(1차 전류가 나올 때) 반시계 방향
  const heads = [135, 225, 300].map((deg) => {
    const t = deg * Math.PI / 180;
    const [x, y] = [118 + ring * Math.cos(t), 76 - ring * Math.sin(t)];
    const d = Math.sign(s.flux);
    const [ux, uy] = [-Math.sin(t) * d, -Math.cos(t) * d];
    return `M${x + 8 * ux} ${y + 8 * uy}L${x - 5 * ux - 6 * uy} ${y - 5 * uy + 6 * ux}L${x - 5 * ux + 6 * uy} ${y - 5 * uy - 6 * ux}Z`;
  });
  return (
    <svg className="viz-svg" viewBox="0 0 360 158" role="img" aria-label="가운데로 1차 도체가 지나는 고리 철심과 오른쪽에 감은 2차 권선, 두 기자력과 그 합의 막대">
      <circle cx={118} cy={76} r={74} fill="var(--m-steel)" fillOpacity={0.35} stroke="var(--muted)" />
      <circle cx={118} cy={76} r={44} fill="var(--surface)" stroke="var(--muted)" />
      {w > 0.9 && <><circle cx={118} cy={76} r={ring} fill="none" stroke="var(--ph-b)" strokeWidth={w} opacity={0.75} />{heads.map((d) => <path key={d} d={d} fill="var(--ph-b)" />)}</>}
      <circle cx={118} cy={76} r={17} fill="var(--surface)" stroke="var(--m-copper)" strokeWidth={4} />
      {i > 0.06 && <circle cx={118} cy={76} r={2 + 5 * i} fill="var(--flow)" />}
      {i < -0.06 && <path d="M110 68L126 84M126 68L110 84" stroke="var(--flow)" strokeWidth={1 - 3 * i} />}
      <text x={118} y={110} fontSize="12" textAnchor="middle">1차 도체</text>
      <path d={COIL} fill="none" stroke="var(--m-copper)" strokeWidth={4} strokeLinecap="round" />
      <path d="M220 48V40M158 96C170 106 200 108 218 102" fill="none" stroke="var(--m-copper)" strokeWidth={2} />
      {state === 'open' && <>
        <Wire pts={[[220, 40], [244, 40]]} /><Wire pts={[[218, 102], [244, 102]]} />
        <circle cx={247} cy={40} r={3.5} fill="var(--surface)" stroke="currentColor" /><circle cx={247} cy={102} r={3.5} fill="var(--surface)" stroke="currentColor" />
      </>}
      {state !== 'open' && <>
        <Wire pts={[[220, 40], [262, 40], [262, 60]]} /><Wire pts={[[262, 82], [262, 102], [218, 102]]} />
        {state === 'short' && <><Wire pts={[[240, 40], [240, 102]]} color="var(--accent)" width={3} /><Nodes at={[[240, 40], [240, 102]]} /></>}
        {LOOP[state].map((d) => <Flow key={d} d={d} at={-9 * Math.cos(a)} />)}
        <Round x={262} y={71} r={11} mark="A" />
      </>}
      <text x={226} y={126} fontSize="12" textAnchor="middle">2차 권선</text>
      <line x1={278} x2={350} y1={76} y2={76} stroke="var(--line)" />
      {BARS.map((b) => {
        const v = s[b.key] * half;
        return (
          <g key={b.key}>
            <rect x={b.x - 8} y={Math.min(76, 76 - v)} width={16} height={Math.abs(v)} fill={b.key === 'net' ? 'var(--ph-b)' : 'var(--flow)'} opacity={b.key === 'second' ? 0.55 : 1} />
            <text x={b.x} y={144} fontSize="12" textAnchor="middle" fill={b.key === 'net' ? 'var(--ph-b)' : 'var(--flow)'}>{b.name}</text>
          </g>
        );
      })}
      <text x={314} y={14} fontSize="12" textAnchor="middle">기자력</text>
    </svg>
  );
}

function Lines({ clock, open }: { clock: Clock; open: boolean }) {
  useTime(clock);
  const a = clock.phase * 2 * TAU;
  const rows = [
    { name: '철심의 자속', s: fluxScale, f: (x: number) => ctCore(x, open).flux, y0: 42, ty: 12, color: 'var(--ph-b)' },
    { name: '2차 전압', s: voltScale, f: (x: number) => ctCore(x, open).volt, y0: 116, ty: 82, color: 'var(--ph-a)' },
  ];
  return (
    <svg className="viz-svg" viewBox="0 0 360 148" role="img" aria-label="철심의 자속과 2차 전압의 파형">
      {rows.map((r) => (
        <g key={r.name}>
          <line x1={14} x2={346} y1={r.y0} y2={r.y0} stroke="var(--line)" />
          <path d={r.s.path(r.f, 0, 2 * TAU, 600)} fill="none" stroke={r.color} strokeWidth={2.2} />
          <circle cx={r.s.x(a)} cy={r.s.y(r.f(a))} r={4} fill={r.color} />
          <text x={14} y={r.ty} fontSize="12" fill={r.color}>{r.name}</text>
        </g>
      ))}
    </svg>
  );
}

/** CT 는 2차 전류의 기자력이 1차의 기자력을 지워야 자속이 작게 머문다. 2차를 열면 지울 것이 없어진다 */
export default function CtBurden() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  const [state, setState] = useState<State>('meter');
  return (
    <FigFrame title="CT의 2차를 열면" host={host}>
      {() => (
        <>
          <Core clock={clock} state={state} />
          <Lines clock={clock} open={state === 'open'} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 720)}°`} label="1차 전류의 위상" />
            <Seg label="2차의 상태" options={STATES} value={state} onChange={setState} />
            <p className="fig-note" style={{ minHeight: '3.2em' }}>{NOTE[state]}</p>
            <p className="fig-note">고리의 두께가 자속의 크기다. 세로 눈금은 세 상태가 같고, 크기의 비는 예시다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
