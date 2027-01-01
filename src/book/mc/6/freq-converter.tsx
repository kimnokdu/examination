import { useMemo, useRef, useState } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Waves, type Wave } from '../../../motion/Waves';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus, polar } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { ratio } from './three-phase.math';

/** 시간 막대 한 바퀴에 지나가는 전원의 주기 수 */
const TURNS = 4;
const [CX, CY, R] = [180, 82, 52];

function Machine({ n, clock }: { n: number; clock: Clock }) {
  useTime(clock);
  const turn = clock.phase * TURNS * 360;
  const at = (r: number, d: number) => polar(CX, CY, r, d);
  const field = ratio(n) * turn;
  const [tx, ty] = at(40, field);
  const [bx, by] = at(-40, field);
  return (
    <svg className="viz-svg" viewBox="0 0 360 164" role="img" aria-label="도는 회전자와 공간에서 도는 자계, 서 있는 브러시 셋">
      <circle cx={CX} cy={CY} r={R} fill="var(--m-iron)" fillOpacity={0.15} stroke="var(--muted)" strokeWidth={2} />
      {Array.from({ length: 12 }, (_, k) => { const [x, y] = at(R - 5, k * 30 - n * turn); return <circle key={k} cx={x} cy={y} r={k ? 2.6 : 5} fill={k ? 'var(--m-copper)' : 'var(--ph-a)'} />; })}
      <Arrow x1={bx} y1={by} x2={tx} y2={ty} color="var(--accent)" width={4} head={13} />
      {[0, 120, 240].map((d, k) => { const [x, y] = at(R + 9, d); return <g key={d} transform={`translate(${x} ${y}) rotate(${-d})`}><rect x={-7} y={-5} width={14} height={10} fill={k ? 'var(--surface)' : 'var(--flow)'} stroke="var(--flow)" strokeWidth={1.8} /></g>; })}
      <Txt x={CX + R + 24} y={CY + 4} anchor="start" color="var(--flow)">파형을 잰 브러시</Txt>
      <Txt x={104} y={30} anchor="end" color="var(--accent)">자계(화살표)</Txt>
      <Txt x={104} y={142} anchor="end" color="var(--ph-a)">회전자의 한 점</Txt>
    </svg>
  );
}

/** 회전자를 돌리면 브러시에 나타나는 전압의 주파수가 바뀐다. 크기는 그대로다 */
export default function FreqConverter() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  const [n, setN] = useState(0.75);
  const waves = useMemo<Wave[]>(() => [
    { label: '슬립링(전원)', color: 'var(--muted)', f: (w) => Math.cos(w), dash: true },
    { label: '정류자 브러시', color: 'var(--flow)', f: (w) => Math.cos(ratio(n) * w) },
  ], [n]);
  const f2 = Math.abs(ratio(n)) * 60;
  return (
    <FigFrame title="정류자형 주파수 변환기" host={host}>
      {() => (
        <div className="fig-body">
          <p className="legend-row"><span>전원<output>60 Hz</output></span><span>브러시<output>{f2} Hz{n === 1 ? '(직류)' : n > 1 ? ', 상회전 반대' : ''}</output></span></p>
          <Machine n={n} clock={clock} />
          <Waves clock={clock} waves={waves} turns={TURNS} ticks={[]} height={110} label="슬립링과 정류자 브러시의 전압 파형" />
          <TimeBar clock={clock} format={(q) => `${(q * TURNS).toFixed(1)}주기`} label="지나간 전원의 주기" />
          <Slider label="돌리는 속도" min={-1} max={2} step={0.25} value={n} onChange={setN} format={(v) => `${minus(v.toFixed(2))}배`} />
          <p className="fig-note">속도는 동기속도의 몇 배인지 적었다. 회전자에서 본 자계의 반대쪽(시계 방향)으로 돌리면 +, 같은 쪽이면 −다. 실제보다 아주 느리게 보였다.</p>
        </div>
      )}
    </FigFrame>
  );
}
