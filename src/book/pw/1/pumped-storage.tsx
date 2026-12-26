import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Flow } from '../../../motion/Flow';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { generating, load, PUMP, pumpedDay, pumping, upperLevel } from './turbine.math';

const WATER = 'var(--pole-s)';
const S = makeScale({ x0: 34, x1: 348, y0: 20, y1: 116 }, [0, 24], [0, 120]);
const CURVE = S.path(load);
const hours = (a: number, b: number) => Array.from({ length: 21 }, (_, i) => a + ((b - a) * i) / 20);
/** 부하 곡선과 곡선에서 delta 만큼 떨어진 선 사이 */
const band = (a: number, b: number, delta: number) => {
  const t = hours(a, b);
  return `M${t.map((h) => `${S.x(h)} ${S.y(load(h))}`).join(' L')} L${[...t].reverse().map((h) => `${S.x(h)} ${S.y(load(h) + delta)}`).join(' L')} Z`;
};
const PIPE = 'M100 52 L232 108';

function Scene({ clock, eta }: { clock: Clock; eta: number }) {
  useTime(clock);
  const h = clock.phase * 24;
  const up = upperLevel(h);
  const pump = pumping(h);
  const gen = generating(h);
  const day = pumpedDay(eta);
  const upper = 46 * (0.08 + 0.84 * up);
  const lower = 34 * (0.92 - 0.6 * up);
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 140" role="img" aria-label={pump ? '양수 중' : gen ? '발전 중' : '대기 중'}>
        <rect x={16} y={66 - upper} width={84} height={upper} fill={WATER} opacity={0.6} stroke="none" />
        <path d="M14 18 V68 H102 V18" fill="none" stroke="var(--text)" strokeWidth={1.5} />
        <rect x={250} y={132 - lower} width={94} height={lower} fill={WATER} opacity={0.6} stroke="none" />
        <path d="M248 94 V134 H346 V94" fill="none" stroke="var(--text)" strokeWidth={1.5} />
        <path d={PIPE} stroke={WATER} strokeWidth={10} opacity={0.3} fill="none" />
        {(pump || gen) && <Flow d={PIPE} at={(gen ? 1 : -1) * clock.t * 60} color={WATER} r={3.5} />}
        <circle cx={240} cy={112} r={11} fill="var(--m-steel)" stroke="var(--text)" strokeWidth={1.5} />
        <text x={58} y={82} fontSize="12" textAnchor="middle">상부 저수지</text>
        <text x={296} y={86} fontSize="12" textAnchor="middle">하부 저수지</text>
        <text x={232} y={136} fontSize="12" textAnchor="end">펌프 겸 수차</text>
        <text x={170} y={40} fontSize="14">{`${Math.floor(h)}시 ${pump ? '양수' : gen ? '발전' : '대기'}`}</text>
      </svg>
      <svg className="viz-svg" viewBox="0 0 360 146" role="img" aria-label="하루의 부하 곡선. 밤의 골짜기를 양수로 메우고 낮의 봉우리를 발전으로 깎는다">
        <Axes s={S} xTicks={[0, 6, 12, 18, 24]} yLabel="부하(눈금 값)" xLabel="시각 [시]" />
        <path d={band(PUMP.hours[0], PUMP.hours[1], PUMP.power)} fill="var(--ph-c)" opacity={0.55} stroke="none" />
        {PUMP.generate.map(([a, b]) => <path key={a} d={band(a, b, -day.power)} fill="var(--ph-a)" opacity={0.65} stroke="none" />)}
        <path d={CURVE} fill="none" stroke="var(--text)" strokeWidth={2} />
        <path d={`M${S.x(h)} 20 V116`} stroke="var(--text)" strokeWidth={1.2} strokeDasharray="4 3" fill="none" />
      </svg>
    </>
  );
}

/** 밤에 남는 전력으로 물을 올려 낮의 봉우리를 깎는다. 돌려받는 것은 쓴 것보다 적다 */
export default function PumpedStorage() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  const [eta, setEta] = useState(0.75);
  const day = pumpedDay(eta);
  const used = Math.round(day.used);
  const made = Math.round(day.made);
  return (
    <FigFrame title="양수발전의 하루" host={host}>
      {() => (
        <div className="fig-body">
          <Scene clock={clock} eta={eta} />
          <p className="legend-row">
            <span><i style={{ background: 'var(--ph-c)' }} />양수에 쓴 전력량 <output>{used}</output></span>
            <span><i style={{ background: 'var(--ph-a)' }} />발전한 전력량 <output>{made}</output></span>
            <span>손실 <output>{used - made}</output></span>
          </p>
          <TimeBar clock={clock} format={(q) => `${Math.floor(q * 24)}시`} label="시각" />
          <Slider label="종합효율" min={0.6} max={0.85} step={0.01} value={eta} onChange={setEta} format={(v) => `${Math.round(v * 100)}%`} />
        </div>
      )}
    </FigFrame>
  );
}
