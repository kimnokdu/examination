import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { minus } from '../../../visuals/common/geom';
import { FigFrame } from '../../FigFrame';
import { areaUpTo, transform, value, type Signal } from './laplace.math';

type Kind = 'step' | 'exp' | 'sin';
const SIGNALS: Record<Kind, Signal> = { step: { base: 'step', a: 0, w: 1 }, exp: { base: 'step', a: 1, w: 1 }, sin: { base: 'sin', a: 0, w: 3 } };
/** 넓이를 더해 가는 끝(초) */
const END = 10;
const fixed = (v: number) => minus(v.toFixed(3));

/** F(s) 는 f(t)에 e^{−st} 를 곱한 곡선의 넓이이고, s 가 클수록 뒤쪽이 눌려 값이 작아진다는 것을 알게 된다 */
export default function LaplaceArea() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  useTime(clock);
  const [kind, setKind] = useState<Kind>('step');
  const [s, setS] = useState(0.5);
  const sig = SIGNALS[kind];
  const T = clock.phase * END;
  const f = (t: number) => value(sig, t);
  const g = (t: number) => value(sig, t) * Math.exp(-s * t);
  const sc = makeScale({ x0: 34, x1: 340, y0: 22, y1: 176 }, [0, END], [-1.1, 1.1]);
  const zero = sc.y(0);
  const area = T > 0 ? `M${sc.x(0)} ${zero}${sc.path(g, 0, T, 240).replace('M', 'L')}L${sc.x(T).toFixed(1)} ${zero}Z` : '';
  return (
    <FigFrame title="곱해서 더한 넓이" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 208" role="img" aria-label="시간함수 f(t)와 거기에 e^(-st)를 곱한 곡선, 그리고 그 아래 넓이">
            <Axes s={sc} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[-1, 0, 1]} xLabel="t (s)" />
            <line x1={34} y1={zero} x2={340} y2={zero} stroke="var(--muted)" strokeWidth={1.2} />
            {area && <path d={area} fill="var(--ph-a)" opacity={0.22} />}
            <path d={sc.path(f, 0, END, 400)} fill="none" stroke="var(--text)" strokeWidth={1.8} strokeDasharray="6 4" />
            <path d={sc.path(g, 0, END, 400)} fill="none" stroke="var(--ph-a)" strokeWidth={2.6} />
            <line x1={sc.x(T)} y1={22} x2={sc.x(T)} y2={176} stroke="var(--muted)" strokeDasharray="3 3" />
            <circle cx={sc.x(T)} cy={sc.y(g(T))} r={4.5} fill="var(--ph-a)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <div className="fig-body">
            <p className="legend-row">
              <span><i className="dash" style={{ background: 'var(--text)' }} />f(t)</span>
              <span><i style={{ background: 'var(--ph-a)' }} />f(t)에 e의 −st 제곱을 곱한 것</span>
            </p>
            <p className="legend-row">
              <span>{`${T.toFixed(1)} s까지의 넓이`}<output>{fixed(areaUpTo(f, s, T, 400))}</output></span>
              <span>끝없이 더한 값 F(s)<output>{fixed(transform(sig, s))}</output></span>
            </p>
            <TimeBar clock={clock} format={(q) => `${(q * END).toFixed(1)} s`} label="더하는 끝 시각" />
            <Seg label="시간함수" options={[{ value: 'step', label: '계단 1' }, { value: 'exp', label: '지수 e⁻ᵗ' }, { value: 'sin', label: 'sin 3t' }]} value={kind} onChange={setKind} />
            <Slider label="s" min={0.5} max={3} step={0.25} value={s} onChange={setS} format={(v) => v.toFixed(2)} />
          </div>
        </>
      )}
    </FigFrame>
  );
}
