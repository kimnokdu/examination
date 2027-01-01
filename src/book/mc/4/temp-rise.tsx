import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { LIMIT, final, hoursToLimit, rise } from './temp-rise.math';

const s = makeScale({ x0: 36, x1: 348, y0: 24, y1: 188 }, [0, 12], [0, 100]);

/** 과부하를 견디는 시간은 부하의 크기와 시작할 때의 온도가 정한다 */
export default function TempRise() {
  const [load, setLoad] = useState(130);
  const [start, setStart] = useState<'cold' | 'warm'>('cold');
  const m = load / 100;
  const from = start === 'cold' ? 0 : final(0.7);
  const t = hoursToLimit(m, from);
  return (
    <FigFrame title="부하와 온도상승">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 222" role="img" aria-label="부하를 건 시간에 따라 온도상승이 올라가는 곡선과 한도">
            <Axes s={s} xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 25, 50, 75, 100]} xLabel="부하를 건 시간 [h]" yLabel="온도상승 [K] · 점선은 한도" />
            <line x1={s.x(0)} x2={s.x(12)} y1={s.y(LIMIT)} y2={s.y(LIMIT)} stroke="var(--bad)" strokeDasharray="6 4" strokeWidth={1.5} />
            <path d={s.path((h) => rise(h, m, from))} fill="none" stroke="var(--accent)" strokeWidth={2.5} />
            {t !== null && t <= 12 && <>
              <line x1={s.x(t)} x2={s.x(t)} y1={s.y(LIMIT)} y2={s.y(0)} stroke="var(--muted)" strokeDasharray="3 3" />
              <circle cx={s.x(t)} cy={s.y(LIMIT)} r={4.5} fill="var(--bad)" />
            </>}
          </svg>
          <div className="fig-body">
            <Slider label="부하" min={50} max={150} step={10} value={load} onChange={setLoad} format={(v) => `${v}%`} />
            <Seg label="시작할 때" options={[{ value: 'cold', label: '차가운 상태' }, { value: 'warm', label: '70% 부하로 데워진 뒤' }]} value={start} onChange={setStart} />
            <p className="fig-note">
              {t === null ? '계속 걸어도 한도를 넘지 않는다.' : <>이 부하는 <strong>{t.toFixed(1)}시간</strong> 뒤에 한도에 닿는다.</>}
              {' '}계속 걸면 머무는 값은 {final(m).toFixed(0)} K다. 한도 50 K, 시정수 3시간, 정격의 동손이 철손의 3배인 예시다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
