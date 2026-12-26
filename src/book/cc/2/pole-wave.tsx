import { useId, useState } from 'react';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Cross, plane, PlaneAxes } from './parts/splane';

const P = plane({ x0: 4, x1: 124, y0: 8, y1: 172 }, [-1.6, 1], [-4.6, 4.6].map((v) => v * 0.45) as [number, number]);
const s = makeScale({ x0: 160, x1: 348, y0: 20, y1: 156 }, [0, 8], [-3, 3]);
/** 상자 밖으로 나가도 끊지 않는다. 넘는 몫은 clipPath 가 자른다 */
const line = (f: (t: number) => number) => Array.from({ length: 501 }, (_, i) => `${i ? 'L' : 'M'}${s.x((8 * i) / 500).toFixed(1)} ${s.y(Math.max(-9, Math.min(9, f((8 * i) / 500)))).toFixed(1)}`).join('');

/** 근의 실수부가 음이면 응답이 사그라들고 0이면 그대로, 양이면 커진다는 것을 알게 된다 */
export default function PoleWave() {
  const [sigma, setSigma] = useState(-0.4);
  const [w, setW] = useState(3);
  const id = useId().replace(/:/g, '');
  // 평면의 세로 눈금은 가로의 3분의 1로 줄였다
  const py = (im: number) => P.y(im / 3);
  const says = sigma < 0 ? '사그라든다. 안정하다' : sigma === 0 ? (w === 0 ? '크기가 그대로다. 임계안정이다' : '같은 크기로 계속 흔들린다. 임계안정이다') : '끝없이 커진다. 불안정하다';
  return (
    <FigFrame title="근의 자리와 응답">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 188" role="img" aria-label={`왼쪽은 근의 자리, 오른쪽은 그 근이 만드는 응답. ${says}`}>
            <rect x={P.x0} y={P.y0} width={P.x(0) - P.x0} height={P.y1 - P.y0} fill="var(--ok)" opacity={0.12} />
            <PlaneAxes p={P} reName="σ" imName="jω" />
            {(w === 0 ? [0] : [w, -w]).map((im) => <Cross key={im} x={P.x(sigma)} y={py(im)} />)}
            <Axes s={s} xTicks={[0, 2, 4, 6, 8]} yTicks={[-2, 0, 2]} xLabel="t (s)" yLabel="응답" />
            <line x1={160} y1={s.y(0)} x2={348} y2={s.y(0)} stroke="var(--muted)" />
            <clipPath id={id}><rect x={160} y={20} width={188} height={136} /></clipPath>
            <g clipPath={`url(#${id})`}>
              <path d={line((t) => Math.exp(sigma * t) * Math.cos(w * t))} fill="none" stroke="var(--ph-a)" strokeWidth={2.4} />
              {[1, -1].map((k) => <path key={k} d={line((t) => k * Math.exp(sigma * t))} fill="none" stroke="var(--muted)" strokeDasharray="4 4" />)}
            </g>
          </svg>
          <Slider label="실수부 σ" min={-1} max={0.4} step={0.1} value={sigma} onChange={(v) => setSigma(Number(v.toFixed(1)))} format={(v) => minus(v.toFixed(1))} />
          <Slider label="허수부 ω" min={0} max={6} step={0.5} value={w} onChange={setW} format={(v) => v.toFixed(1)} />
          <p className="fig-note" aria-live="polite">{`${w === 0 ? `근 ${minus(sigma.toFixed(1))} 하나` : `근 ${minus(sigma.toFixed(1))} ± j${w.toFixed(1)}`}. 응답은 ${says}. 점선은 흔들림을 감싸는 선이고, 평면의 세로 눈금은 줄여 그렸다.`}</p>
        </div>
      )}
    </FigFrame>
  );
}
