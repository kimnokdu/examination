import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { addC, angleDeg, DEG, fromPolar, instantOf, magnitude, type Complex } from './complex.math';

const [OX, OY, U] = [140, 86, 0.72];
const V1 = fromPolar(100, 0);
const tip = (z: Complex): [number, number] => [OX + z.re * U, OY - z.im * U];
const wave = (z: Complex) => Array.from({ length: 121 }, (_, k) => `${k ? 'L' : 'M'}${(12 + k * 2.8).toFixed(1)} ${(62 - instantOf(z, k * 3 * DEG) * 0.18).toFixed(1)}`).join('');

/** 두 정현파를 더한 것은 두 페이저를 이어 붙인 화살표이고, 크기를 그냥 더한 값이 아니다 */
export default function PhasorSum() {
  const [mag, setMag] = useState(80);
  const [deg, setDeg] = useState(90);
  const v2 = fromPolar(mag, deg);
  const sum = addC(V1, v2);
  const total = magnitude(sum);
  const none = total < 0.5;
  const [a, b, s] = [tip(V1), tip(v2), tip(sum)];
  // 한 줄에 겹칠 때는 둘째 화살표와 합을 위아래로 벌려 둔다
  const flat = Math.abs(deg) === 180 || deg === 0;
  const lift = flat ? 9 : 0;
  return (
    <FigFrame title="두 전압을 더하기">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 172" role="img" aria-label="두 전압 페이저와 그 합을 나타낸 벡터도">
            <line x1={40} y1={OY} x2={320} y2={OY} stroke="var(--line)" />
            <Arrow x1={OX} y1={OY} x2={a[0]} y2={a[1]} color="var(--ph-a)" width={2.4} head={9} />
            <Arrow x1={a[0]} y1={a[1] - lift} x2={s[0]} y2={s[1] - lift} color="var(--ph-b)" width={2.4} head={9} />
            {!flat && <Arrow x1={OX} y1={OY} x2={b[0]} y2={b[1]} color="var(--ph-b)" width={1.4} dashed head={8} />}
            {!none && <Arrow x1={OX} y1={OY + lift} x2={s[0]} y2={s[1] + lift} color="var(--text)" width={2.4} head={10} />}
          </svg>
          <p className="legend-row" style={{ padding: '0 14px' }}>
            <span><i style={{ background: 'var(--ph-a)' }} />첫째 V₁</span>
            <span><i style={{ background: 'var(--ph-b)' }} />둘째 V₂</span>
            <span><i style={{ background: 'var(--text)' }} />합 V</span>
          </p>
          <svg className="viz-svg" viewBox="0 0 360 124" role="img" aria-label="세 전압의 한 주기 파형">
            <line x1={12} y1={62} x2={348} y2={62} stroke="var(--line)" />
            <path d={wave(V1)} fill="none" stroke="var(--ph-a)" strokeWidth={1.8} />
            <path d={wave(v2)} fill="none" stroke="var(--ph-b)" strokeWidth={1.8} />
            <path d={wave(sum)} fill="none" stroke="var(--text)" strokeWidth={2.4} />
          </svg>
          <div className="fig-body">
            <Slider label="V_2의 크기" min={20} max={100} step={5} value={mag} onChange={setMag} format={(m) => `${m} V`} />
            <Slider label="V_2의 위상" min={-180} max={180} step={15} value={deg} onChange={setDeg} format={(d) => `${minus(String(d))}°`} />
            <p className="fig-note"><strong>{none ? '합 V = 0 V (각은 정할 수 없다)' : `합 V = ${total.toFixed(1)} V ∠ ${minus((Math.abs(angleDeg(sum)) < 0.05 ? 0 : angleDeg(sum)).toFixed(1))}°`}</strong><br />{`V₁ = 100 V ∠ 0°. 크기만 더하면 ${100 + mag} V다. 값은 실효값이고, 아래 파형은 순시값 v₁, v₂, v다.`}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
