import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Flow } from '../../../motion/Flow';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Sym, Wire } from '../../../visuals/common/symbols';
import { svgSub } from '../../../visuals/common/sub';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { GATE, latchState, OPEN } from './thyristor-latch.math';

const LOOP = 'M50 80L50 35L90 35L140 35L170 35L220 35L300 35L300 60L300 120L300 140L50 140L50 110';

function Run({ clock, pulse }: { clock: Clock; pulse: boolean }) {
  useTime(clock);
  const u = clock.phase;
  const s = latchState(u, pulse);
  const rows = [
    { name: '게이트 전류', color: 'var(--accent)', y: 4, f: (v: number) => (latchState(v, pulse).gate ? 1 : 0) },
    { name: '애노드 전류 i', color: 'var(--flow)', y: 44, f: (v: number) => latchState(v, pulse).iA },
    { name: 'A와 K 사이의 전압', color: 'var(--ph-c)', y: 84, f: (v: number) => latchState(v, pulse).vAK },
  ];
  const text = !s.closed
    ? '스위치를 열어 전류가 끊겼다. 전류가 0이 되니 사이리스터가 꺼진다.'
    : s.gate
      ? (s.on ? '게이트에 잠깐 전류를 넣었다. 사이리스터가 켜진다.' : '')
      : s.on
        ? '게이트 전류를 없앴는데도 계속 켜져 있다.'
        : u >= OPEN[1] && pulse
          ? '전압이 다시 걸려도 꺼진 채다. 켜려면 게이트 펄스가 또 있어야 한다.'
          : '순방향 전압이 걸려 있어도 게이트 신호가 없으면 막고 있다.';
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 176" role="img" aria-label="직류 전원, 스위치, 사이리스터, 저항을 직렬로 이은 회로">
        <Sym kind="E" x={50} y={80} rot={90} len={30} />
        <text x={36} y={99} fontSize="12" textAnchor="end" fill="var(--text)">E</text>
        <text x={62} y={82} fontSize="14" fill="var(--pole-n)">+</text>
        <Wire pts={[[50, 80], [50, 35], [90, 35]]} />
        <Sym kind={s.closed ? 'ON' : 'S'} x={90} y={35} len={50} />
        <text x={115} y={18} fontSize="12" textAnchor="middle" fill="var(--text)">스위치 S</text>
        <Wire pts={[[140, 35], [170, 35]]} />
        <Sym kind="D" x={170} y={35} len={50} color={s.on ? 'var(--flow)' : 'currentColor'} width={s.on ? 3 : 1.6} />
        <text x={168} y={24} fontSize="12" textAnchor="end" fill="var(--muted)">A</text>
        <text x={222} y={24} fontSize="12" fill="var(--muted)">K</text>
        <path d="M202 35L212 56L212 68" fill="none" stroke={s.gate ? 'var(--accent)' : 'currentColor'} strokeWidth={s.gate ? 2.6 : 1.5} />
        <text x={212} y={82} fontSize="12" textAnchor="middle" fill={s.gate ? 'var(--accent)' : 'var(--muted)'}>G</text>
        {s.gate && <><Arrow x1={228} y1={72} x2={228} y2={48} color="var(--accent)" width={2.4} /><text x={236} y={64} fontSize="12" fill="var(--accent)">펄스</text></>}
        <Wire pts={[[220, 35], [300, 35], [300, 60]]} />
        <Sym kind="R" x={300} y={60} rot={90} len={60} />
        <text x={314} y={94} fontSize="12" fill="var(--text)">R</text>
        <Wire pts={[[300, 120], [300, 140], [50, 140], [50, 110]]} />
        {s.on && <><Flow d={LOOP} at={clock.t * 60} /><Arrow x1={200} y1={153} x2={150} y2={153} color="var(--flow)" width={2.6} /><text x={142} y={157} fontSize="12" textAnchor="end" fill="var(--flow)">i</text></>}
        <text x={350} y={171} fontSize="12" textAnchor="end" fill={s.on ? 'var(--flow)' : 'var(--muted)'} fontWeight={700}>{s.on ? '켜짐' : '꺼짐'}</text>
      </svg>
      <svg className="viz-svg" viewBox="0 0 360 140" role="img" aria-label="게이트 전류, 애노드 전류, 애노드와 캐소드 사이 전압의 때에 따른 변화">
        <rect x={12 + OPEN[0] * 336} y={2} width={(OPEN[1] - OPEN[0]) * 336} height={120} fill="var(--muted)" opacity={0.14} />
        {rows.map((r) => {
          const sc = makeScale({ x0: 12, x1: 348, y0: r.y + 16, y1: r.y + 36 }, [0, 1], [0, 1]);
          return (
            <g key={r.name}>
              <line x1={12} y1={sc.y(0)} x2={348} y2={sc.y(0)} stroke="var(--line)" />
              <path d={sc.path(r.f, 0, 1, 500)} fill="none" stroke={r.color} strokeWidth={2.2} />
              <text x={14} y={r.y + 10} fontSize="12" fill={r.color}>{svgSub(r.name)}</text>
            </g>
          );
        })}
        {rows.map((r) => <line key={r.name} x1={12 + u * 336} y1={r.y + 15} x2={12 + u * 336} y2={r.y + 37} stroke="var(--text)" strokeDasharray="3 3" />)}
        <text x={12 + GATE[0] * 336} y={136} fontSize="12" textAnchor="middle" fill="var(--muted)">펄스</text>
        <text x={12 + ((OPEN[0] + OPEN[1]) / 2) * 336} y={136} fontSize="12" textAnchor="middle" fill="var(--muted)">S 열림</text>
      </svg>
      <div className="fig-body"><p className="fig-note" aria-live="polite">{text}</p></div>
    </>
  );
}

/** 게이트는 켜기만 하고, 끄려면 전류를 끊어야 한다는 것을 알게 된다 */
export default function ThyristorSwitch() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  const [gate, setGate] = useState<'yes' | 'no'>('yes');
  return (
    <FigFrame title="사이리스터의 켜짐과 꺼짐" host={host}>
      {() => (
        <>
          <Run clock={clock} pulse={gate === 'yes'} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)}%`} label="때" />
            <Seg label="게이트 펄스" options={[{ value: 'yes', label: '준다' }, { value: 'no', label: '주지 않는다' }]} value={gate} onChange={setGate} />
          </div>
        </>
      )}
    </FigFrame>
  );
}
