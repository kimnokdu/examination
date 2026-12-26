import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { HOURS, load, summary, total } from './demand.math';

const BOX = { x0: 34, x1: 344, y0: 22, y1: 182 };
const one = (v: number) => String(Math.round(v * 10) / 10);
const pct = (v: number) => (v * 100).toFixed(1);

/** 두 수용가의 최대가 어긋나거나 하루가 평평해지면 합성 최대, 부등률, 부하율, 수용률이 어떻게 달라지는지 알게 된다 */
export default function DemandRatios() {
  const [shift, setShift] = useState(3);
  const [swing, setSwing] = useState(4);
  const s = summary(swing, shift);
  const sc = makeScale(BOX, [0, 24], [0, 140]);
  const path = (f: (h: number) => number) => HOURS.map((h) => `${h ? 'L' : 'M'}${sc.x(h).toFixed(1)} ${sc.y(f(h)).toFixed(1)}`).join('');
  const topAt = HOURS.slice(0, 24).find((h) => total(h, swing, shift) > s.combined - 1e-9)!;
  return (
    <FigFrame title="두 수용가의 하루 부하">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 214" role="img" aria-label="수용가 A와 B의 하루 부하 곡선과 둘을 합한 곡선">
            <Axes s={sc} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 40, 80, 120]} xLabel="시각 [h]" yLabel="부하 [kW]" />
            <line x1={BOX.x0} y1={sc.y(s.average)} x2={BOX.x1} y2={sc.y(s.average)} stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="6 4" />
            <path d={path((h) => load(0, h, swing, shift))} fill="none" stroke="var(--ph-b)" strokeWidth={1.8} />
            <path d={path((h) => load(1, h, swing, shift))} fill="none" stroke="var(--ph-c)" strokeWidth={1.8} strokeDasharray="5 3" />
            <path d={path((h) => total(h, swing, shift))} fill="none" stroke="var(--text)" strokeWidth={3} />
            <circle cx={sc.x(topAt)} cy={sc.y(s.combined)} r={4.5} fill="var(--text)" />
          </svg>
          <p className="legend-row">
            <span><i style={{ background: 'var(--ph-b)' }} />A</span>
            <span><i className="dash" style={{ background: 'var(--ph-c)' }} />B</span>
            <span><i style={{ background: 'var(--text)' }} />합(점은 합성 최대)</span>
            <span><i className="dash" style={{ background: 'var(--muted)' }} />합의 평균 {one(s.average)} kW</span>
          </p>
          <Slider label="B의 최대가 늦은 시간" min={0} max={6} step={1} value={shift} onChange={setShift} format={(v) => `${v}시간`} />
          <Slider label="하루의 출렁임" min={0} max={6} step={1} value={swing} onChange={setSwing} format={(v) => `${v}단`} />
          <div className="table-wrap">
            <table>
              <tbody>
                <tr><th scope="row">각 최대의 합</th><td>{one(s.peaks[0])} + {one(s.peaks[1])} = {one(s.sum)} kW</td></tr>
                <tr><th scope="row">합성 최대</th><td>{one(s.combined)} kW</td></tr>
                <tr><th scope="row">수용률</th><td>{one(s.sum)} / {s.capacity} = {pct(s.demand)} %</td></tr>
                <tr><th scope="row">부등률</th><td>{one(s.sum)} / {one(s.combined)} = {s.diversity.toFixed(2)}</td></tr>
                <tr><th scope="row">부하율</th><td>{one(s.average)} / {one(s.combined)} = {pct(s.loadFactor)} %</td></tr>
              </tbody>
            </table>
          </div>
          <p className="fig-note">설비용량은 A, B가 100 kW씩이고, 수용률은 두 곳을 합쳐 셈했다. 출렁임을 바꾸어도 하루 전력량은 같다. 시간마다의 값은 셈을 위해 만든 것이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
