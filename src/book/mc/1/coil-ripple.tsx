import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { rippleRange, seriesEmf, seriesMean } from './dc-emf.math';

const TAU = 2 * Math.PI;
const ONE = makeScale({ x0: 40, x1: 346, y0: 24, y1: 82 }, [0, TAU], [0, 1.1]);
const SUM = makeScale({ x0: 40, x1: 346, y0: 122, y1: 236 }, [0, TAU], [0, 1.6]);
const DEG = [0, Math.PI / 2, Math.PI, 1.5 * Math.PI, TAU];
const NAMES: Record<number, string> = { 1: '1개', 2: '2개', 4: '4개', 12: '12개' };

/** 어긋난 코일을 여러 개 이으면 한 코일의 골을 다른 코일이 메워 전압이 거의 평평해진다 */
export default function CoilRipple() {
  const [n, setN] = useState(1);
  const [lo, hi] = rippleRange(n).map((v) => (v * 100).toFixed(n > 4 ? 1 : 0));
  return (
    <FigFrame title="코일의 수와 전압의 맥동">
      {() => (
        <div className="fig-body">
          <Seg label="직렬로 이은 코일의 수" options={[1, 2, 4, 12].map((v) => ({ value: v, label: NAMES[v] }))} value={n} onChange={setN} />
          <svg className="viz-svg" viewBox="0 0 360 270" role="img" aria-label="코일마다의 정류된 기전력과 그것을 모두 더한 전압">
            <Axes s={ONE} yLabel="코일마다의 기전력" />
            {Array.from({ length: n }, (_, k) => <path key={k} d={ONE.path((v) => Math.abs(Math.sin(v - (k * Math.PI) / n)))} fill="none" stroke="var(--accent)" strokeWidth={n > 4 ? 1 : 1.6} opacity={k === 0 ? 1 : 0.45} />)}
            <Axes s={SUM} xTicks={DEG} yTicks={[0, 0.5, 1, 1.5]} fmtX={(v) => `${Math.round((v * 180) / Math.PI)}°`} fmtY={(v) => `${v * 100}%`} yLabel="브러시 사이의 전압(평균이 100%)" xLabel="전기자가 돈 각" />
            <path d={SUM.path((v) => seriesEmf(v, n) / seriesMean(n), 0, TAU, 480)} fill="none" stroke="var(--text)" strokeWidth={2.4} />
          </svg>
          <p className="fig-note">{n === 1 ? '코일이 하나면 전압이 0까지 떨어졌다가 평균의 157%까지 오른다.' : `가장 낮을 때가 평균의 ${lo}%, 가장 높을 때가 ${hi}%다.`} 2극 전기자의 둘레에 코일을 고르게 놓았고, 자속은 평등하다고 했다.</p>
        </div>
      )}
    </FigFrame>
  );
}
