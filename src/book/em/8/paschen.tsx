import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { breakdown, PD_MIN, V_MIN } from './charged.math';

const P = [1, 2, 4, 8, 16, 32];
const D = [0.2, 0.4, 0.8, 1.6, 3.2];
/** 두 축 모두 로그 눈금. pd 0.2 ~ 150 kPa·mm, 전압 100 V ~ 10 kV */
const S = makeScale({ x0: 44, x1: 344, y0: 44, y1: 214 }, [Math.log10(0.2), Math.log10(150)], [2, 4]);
const X_TICKS = [1, 10, 100].map(Math.log10).concat(Math.log10(0.2));
const volts = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(2)} kV` : `${Math.round(v)} V`);
const curve = S.path((u) => { const v = breakdown(10 ** u); return v === null ? NaN : Math.log10(v); }, undefined, undefined, 400);

/** 방전개시전압은 압력과 간격의 곱만으로 정해지고, 어떤 곱에서 가장 낮다 */
export default function PaschenFigure() {
  const [i, setI] = useState(3);
  const [k, setK] = useState(3);
  const [p, d] = [P[i], D[k]];
  const pd = +(p * d).toFixed(2);
  const v = breakdown(pd);
  const x = S.x(Math.log10(pd));
  return (
    <FigFrame title="파셴 곡선">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 246" role="img" aria-label="압력과 간격의 곱에 따른 방전개시전압의 곡선. 중간에 가장 낮은 점이 있다">
            <Axes s={S} xTicks={X_TICKS} yTicks={[2, 3, 4]} fmtX={(u) => String(+(10 ** u).toFixed(1))} fmtY={(u) => (u === 2 ? '100' : u === 3 ? '1k' : '10k')} yLabel="방전개시전압 [V]" xLabel="pd [kPa·mm] (두 축 모두 로그 눈금)" />
            <path d={`M${S.x(Math.log10(PD_MIN))} ${S.y(Math.log10(V_MIN))}V${S.box.y1}`} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 3" />
            <circle cx={S.x(Math.log10(PD_MIN))} cy={S.y(Math.log10(V_MIN))} r={3.5} fill="var(--muted)" />
            <text x={S.x(Math.log10(PD_MIN)) + 2} y={S.box.y1 - 8} fontSize="12" fill="var(--muted)">{` 가장 낮은 곳 약 ${V_MIN} V`}</text>
            <path d={curve} fill="none" stroke="var(--accent)" strokeWidth={2.6} />
            {v !== null ? <circle cx={x} cy={S.y(Math.log10(v))} r={6} fill="var(--text)" /> : <path d={`M${x} ${S.box.y0}l-6 12h12Z`} fill="var(--text)" />}
            <text x={44} y={16} fontSize="13" fontWeight={700} fill="var(--text)">{`pd = ${pd} kPa·mm`}</text>
            <text x={344} y={16} fontSize="13" fontWeight={700} textAnchor="end" fill="var(--text)">{v === null ? '곡선의 왼쪽 위 바깥' : `V ≈ ${volts(v)}`}</text>
          </svg>
          <Slider label="압력 p" min={0} max={P.length - 1} step={1} value={i} onChange={setI} format={(n) => `${P[n]} kPa`} />
          <Slider label="간격 d" min={0} max={D.length - 1} step={1} value={k} onChange={setK} format={(n) => `${D[n]} mm`} />
          <p className="fig-note">공기의 값을 어림한 곡선이다. 곱이 같으면 압력과 간격이 달라도 점이 같은 자리에 온다. 대기압은 약 101 kPa다.</p>
        </div>
      )}
    </FigFrame>
  );
}
