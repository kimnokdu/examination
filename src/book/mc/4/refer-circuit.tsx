import { useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { useEase } from '../../../motion/useEase';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { Round, Sym, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { circuitValues, copperLoss, type View } from './refer-circuit.math';

const [SRC, LOAD, TOP, BOTTOM] = [28, 340, 46, 150];
/** 변압기 기호가 서는 자리: 가운데, 부하 앞(1차로 환산), 전원 뒤(2차로 환산) */
const AT: Record<View, number> = { real: 185, primary: 315, secondary: 55 };
const num = (x: number) => String(Number(x.toFixed(x < 1 ? 2 : x < 10 ? 1 : 0)));

function Dots({ clock, tx }: { clock: Clock; tx: number }) {
  useTime(clock);
  const at = 9 * Math.sin(clock.phase * 2 * Math.PI);
  return (
    <>
      <Flow d={`M${SRC} 84V${TOP}H${tx - 8}V${BOTTOM}H${SRC}V112`} at={at} gap={18} r={2.2} />
      <Flow d={`M${tx + 8} ${TOP}H${LOAD}V${BOTTOM}H${tx + 8}Z`} at={at} gap={18} r={2.2} />
    </>
  );
}

/** 변압기 기호를 옮기면 지나간 소자의 값이 a² 배로 바뀌고 동손은 그대로다 */
export default function ReferCircuit() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(3, host);
  const [view, setView] = useState<View>('real');
  const [tx] = useEase([AT[view]], 700);
  const v = circuitValues(view);
  const [p1, p2] = copperLoss(view);
  const star = (side: 1 | 2) => ((side === 2 && view === 'primary') || (side === 1 && view === 'secondary') ? '′' : '');
  const parts = [
    { x: 92, kind: 'R', name: `r_1${star(1)}`, value: `${num(v.r1)} Ω` },
    { x: 142, kind: 'L', name: `x_1${star(1)}`, value: `${num(v.x1)} Ω` },
    { x: 228, kind: 'R', name: `r_2${star(2)}`, value: `${num(v.r2)} Ω` },
    { x: 278, kind: 'R', name: `x_2${star(2)}`, value: `${num(v.x2)} Ω`, coil: true },
  ];
  const sides = [{ from: SRC, to: tx - 8, i: v.i1 }, { from: tx + 8, to: LOAD, i: v.i2 }];
  return (
    <FigFrame title="등가회로를 한쪽으로 옮기기" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 200" role="img" aria-label="전원, 1차 저항과 누설리액턴스, 변압기, 2차 저항과 누설리액턴스, 부하를 한 줄로 이은 회로">
            <Wire pts={[[SRC, TOP], [tx - 8, TOP]]} />
            <Wire pts={[[tx + 8, TOP], [LOAD, TOP], [LOAD, BOTTOM], [tx + 8, BOTTOM]]} />
            <Wire pts={[[tx - 8, BOTTOM], [SRC, BOTTOM], [SRC, 112]]} />
            <Wire pts={[[SRC, 84], [SRC, TOP]]} />
            <Dots clock={clock} tx={tx} />
            <Round x={SRC} y={98} mark="~" />
            {parts.map((p) => (
              <g key={p.x}>
                <Sym kind={p.coil || p.kind === 'L' ? 'L' : 'R'} x={p.x - 20} y={TOP} len={40} />
                <text x={p.x} y={22} fontSize="13" textAnchor="middle">{svgSub(p.name)}</text>
                <text x={p.x} y={70} fontSize="12" textAnchor="middle" fill="var(--accent)">{p.value}</text>
              </g>
            ))}
            <Sym kind="R" x={LOAD} y={68} len={60} rot={90} />
            {[-8, 8].map((d, k) => (
              <g key={d}>
                <rect x={tx + d - 5} y={82} width={10} height={32} fill="var(--surface)" />
                <path d={`M${tx + d} ${TOP}V82M${tx + d} 114V${BOTTOM}${[0, 1, 2, 3].map((n) => `M${tx + d} ${82 + 8 * n}A4 4 0 0 ${k ? 0 : 1} ${tx + d} ${90 + 8 * n}`).join('')}`} fill="none" stroke="var(--m-copper)" strokeWidth={1.8} />
              </g>
            ))}
            <text x={tx} y={168} fontSize="12" textAnchor="middle" fill="var(--m-copper)">10 : 1</text>
            {sides.map((s, k) => (s.to - s.from < 100 ? null
              : <text key={k} x={(s.from + s.to) / 2} y={112} fontSize="12" textAnchor="middle" fill="var(--flow)">{`전류 ${num(s.i)} A`}</text>))}
            <text x={10} y={190} fontSize="12">{`${view === 'secondary' ? 'V₁′' : 'V₁'} ${view === 'secondary' ? v.v1.toFixed(1) : v.v1.toFixed(0)} V`}</text>
            <text x={352} y={190} fontSize="12" textAnchor="end">{`부하 ${view === 'primary' ? 'a²R' : 'R'} ${num(v.load)} Ω`}</text>
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="전류의 위상" />
            <Seg label="환산" options={[{ value: 'real', label: '그대로' }, { value: 'primary', label: '1차로 환산' }, { value: 'secondary', label: '2차로 환산' }]} value={view} onChange={setView} />
            <p className="fig-note" aria-live="polite">{view === 'real' ? '변압기 양쪽의 전류가 10배 다르다. 점은 방향만 나타내고 빠르기는 크기와 상관없다.'
              : view === 'primary' ? '변압기를 부하 앞까지 옮겼다. 지나온 2차 쪽의 저항과 리액턴스가 100배가 되고 전류는 10분의 1이 된다. 변압기와 부하를 묶어 보면 400 Ω 부하다.'
              : '변압기를 전원 뒤까지 옮겼다. 지나온 1차 쪽의 저항과 리액턴스가 100분의 1이 되고 전류는 10배가 된다. 전원과 변압기를 묶어 보면 203.1 V 전원이다.'} 동손은 r<sub>1</sub> 쪽 {num(p1)} W, r<sub>2</sub> 쪽 {num(p2)} W로 옮겨도 그대로다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
