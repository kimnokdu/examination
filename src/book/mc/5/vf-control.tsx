import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { atFrequency, type VMode } from './speed-control.math';

const s = makeScale({ x0: 40, x1: 344, y0: 24, y1: 190 }, [0, 2700], [0, 320]);
const BASE = atFrequency(60, 'vf');

/** 전압을 주파수에 맞추면 자속이 넘치지 않고, 최대 토크는 낮은 주파수에서 1차 저항 때문에 줄어드는 것을 알게 된다 */
export default function VfControl() {
  const [f, setF] = useState(45);
  const [mode, setMode] = useState<VMode>('vf');
  const now = atFrequency(f, mode);
  const over = now.Tmax > 320;
  return (
    <FigFrame title="주파수를 바꾸면 토크 곡선은">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 224" role="img" aria-label="회전속도에 따른 토크 곡선. 점선은 60 Hz, 실선은 고른 주파수">
            <Axes s={s} xTicks={[0, 900, 1800, 2700]} yTicks={[0, 100, 200, 300]} xLabel="회전속도 [rpm]" yLabel="토크 [N·m]" />
            <path d={s.path((n) => BASE.torque(n), 0, 1800, 300)} fill="none" stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="5 4" />
            <path d={s.path((n) => now.torque(n), 0, now.Ns, 300)} fill="none" stroke="var(--force)" strokeWidth={2.6} />
            <path d={`M${s.x(now.Ns)} ${s.y(0)}V${s.y(0) - 12}`} stroke="var(--force)" strokeWidth={2.4} />
          </svg>
          <p className="legend-row"><span><i style={{ background: 'var(--muted)' }} />점선: 60 Hz</span><span><i style={{ background: 'var(--force)' }} />{f} Hz</span></p>
          <p className="fig-note" aria-live="polite">{`동기속도 ${now.Ns} rpm, 1상 전압 ${Math.round(now.V)} V, 자속 ${Math.round(100 * now.flux)}%, 최대 토크 ${Math.round(now.Tmax)} N·m(60 Hz의 ${Math.round((100 * now.Tmax) / BASE.Tmax)}%).${over ? ' 곡선의 윗부분은 그림 밖이다.' : ''}`}</p>
          <Seg label="전압" options={[{ value: 'vf', label: 'V/f 일정' }, { value: 'fixed', label: '전압 고정' }]} value={mode} onChange={setMode} />
          <Slider label="주파수" min={15} max={90} step={5} value={f} onChange={setF} format={(v) => `${v} Hz`} />
          <p className="fig-note">{mode === 'vf'
            ? '60 Hz 까지는 전압을 주파수에 비례시키고, 그 위에서는 정격 220 V 에 묶는다. 자속은 1차 강하를 무시한 값이고, 최대 토크는 1차 저항까지 넣은 값이다.'
            : '전압을 220 V 에 두면 낮은 주파수에서 자속이 넘친다. 실제로는 철심이 포화해 여자전류가 커지므로 이 곡선대로 되지 않는다.'}</p>
        </div>
      )}
    </FigFrame>
  );
}
