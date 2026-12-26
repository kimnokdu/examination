import { useId, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { db, response, toPoint, type Element } from './freq.math';
import { pathOf, plane, PlaneAxes } from './parts/splane';

const BOX = { x0: 10, x1: 350, y0: 6, y1: 142 };
const VIEW: Record<Element, { re: [number, number]; im: [number, number]; name: string }> = {
  lag1: { re: [-0.6, 2.4], im: [-1.25, 0.25], name: '2/(1+s)' },
  integ: { re: [-2, 2], im: [-2.6, 0.4], name: '1/s' },
  lag2: { re: [-2, 2], im: [-2.3, 0.4], name: '1/(s²+0.5s+1)' },
  dead: { re: [-1.4, 1.4], im: [-1.25, 1.25], name: 'e^(−s)' },
};
/** ω 는 10^-1 에서 10^1 까지를 막대 한 바퀴에 훑는다 */
const omega = (phase: number) => 10 ** (-1 + 2 * phase);
const ALL = Array.from({ length: 600 }, (_, i) => 10 ** (-3 + (6 * i) / 599));
/** 흐리게 깔 전체 궤적. 부동작은 원 위를 끝없이 도니 한 바퀴만 그린다 */
const ONCE = Array.from({ length: 121 }, (_, i) => (2 * Math.PI * i) / 120);
const show = (w: number) => (w < 1 ? w.toFixed(2) : w.toFixed(1));

/** ω 가 바뀌면 벡터궤적의 한 점이 옮겨 가고, 그 점의 길이와 각을 따로 적은 것이 보드선도라는 것을 알게 된다 */
export default function LocusBode() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  useTime(clock);
  const [el, setEl] = useState<Element>('lag1');
  const id = useId().replace(/:/g, '');
  const v = VIEW[el];
  const P = plane(BOX, v.re, v.im);
  const w = omega(clock.phase);
  const g = response(el, w);
  const z = toPoint(g);
  const outside = z.im < v.im[0] - 0.05;
  const passed = [...ALL.filter((u) => u < w), w];
  const low = el === 'dead' ? -600 : -180;
  const x = (u: number) => Math.log10(u);
  const gs = makeScale({ x0: 40, x1: 346, y0: 16, y1: 86 }, [-1, 1], [-40, 20]);
  const ps = makeScale({ x0: 40, x1: 346, y0: 106, y1: 156 }, [-1, 1], [low, 0]);
  const curve = (s: typeof gs, f: (u: number) => number) => s.path((q) => f(10 ** q), -1, 1, 200);
  return (
    <FigFrame title="벡터궤적과 보드선도" host={host}>
      {() => (
        <div className="fig-body">
          <p className="legend-row" aria-live="off">
            <span>ω<output>{show(w)} rad/s</output></span>
            <span>크기<output>{g.mag.toFixed(2)}</output></span>
            <span>위상<output>{minus(g.deg.toFixed(0))}°</output></span>
          </p>
          <svg className="viz-svg" viewBox="0 0 360 148" role="img" aria-label={`${v.name} 의 벡터궤적. ω 에 해당하는 점까지의 화살표`}>
            <clipPath id={id}><rect x={BOX.x0} y={BOX.y0} width={BOX.x1 - BOX.x0} height={BOX.y1 - BOX.y0} /></clipPath>
            <PlaneAxes p={P} />
            <g clipPath={`url(#${id})`}>
              <path d={pathOf(P, (el === 'dead' ? ONCE : ALL).map((u) => toPoint(response(el, u))))} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 4" />
              <path d={pathOf(P, passed.map((u) => toPoint(response(el, u))))} fill="none" stroke="var(--ph-a)" strokeWidth={2.6} />
              <Arrow x1={P.x(0)} y1={P.y(0)} x2={P.x(z.re)} y2={P.y(z.im)} color="var(--text)" />
              <circle cx={P.x(z.re)} cy={P.y(z.im)} r={4.5} fill="var(--ph-a)" stroke="var(--surface)" strokeWidth={1.5} />
            </g>
            {outside && (
              <g>
                <polygon points={`${P.x(z.re)},${BOX.y1 + 4} ${P.x(z.re) - 7},${BOX.y1 - 8} ${P.x(z.re) + 7},${BOX.y1 - 8}`} fill="var(--ph-a)" />
                <text x={P.x(z.re) + 12} y={BOX.y1 - 2} fontSize="12" fill="var(--text)">그림 아래로 벗어남</text>
              </g>
            )}
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 190" role="img" aria-label="같은 요소의 보드선도. 위는 이득, 아래는 위상">
            <Axes s={gs} yTicks={[-40, -20, 0, 20]} yLabel="이득 (dB)" />
            <line x1={40} y1={gs.y(0)} x2={346} y2={gs.y(0)} stroke="var(--muted)" />
            <Axes s={ps} xTicks={[-1, 0, 1]} yTicks={[low, 0]} yLabel="위상 (°)" xLabel="ω (rad/s)" fmtX={(q) => String(10 ** q)} />
            <path d={curve(gs, (u) => db(response(el, u).mag))} fill="none" stroke="var(--ph-a)" strokeWidth={2.4} />
            <path d={curve(ps, (u) => response(el, u).deg)} fill="none" stroke="var(--ph-a)" strokeWidth={2.4} />
            {[[16, 86], [106, 156]].map(([a, b]) => <line key={a} x1={gs.x(x(w))} y1={a} x2={gs.x(x(w))} y2={b} stroke="var(--muted)" strokeDasharray="3 3" />)}
            <circle cx={gs.x(x(w))} cy={gs.y(Math.max(-40, Math.min(20, db(g.mag))))} r={4.5} fill="var(--ph-a)" stroke="var(--surface)" strokeWidth={1.5} />
            <circle cx={ps.x(x(w))} cy={ps.y(Math.max(low, g.deg))} r={4.5} fill="var(--ph-a)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <TimeBar clock={clock} format={(q) => `ω ${show(omega(q))}`} label="각주파수" />
          <Seg label="요소" options={[{ value: 'lag1', label: '1차 지연' }, { value: 'integ', label: '적분' }, { value: 'lag2', label: '2차 지연' }, { value: 'dead', label: '부동작' }]} value={el} onChange={setEl} />
          <p className="fig-note">{`G(s) = ${v.name}. ${outside ? '지금은 크기가 커서 화살표의 끝이 그림 아래로 벗어났다. 크기는 위의 수로 본다.' : '굵은 선은 지금까지 지나온 ω의 몫이다. 화살표의 길이가 크기, 실수축에서 잰 각이 위상이다.'}`}</p>
        </div>
      )}
    </FigFrame>
  );
}
