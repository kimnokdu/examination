import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { picofarad, SPECS, type CapacitorShape, type Size } from './capacitance.math';

const SHAPES = [{ value: 'plates', label: '평행판' }, { value: 'spheres', label: '동심구' }, { value: 'coax', label: '동축' }, { value: 'wires', label: '두 전선' }] as const;
const short = (v: number) => String(Number(v.toPrecision(3)));
const show = (s: Size) => (v: number) => `${Number(v.toFixed(2))} ${s.unit}`;
const starts = (shape: CapacitorShape) => ({ shape, x: SPECS[shape].first.start, y: SPECS[shape].second.start });

/** 치수를 바꾸면 정전용량이 어떤 곡선을 따라 바뀌는지. 전압이나 전하는 어디에도 들어가지 않는다 */
export default function CapacitanceCalc() {
  const [{ shape, x, y }, set] = useState(starts('plates'));
  const spec = SPECS[shape];
  const { first, second } = spec;
  const s = makeScale({ x0: 48, x1: 346, y0: 30, y1: 210 }, [second.min, second.max], [0, spec.top]);
  const c = picofarad(shape, x, y);
  const base = picofarad(shape, first.start, second.start);
  return (
    <FigFrame title="치수와 정전용량">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 248" role="img" aria-label={`${second.name}에 따른 정전용량 그래프`}>
            <Axes s={s} xTicks={spec.across} yTicks={spec.ticks} xLabel={`${second.name} [${second.unit}]`} yLabel={`C [${spec.unit}]`} />
            <path d={s.path((v) => picofarad(shape, first.start, v))} fill="none" stroke="var(--muted)" strokeWidth={1.6} strokeDasharray="5 4" />
            <path d={s.path((v) => picofarad(shape, x, v))} fill="none" stroke="var(--accent)" strokeWidth={2.5} />
            <circle cx={s.x(y)} cy={s.y(c)} r={5} fill="var(--accent)" />
            <text x={346} y={20} textAnchor="end" fontSize="14">{`C = ${short(c)} ${spec.unit}`}</text>
          </svg>
          <Seg label="모양" options={SHAPES} value={shape} onChange={(v) => set(starts(v))} />
          <Slider label={first.name} min={first.min} max={first.max} step={first.step} value={x} onChange={(v) => set({ shape, x: v, y })} format={show(first)} />
          <Slider label={second.name} min={second.min} max={second.max} step={second.step} value={y} onChange={(v) => set({ shape, x, y: v })} format={show(second)} />
          <p className="fig-note">처음 값({show(first)(first.start)}, {show(second)(second.start)})의 {short(base)} {spec.unit}에 견주어 {(c / base).toFixed(2)}배다.{x !== first.start && ` 점선은 ${first.name} = ${show(first)(first.start)}일 때의 곡선이다.`}{shape === 'wires' && ' 본문의 식 그대로이고, d가 a보다 훨씬 클 때의 어림이다.'}</p>
        </div>
      )}
    </FigFrame>
  );
}
