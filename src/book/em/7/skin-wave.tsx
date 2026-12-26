import { useMemo, useRef, useState } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { planeWave, skinDepth, type Metal } from './skin.math';

const S = makeScale({ x0: 44, x1: 344, y0: 24, y1: 168 }, [0, 20], [-1.05, 1.05]);
const FREQS = [60, 240, 960, 3840];

function Graph({ clock, delta }: { clock: Clock; delta: number }) {
  useTime(clock);
  const wt = clock.phase * 2 * Math.PI;
  const [up, down] = useMemo(() => [1, -1].map((s) => S.path((x) => s * Math.exp(-x / delta), 0, 20, 400)), [delta]);
  const now = S.path((x) => planeWave(x / delta, wt), 0, 20, 400);
  return (
    <svg className="viz-svg" viewBox="0 0 360 202" role="img" aria-label="깊이에 따른 전류밀도. 깊어질수록 작아지고 늦어진다">
      <rect x={44} y={24} width={300} height={144} fill="var(--m-copper)" opacity={0.1} />
      <Axes s={S} xTicks={[0, 5, 10, 15, 20]} yTicks={[-1, 0, 1]} xLabel="겉에서 잰 깊이 [mm]" yLabel="전류밀도(겉면의 최댓값이 1)" />
      <line x1={44} y1={S.y(0)} x2={344} y2={S.y(0)} stroke="var(--muted)" strokeWidth={1} />
      {[up, down].map((d, i) => <path key={i} d={d} fill="none" stroke="var(--accent)" strokeWidth={1.4} strokeDasharray="5 4" />)}
      <path d={now} fill="none" stroke="var(--accent)" strokeWidth={2.6} />
      <line x1={S.x(delta)} y1={24} x2={S.x(delta)} y2={168} stroke="var(--text)" strokeWidth={1.4} strokeDasharray="3 3" />
      <circle cx={S.x(delta)} cy={S.y(Math.exp(-1))} r={4.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />
    </svg>
  );
}

/** 주파수가 4배가 될 때마다 침투깊이가 절반이 된다. 깊은 곳의 전류는 작을 뿐 아니라 늦다 */
export default function SkinWave() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const [at, setAt] = useState(0);
  const [metal, setMetal] = useState<Metal>('copper');
  const f = FREQS[at];
  const delta = skinDepth(f, metal) * 1000;
  return (
    <FigFrame title="주파수와 침투깊이" host={host}>
      {() => (
        <div className="fig-body">
          <Graph clock={clock} delta={delta} />
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="겉면 전류의 위상" />
          <Slider label="주파수" min={0} max={3} step={1} value={at} onChange={setAt} format={(i) => `${FREQS[i]} Hz`} />
          <Seg label="재료" options={[{ value: 'copper', label: '구리' }, { value: 'aluminum', label: '알루미늄' }, { value: 'iron', label: '철' }] as const} value={metal} onChange={setMetal} />
          <p className="fig-note">침투깊이는 <strong>{delta.toFixed(2)} mm</strong>다. 세로 점선이 그 자리이고 최댓값이 겉면의 37%다. 실선은 지금 순간, 가로로 놓인 점선 둘은 자리마다의 최댓값이다.{metal === 'iron' ? ' 철의 비투자율은 200으로 두었다. 실제 값은 재료와 자속밀도에 따라 크게 다르다.' : ''}</p>
        </div>
      )}
    </FigFrame>
  );
}
