import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { swirlE } from './induction.math';

/** 자계가 있는 원의 반지름 10 cm, 자속밀도가 변하는 빠르기 40 Wb/m²·s */
const [A, RATE] = [10, 40];
const [CX, CY, U] = [180, 92, 4.1];
/** 1 V/m 의 화살표 길이(픽셀) */
const PER = 17;
const S = makeScale({ x0: 40, x1: 344, y0: 18, y1: 96 }, [0, 21], [0, 2.3]);
const DOTS = [-2, -1, 0, 1, 2].flatMap((i) => [-2, -1, 0, 1, 2].map((j) => [i * 14, j * 14])).filter(([x, y]) => Math.hypot(x, y) < A * U - 4);

/** 변하는 자계의 둘레에는 도선이 없어도 전계가 돈다. 자계 속에서는 거리에 비례하고 밖에서는 반비례한다 */
export default function SwirlField() {
  const [r, setR] = useState(5);
  const [way, setWay] = useState<1 | 0 | -1>(1);
  const e = swirlE(r / 100, A / 100, way * RATE); // + 가 반시계
  const size = Math.abs(e);
  const loop = size * 2 * Math.PI * (r / 100);
  return (
    <FigFrame title="변하는 자계를 감고 도는 전계">
      {() => (
        <div className="fig-body">
          <p className="legend-row"><span><i style={{ background: 'var(--ph-b)' }} />자계(점은 앞으로 나온다)</span><span><i style={{ background: 'var(--accent)' }} />전계</span></p>
          <svg className="viz-svg" viewBox="0 0 360 184" role="img" aria-label="둥근 자계의 둘레를 도는 전계 화살표">
            <circle cx={CX} cy={CY} r={A * U} fill="var(--ph-b)" opacity={0.14} />
            <circle cx={CX} cy={CY} r={A * U} fill="none" stroke="var(--ph-b)" strokeWidth={1.4} />
            {DOTS.map(([x, y]) => <circle key={`${x},${y}`} cx={CX + x} cy={CY + y} r={1.8} fill="var(--ph-b)" />)}
            <circle cx={CX} cy={CY} r={r * U} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 3" />
            {size > 0 && Array.from({ length: 8 }, (_, i) => {
              const a = (i * Math.PI) / 4;
              const [x, y] = [CX + r * U * Math.cos(a), CY - r * U * Math.sin(a)];
              const [dx, dy] = [(-Math.sin(a) * e * PER) / 2, (-Math.cos(a) * e * PER) / 2];
              return <Arrow key={i} x1={x - dx} y1={y - dy} x2={x + dx} y2={y + dy} color="var(--accent)" width={2.2} head={8} />;
            })}
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 130" role="img" aria-label="거리에 따른 전계의 세기">
            <Axes s={S} xTicks={[0, 5, 10, 15, 20]} yTicks={[0, 1, 2]} xLabel="거리 r [cm]" yLabel="전계 E [V/m]" />
            <path d={S.path((v) => Math.abs(swirlE(v / 100, A / 100, way * RATE)), 0, 21, 210)} fill="none" stroke="var(--accent)" strokeWidth={2.2} />
            <circle cx={S.x(r)} cy={S.y(size)} r={4.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <Slider label="거리 r" min={4} max={20} step={1} value={r} onChange={setR} format={(v) => `${v} cm`} />
          <Seg label="자계의 변화" options={[{ value: 1, label: '늘어난다' }, { value: 0, label: '그대로다' }, { value: -1, label: '줄어든다' }] as const} value={way} onChange={setWay} />
          <p className="fig-note">{way === 0 ? '자계가 있어도 변하지 않으면 도는 전계는 없다.' : <>전계는 <strong>{size.toFixed(2)} V/m</strong>, {way > 0 ? '시계' : '반시계'} 방향이다. 점선을 한 바퀴 더하면 <strong>{loop.toFixed(2)} V</strong>다.{r >= A ? ' 자계 밖에서는 어느 원이나 이 값이 같다.' : ''}</>} 자계가 있는 원의 반지름은 10 cm다.</p>
        </div>
      )}
    </FigFrame>
  );
}
