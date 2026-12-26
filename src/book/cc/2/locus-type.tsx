import { useId, useState } from 'react';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { endDeg, startDeg, typed } from './freq.math';
import { pathOf, plane, PlaneAxes } from './parts/splane';

const P = plane({ x0: 10, x1: 350, y0: 10, y1: 260 }, [-3, 3.2], [-2, 2]);
/** 로그로 고르게 늘어놓은 ω */
const W = Array.from({ length: 700 }, (_, i) => 10 ** (-3 + (6 * i) / 699));

/** ω → 0 의 시작 방향은 적분의 수가, ω → ∞ 의 끝 방향은 분모와 분자의 차수 차가 정한다는 것을 알게 된다 */
export default function LocusType() {
  const [n, setN] = useState(0);
  const [lags, setLags] = useState(1);
  const id = useId().replace(/:/g, '');
  const pts = W.map((w) => typed(n, lags, w));
  // 화살촉을 놓을 자리: 상자 안에 있는 부분의 가운데쯤
  const seen = pts.filter((z) => z.re > -2.9 && z.re < 2.3 && Math.abs(z.im) < 1.9);
  let len = 0;
  const along = seen.map((z, i) => (len += i ? Math.hypot(z.re - seen[i - 1].re, z.im - seen[i - 1].im) : 0));
  const mid = along.findIndex((d) => d > len * 0.45);
  const [a, b] = [seen[mid - 1], seen[mid]];
  const dir = Math.atan2(P.y(b.im) - P.y(a.im), P.x(b.re) - P.x(a.re));
  const head = (da: number) => `${P.x(b.re) - 11 * Math.cos(dir + da)},${P.y(b.im) - 11 * Math.sin(dir + da)}`;
  const den = `${n === 0 ? '' : n === 1 ? 's' : 's²'}(1+s)${lags === 2 ? '(1+0.5s)' : ''}`;
  const formula = `G = ${n === 0 ? '2' : '1'} / ${n === 0 && lags === 1 ? den : `[${den}]`}`;
  const side = n === 1 ? ` 먼 곳에서는 허수축이 아니라 실수부가 ${lags === 1 ? '−1' : '−1.5'}인 세로선에 다가간다.` : '';
  return (
    <FigFrame title="형과 벡터궤적의 시작과 끝">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 270" role="img" aria-label={`${formula} 의 벡터궤적. 시작 각 ${startDeg(n)}도, 끝 각 ${endDeg(n, lags)}도`}>
            <clipPath id={id}><rect x={P.x0} y={P.y0} width={P.x1 - P.x0} height={P.y1 - P.y0} /></clipPath>
            <PlaneAxes p={P} />
            <circle cx={P.x(-1)} cy={P.y(0)} r={3} fill="var(--muted)" />
            <text x={P.x(-1)} y={P.y(0) - 8} fontSize="12" textAnchor="middle" fill="var(--muted)">−1</text>
            <g clipPath={`url(#${id})`}><path d={pathOf(P, pts)} fill="none" stroke="var(--ph-a)" strokeWidth={2.6} /></g>
            <polygon points={`${P.x(b.re)},${P.y(b.im)} ${head(0.45)} ${head(-0.45)}`} fill="var(--ph-a)" />
            {n === 0 && <circle cx={P.x(2)} cy={P.y(0)} r={4.5} fill="var(--ph-a)" />}
            {n === 0 && <text x={P.x(2)} y={P.y(0) - 10} fontSize="12" textAnchor="middle" fill="var(--text)">ω=0</text>}
            <circle cx={P.x(0)} cy={P.y(0)} r={4.5} fill="var(--surface)" stroke="var(--ph-a)" strokeWidth={2} />
          </svg>
          <p className="fig-note" aria-live="polite">{`${formula}. ω가 0에 가까울 때 ${n === 0 ? '실수축의 점 2에서 떠난다' : `끝없이 먼 곳에서 ${minus(startDeg(n))}° 쪽으로부터 온다`}. ω가 아주 크면 ${minus(endDeg(n, lags))}° 쪽에서 원점으로 들어간다.${side}`}</p>
          <Seg label="형" options={[{ value: 0, label: '0형' }, { value: 1, label: '1형' }, { value: 2, label: '2형' }]} value={n} onChange={setN} />
          <Seg label="1차 지연의 수" options={[{ value: 1, label: '1차 지연 하나' }, { value: 2, label: '1차 지연 둘' }]} value={lags} onChange={setLags} />
        </div>
      )}
    </FigFrame>
  );
}
