import { useState } from 'react';
import { RichText } from '../../../components/RichText';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { poles, value, type Base } from './laplace.math';

const num = (v: number) => String(Number(v.toFixed(2)));
/** s + a 를 식으로. a = 0 이면 s */
const shifted = (a: number) => (a === 0 ? 's' : `(s+${num(a)})`);
function formula(base: Base, a: number, w: number): { f: string; F: string } {
  const e = a === 0 ? '' : `e^{-${a === 1 ? '' : num(a)}t}`;
  const p = shifted(a);
  const plain = a === 0 ? 's' : `s+${num(a)}`;
  const angle = `${w === 1 ? '' : num(w)}t`;
  if (base === 'step') return { f: e || '1', F: `\\dfrac{1}{${plain}}` };
  if (base === 'ramp') return { f: `${e ? `t\\,${e}` : 't'}`, F: `\\dfrac{1}{${p}^2}` };
  const den = `${p}^2+${num(w * w)}`;
  return { f: `${e}${e ? '\\,' : ''}\\${base} ${angle}`, F: `\\dfrac{${base === 'sin' ? num(w) : plain}}{${den}}` };
}

/** 시간함수를 바꾸면 F(s) 의 분모가 0 이 되는 자리(극점)가 어떻게 옮겨 가는지, 감쇠는 왼쪽으로 진동은 위아래로 옮긴다는 것을 알게 된다 */
export default function LaplacePairs() {
  const [base, setBase] = useState<Base>('sin');
  const [a, setA] = useState(0.5);
  const [w, setW] = useState(4);
  const sig = { base, a, w };
  const wave = base === 'sin' || base === 'cos';
  const t = makeScale({ x0: 34, x1: 340, y0: 20, y1: 118 }, [0, 6], base === 'ramp' ? [0, 6] : [-1.2, 1.2]);
  const p = makeScale({ x0: 34, x1: 340, y0: 18, y1: 130 }, [-3, 1], [-7, 7]);
  const text = formula(base, a, w);
  return (
    <FigFrame title="시간함수와 변환 짝">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 150" role="img" aria-label="고른 시간함수의 그래프">
            <Axes s={t} xTicks={[0, 1, 2, 3, 4, 5, 6]} yTicks={base === 'ramp' ? [0, 2, 4, 6] : [-1, 0, 1]} yLabel="f(t)" xLabel="t (s)" />
            <path d={t.path((x) => value(sig, x), 0, 6, 480)} fill="none" stroke="var(--ph-a)" strokeWidth={2.6} />
          </svg>
          <p className="fig-note" aria-live="polite" style={{ textAlign: 'center', minHeight: '3.2em' }}>
            <RichText text={`$${text.f}\\;\\leftrightarrow\\;${text.F}$`} />
          </p>
          <svg className="viz-svg" viewBox="0 0 360 162" role="img" aria-label="s 평면에 찍은 F(s)의 극점">
            <Axes s={p} xTicks={[-3, -2, -1, 0, 1]} yTicks={[-6, -3, 0, 3, 6]} yLabel="s 평면의 허수부" xLabel="실수부" />
            <line x1={p.x(0)} y1={18} x2={p.x(0)} y2={130} stroke="var(--muted)" strokeWidth={1.6} />
            <line x1={34} y1={p.y(0)} x2={340} y2={p.y(0)} stroke="var(--muted)" strokeWidth={1.2} />
            {poles(sig).map((q) => (
              <g key={q.im}>
                <path d={`M${p.x(q.re) - 6} ${p.y(q.im) - 6}L${p.x(q.re) + 6} ${p.y(q.im) + 6}M${p.x(q.re) - 6} ${p.y(q.im) + 6}L${p.x(q.re) + 6} ${p.y(q.im) - 6}`} fill="none" stroke="var(--ph-a)" strokeWidth={3} />
                {q.order === 2 && <circle cx={p.x(q.re)} cy={p.y(q.im)} r={11} fill="none" stroke="var(--ph-a)" strokeWidth={2} />}
              </g>
            ))}
          </svg>
          {base === 'ramp' && <p className="legend-row">동그라미를 두른 ×는 같은 자리에 극점이 둘 겹친 것이다.</p>}
          <Seg label="시간함수" options={[{ value: 'step', label: '계단' }, { value: 'ramp', label: '램프' }, { value: 'sin', label: '사인' }, { value: 'cos', label: '코사인' }]} value={base} onChange={setBase} />
          <Slider label="감쇠 a" min={0} max={2} step={0.25} value={a} onChange={setA} format={num} />
          {wave && <Slider label="각주파수 ω" min={1} max={6} step={1} value={w} onChange={setW} format={(v) => `${v} rad/s`} />}
        </div>
      )}
    </FigFrame>
  );
}
