import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { dropLimit, type Load, type Supply } from './wiring.math';

const SUPPLY = [{ value: 'low', label: 'A 저압 수전' }, { value: 'high', label: 'B 고압 이상 수전' }] as const;
const LOAD = [{ value: 'light', label: '조명' }, { value: 'other', label: '기타' }] as const;

/** 전압강하의 한도가 수전 전압, 부하의 종류, 배선 길이로 어떻게 정해지는지 본다 */
export default function VoltageDrop() {
  const [supply, setSupply] = useState<Supply>('low');
  const [load, setLoad] = useState<Load>('light');
  const [length, setLength] = useState(160);
  const limit = dropLimit(supply, load, length);
  const s = makeScale({ x0: 40, x1: 340, y0: 18, y1: 198 }, [0, 300], [0, 10]);
  return (
    <FigFrame title="수용가 설비의 전압강하 한도">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 236" role="img" aria-label={`길이 ${length} m에서 전압강하 한도 ${limit.toFixed(2)} %`}>
            <Axes s={s} xTicks={[0, 100, 200, 300]} yTicks={[0, 3, 5, 6, 8]} xLabel="배선 길이 [m]" yLabel="[%]" />
            {SUPPLY.flatMap((a) => LOAD.map((b) => {
              const on = a.value === supply && b.value === load;
              return <path key={a.value + b.value} d={s.path((x) => dropLimit(a.value, b.value, x))} fill="none"
                stroke={on ? 'var(--accent)' : 'var(--muted)'} strokeWidth={on ? 2.8 : 1} strokeDasharray={on ? undefined : '4 4'} />;
            }))}
            <circle cx={s.x(length)} cy={s.y(limit)} r={5} fill="var(--accent)" />
            <text x={340} y={13} textAnchor="end" fontSize="14" fontWeight={700} fill="var(--accent)">{`${length} m에서 ${limit.toFixed(2)} % 이하`}</text>
          </svg>
          <div className="fig-body">
            <Seg label="수전" options={SUPPLY} value={supply} onChange={setSupply} />
            <Seg label="부하" options={LOAD} value={load} onChange={setLoad} />
            <Slider label="배선 길이" min={20} max={300} step={10} value={length} onChange={setLength} format={(v) => `${v} m`} />
            <p className="fig-note" style={{ minHeight: '3.4em' }}>{`220 V 회로라면 ${((220 * limit) / 100).toFixed(1)} V까지다. 점선은 다른 세 경우다.`}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
