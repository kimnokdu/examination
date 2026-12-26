import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { halfPowerFrequencies, resonantFrequency, selectivity, sourceCurrent, type Connection } from './impedance.math';

const [V, L, C] = [10, 20e-3, 50e-6];
const F0 = resonantFrequency(L, C);
const s = makeScale({ x0: 40, x1: 348, y0: 24, y1: 196 }, [40, 400], [0, 2.6]);
const RANGE = { series: [4, 20], parallel: [20, 100] } as const;

/** 직렬은 공진에서 전류가 가장 크고 병렬은 가장 작다. R 을 바꾸면 공진주파수는 그대로이고 곡선의 뾰족함만 바뀐다 */
export default function ResonanceCurve() {
  const [kind, setKind] = useState<Connection>('series');
  const [rs, setRs] = useState({ series: 5, parallel: 80 });
  const [raw, setF] = useState(100);
  // 공진주파수 가까이에서는 그 값에 붙인다
  const f = Math.abs(raw - F0) < 2.5 ? F0 : raw;
  const r = rs[kind];
  const at = (x: number) => sourceCurrent(kind, V, x, r, L, C);
  const i = at(f);
  const i0 = at(F0);
  const half = halfPowerFrequencies(kind, r, L, C);
  const level = kind === 'series' ? i0 / Math.SQRT2 : i0 * Math.SQRT2;
  const phase = f === F0 ? '동상' : (kind === 'series') === f > F0 ? '전류가 뒤진다(유도성)' : '전류가 앞선다(용량성)';
  return (
    <FigFrame title="공진곡선">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 232" role="img" aria-label="주파수에 따른 전원 전류의 크기">
            <rect x={s.x(half.low)} y={s.box.y0} width={Math.min(s.box.x1, s.x(half.high)) - s.x(half.low)} height={s.box.y1 - s.box.y0} fill="var(--ph-a)" opacity={0.12} />
            <Axes s={s} xTicks={[40, 100, 200, 300, 400]} yTicks={[0, 0.5, 1, 1.5, 2, 2.5]} xLabel="f [Hz]" yLabel="전류 [A]" />
            <line x1={s.x(F0)} y1={s.box.y0} x2={s.x(F0)} y2={s.box.y1} stroke="var(--muted)" strokeDasharray="4 3" />
            <text x={s.x(F0)} y={s.box.y0 - 7} fontSize="12" textAnchor="middle" fill="var(--muted)">f<tspan dy="0.28em" fontSize="0.75em">0</tspan></text>
            <line x1={s.box.x0} y1={s.y(level)} x2={s.box.x1} y2={s.y(level)} stroke="var(--ph-a)" strokeDasharray="6 4" />
            <path d={s.path(at, 40, 400, 720)} fill="none" stroke="var(--flow)" strokeWidth={2.4} />
            <line x1={s.x(f)} y1={s.box.y0} x2={s.x(f)} y2={s.box.y1} stroke="var(--text)" strokeWidth={1} />
            <circle cx={s.x(f)} cy={s.y(i)} r={5} fill="var(--flow)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <div className="fig-body">
            <Seg label="접속" options={[{ value: 'series', label: '직렬' }, { value: 'parallel', label: '병렬' }]} value={kind} onChange={setKind} />
            <Slider label="저항 R" min={RANGE[kind][0]} max={RANGE[kind][1]} step={kind === 'series' ? 1 : 5} value={r} onChange={(v) => setRs({ ...rs, [kind]: v })} format={(x) => `${x} Ω`} />
            <Slider label="주파수 f" min={40} max={400} step={1} value={raw} onChange={setF} format={() => `${Math.round(f)} Hz`} />
            <p className="fig-note">
              <strong>{htmlSub(`f_0 = 159 Hz, Q = ${selectivity(kind, r, L, C).toFixed(2)}, Δf = ${half.width.toFixed(1)} Hz`)}</strong><br />
              {`지금 전류 ${i.toFixed(2)} A, ${phase}.`}<br />
              {htmlSub(kind === 'series' ? `칠한 폭 Δf는 전류가 최댓값의 1/√2 이상인 곳이다. V = 10 V, L = 20 mH, C = 50 μF.` : `칠한 폭 Δf는 전류가 최솟값의 √2배 이하인 곳이다. V = 10 V, L = 20 mH, C = 50 μF.`)}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
