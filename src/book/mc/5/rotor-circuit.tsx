import { useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { Round, Sym, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { num, rotor, type RotorView } from './induction.math';

const [LEFT, RIGHT, TOP, BOTTOM] = [36, 318, 48, 150];
const LOOP = `M${LEFT} 85V${TOP}H${RIGHT}V${BOTTOM}H${LEFT}V113`;

function Dots({ clock, rate }: { clock: Clock; rate: number }) {
  const t = useTime(clock);
  return <Flow d={LOOP} at={9 * Math.sin((2 * Math.PI * rate * t) / clock.period)} gap={18} r={2.2} />;
}

/** 2차 회로를 s로 나누면 주파수가 f1 인 회로가 되고 전류는 그대로다 */
export default function RotorCircuit() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(2, host);
  const [s, setS] = useState(0.2);
  const [view, setView] = useState<RotorView>('real');
  const c = rotor(s, view);
  const part = (kind: 'R' | 'L', x: number, name: string, ohm: number) => (
    <g>
      <rect x={x - 24} y={TOP - 9} width={48} height={18} fill="var(--surface)" />
      <Sym kind={kind} x={x - 24} y={TOP} len={48} />
      <text x={x} y={28} fontSize="13" textAnchor="middle">{svgSub(name)}</text>
      <text x={x} y={72} fontSize="12" textAnchor="middle" fill="var(--accent)">{`${num(ohm)} Ω`}</text>
    </g>
  );
  return (
    <FigFrame title="돌고 있는 2차 회로(1상)" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 200" role="img" aria-label="2차 1상의 회로: 유도 전압, 저항, 누설리액턴스를 한 고리로 이어 단락했다">
            <Wire pts={[[LEFT, 85], [LEFT, TOP], [RIGHT, TOP], [RIGHT, BOTTOM], [LEFT, BOTTOM], [LEFT, 113]]} />
            <Dots clock={clock} rate={view === 'real' ? s : 1} />
            <Round x={LEFT} y={99} mark="~" />
            {part('R', 118, view === 'divided' ? 'r_2/s' : 'r_2', c.Rs)}
            {part('L', 224, view === 'real' ? 'sx_2' : 'x_2', c.X)}
            {view === 'split' && (s < 1 ? (
              <g>
                <rect x={RIGHT - 9} y={75} width={18} height={50} fill="var(--surface)" />
                <Sym kind="R" x={RIGHT} y={75} len={50} rot={90} />
                <text x={RIGHT - 14} y={97} fontSize="13" textAnchor="end">R</text>
                <text x={RIGHT - 14} y={115} fontSize="12" textAnchor="end" fill="var(--accent)">{`${num(c.R)} Ω`}</text>
              </g>
            ) : <text x={RIGHT - 10} y={104} fontSize="12" textAnchor="end" fill="var(--accent)">R = 0 Ω</text>)}
            <text x={LEFT + 22} y={96} fontSize="13">{svgSub(`${view === 'real' ? 'sE_2' : 'E_2'} = ${num(c.E)} V`)}</text>
            <text x={LEFT + 22} y={115} fontSize="12" fill="var(--muted)">{`주파수 ${num(c.f)} Hz`}</text>
            <text x={177} y={175} fontSize="13" textAnchor="middle" fill="var(--flow)">{svgSub(`I_2 = ${num(c.I)} A`)}</text>
            <text x={177} y={194} fontSize="12" textAnchor="middle">{svgSub(`전압보다 ${c.theta.toFixed(1)}° 늦다`)}</text>
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="전원의 위상" />
            <Seg label="회로의 꼴" options={[{ value: 'real', label: '실제 2차' }, { value: 'divided', label: 's로 나눔' }, { value: 'split', label: '저항을 둘로' }]} value={view} onChange={setView} />
            <Slider label="슬립 s" min={0.01} max={1} step={0.01} value={s} onChange={setS} format={(v) => v.toFixed(2)} />
            <p className="fig-note">{view === 'real' ? '점이 흔들리는 빠르기가 2차 주파수다. 슬립을 줄이면 느려진다.' : view === 'divided' ? '전압, 저항, 리액턴스를 모두 s로 나누었다. 점은 전원과 같은 빠르기로 흔들리지만 전류의 크기와 늦은 각은 그대로다.' : 'r₂/s 를 실제 저항 r₂ 와 나머지 R 로 갈랐다. R 은 실제로 달린 저항이 아니다.'} 실제보다 120배 느리다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
