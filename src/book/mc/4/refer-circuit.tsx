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
import { AT, circuitAt, copperLoss, num, type View } from './refer-circuit.math';

const [SRC, LOAD, TOP, BOTTOM] = [28, 340, 46, 150];
function Dots({ clock, tx, merged }: { clock: Clock; tx: number; merged: boolean }) {
  useTime(clock);
  const at = 9 * Math.sin(clock.phase * 2 * Math.PI);
  if (merged) return <Flow d={`M${SRC} 84V${TOP}H${LOAD}V${BOTTOM}H${SRC}V112`} at={at} gap={18} r={2.2} />;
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
  const c = circuitAt(view, tx);
  const merged = c.merged !== null;
  const [p1, p2] = copperLoss(view);
  const sides = merged ? [{ from: SRC, to: LOAD, i: c.currents[0] }] : [{ from: SRC, to: tx - 8, i: c.currents[0] }, { from: tx + 8, to: LOAD, i: c.currents[1] }];
  return (
    <FigFrame title="등가회로를 한쪽으로 옮기기" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 200" role="img" aria-label={merged ? '변압기 기호를 없애고 한 고리로 이은 환산 회로' : '전원, 1차 저항과 누설리액턴스, 변압기, 2차 저항과 누설리액턴스, 부하를 차례로 놓은 회로'}>
            {merged ? (
              <>
                <Wire pts={[[SRC, TOP], [LOAD, TOP], [LOAD, BOTTOM], [SRC, BOTTOM], [SRC, 112]]} />
                <Wire pts={[[SRC, 84], [SRC, TOP]]} />
              </>
            ) : (
              <>
                <Wire pts={[[SRC, TOP], [tx - 8, TOP]]} />
                <Wire pts={[[tx + 8, TOP], [LOAD, TOP], [LOAD, BOTTOM], [tx + 8, BOTTOM]]} />
                <Wire pts={[[tx - 8, BOTTOM], [SRC, BOTTOM], [SRC, 112]]} />
                <Wire pts={[[SRC, 84], [SRC, TOP]]} />
              </>
            )}
            <Dots clock={clock} tx={tx} merged={merged} />
            <Round x={SRC} y={98} mark="~" />
            {c.parts.map((p) => (
              <g key={p.key}>
                <Sym kind={p.key[0] === 'r' ? 'R' : 'L'} x={p.x - 20} y={TOP} len={40} />
                <text x={p.x} y={22} fontSize="13" textAnchor="middle">{svgSub(p.name)}</text>
                <text x={p.x} y={70} fontSize="12" textAnchor="middle" fill="var(--accent)">{`${num(p.ohm)} Ω`}</text>
              </g>
            ))}
            <Sym kind="R" x={LOAD} y={68} len={60} rot={90} />
            {!merged && [-8, 8].map((d, k) => (
              <g key={d}>
                <rect x={tx + d - 5} y={82} width={10} height={32} fill="var(--surface)" />
                <path d={`M${tx + d} ${TOP}V82M${tx + d} 114V${BOTTOM}${[0, 1, 2, 3].map((n) => `M${tx + d} ${82 + 8 * n}A4 4 0 0 ${k ? 0 : 1} ${tx + d} ${90 + 8 * n}`).join('')}`} fill="none" stroke="var(--m-copper)" strokeWidth={1.8} />
              </g>
            ))}
            {!merged && <text x={tx} y={168} fontSize="12" textAnchor="middle" fill="var(--m-copper)">10 : 1</text>}
            {sides.map((s, k) => (s.to - s.from < 100 ? null
              : <text key={k} x={(s.from + s.to) / 2} y={112} fontSize="12" textAnchor="middle" fill="var(--flow)">{`전류 ${num(s.i)} A`}</text>))}
            <text x={10} y={190} fontSize="12">{`전원 ${c.source.name} ${c.source.volt} V`}</text>
            <text x={352} y={190} fontSize="12" textAnchor="end">{`부하 ${c.load.name} ${num(c.load.ohm)} Ω`}</text>
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="전류의 위상" />
            <Seg label="환산" options={[{ value: 'real', label: '그대로' }, { value: 'primary', label: '1차로 환산' }, { value: 'secondary', label: '2차로 환산' }]} value={view} onChange={setView} />
            <p className="fig-note" aria-live="polite">{view === 'real' ? '변압기 양쪽의 전류가 10배 다르다. 점은 방향만 나타내고 빠르기는 크기와 상관없다.'
              : view === 'primary' ? '변압기를 부하 쪽 끝까지 밀어 없앴다. 지나온 2차 쪽의 값이 100배가 되어 모두 1차에서 본 값이고, 고리는 하나다.'
              : '변압기를 전원 쪽 끝까지 밀어 없앴다. 지나온 1차 쪽의 임피던스는 100분의 1, 전압은 10분의 1이 되어 모두 2차에서 본 값이다.'} 동손은 r<sub>1</sub> 쪽 {num(p1)} W, r<sub>2</sub> 쪽 {num(p2)} W로 옮겨도 그대로다. 여자 가지는 뺐다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
