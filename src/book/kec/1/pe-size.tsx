import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { nextStandardSize, peByHeat, peRange, peTable } from './earthing.math';

const SIZES = [2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120];
const MODES = [{ value: 'table', label: '표로 고르기' }, { value: 'heat', label: '식으로 셈하기' }] as const;
type Mode = (typeof MODES)[number]['value'];
/** 예로 둔 계수. 실제 값은 KS C IEC 60364-5-54 에서 도체와 절연 재질로 정한다 */
const K = 143;
const BOX = { x0: 42, x1: 344, y0: 24, y1: 160 };

/** 표는 선도체만 보고 고르고, 식은 고장전류와 차단시간으로 열을 견디는 굵기를 셈한다는 것을 알게 된다 */
export default function PeSize() {
  const [mode, setMode] = useState<Mode>('table');
  const [i, setI] = useState(7);
  const [ka, setKa] = useState(10);
  const [t, setT] = useState(1);
  const table = mode === 'table';
  const s = SIZES[i];
  const need = table ? peTable(s) : peByHeat(ka * 1000, t, K)!;
  const pick = nextStandardSize(need);
  const sc = table ? makeScale(BOX, [0, 125], [0, 70]) : makeScale(BOX, [0, 5], [0, 320]);
  const curve = table ? sc.path((x) => peTable(x), 0, 125, 500) : sc.path((x) => peByHeat(ka * 1000, x, K) ?? NaN, 0, 5);
  const [px, py] = [sc.x(table ? s : t), sc.y(need)];
  const show = Number(need.toFixed(1));
  const why = { le16: '16 이하: 선도체와 같게', le35: '16 초과 35 이하: 16', gt35: '35 초과: 선도체의 1/2' }[peRange(s)];
  return (
    <FigFrame title="보호도체의 최소 단면적">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 196" role="img" aria-label="보호도체의 최소 단면적 그래프">
            <Axes
              s={sc}
              xTicks={table ? [16, 35, 70, 120] : [1, 2, 3, 4, 5]}
              yTicks={table ? [0, 16, 35, 60] : [0, 100, 200, 300]}
              xLabel={table ? '선도체 [mm²]' : '차단시간 t [초]'}
              yLabel="보호도체 최소 [mm²]"
            />
            <path d={curve} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
            <path d={`M${BOX.x0} ${py} H${px} V${BOX.y1}`} fill="none" stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
            <circle cx={px} cy={py} r={5} fill="var(--text)" />
          </svg>
          <Seg label="고르는 길" options={MODES} value={mode} onChange={setMode} />
          {table ? (
            <Slider label="선도체 S" min={0} max={SIZES.length - 1} step={1} value={i} onChange={setI} format={(k) => `${SIZES[k]} mm²`} />
          ) : (
            <>
              <Slider label="고장전류 I" min={1} max={20} step={1} value={ka} onChange={setKa} format={(v) => `${v} kA`} />
              <Slider label="차단시간 t" min={0.1} max={5} step={0.1} value={t} onChange={setT} format={(v) => `${v.toFixed(1)} 초`} />
            </>
          )}
          <p className="fig-note" style={{ minHeight: '5em' }}>
            <strong>{`최소 ${show} mm²`}</strong>{need > 240 ? ' → 한 가닥의 표준 굵기 240 을 넘는다' : pick > need ? ` → 고를 굵기 ${pick} mm²` : ''}
            <br />
            {table ? `${why}(구리, 같은 재질).` : `√(I²t) ÷ k 이다. k 는 ${K} 으로 둔 예다. 5초 이하에서만 쓴다.`}
          </p>
        </div>
      )}
    </FigFrame>
  );
}
