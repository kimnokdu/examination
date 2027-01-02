import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { LOAD, running, servoTorque, SM } from './servo.math';

const S = makeScale({ x0: 42, x1: 344, y0: 26, y1: 218 }, [0, 1], [-0.3, 1.1]);

/** 2차 저항을 크게 만들어야 토크가 속도에 따라 고르게 줄고, 제어전압을 0으로 하면 선다 */
export default function ServoTorque() {
  const [r, setR] = useState<keyof typeof SM>('high');
  const [k, setK] = useState(1);
  const sm = SM[r];
  const n = running(k, sm);
  const stop = n === 0;
  return (
    <FigFrame title="2상 서보모터의 토크와 속도">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 252" role="img" aria-label="가로축은 동기속도에 대한 속도, 세로축은 토크인 그래프">
            <Axes s={S} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, 0.5, 1]} xLabel="속도(동기속도의 배수)" yLabel="토크(평형일 때 최대 토크의 배수)" />
            <line x1={S.x(0)} x2={S.x(1)} y1={S.y(0)} y2={S.y(0)} stroke="var(--muted)" strokeWidth={1.2} />
            <path d={S.path((v) => servoTorque(v, 1, sm))} fill="none" stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="4 3" />
            <path d={S.path((v) => servoTorque(v, k, sm))} fill="none" stroke="var(--force)" strokeWidth={2.8} />
            <circle cx={S.x(n)} cy={S.y(stop ? 0 : LOAD)} r={6} fill="var(--accent)" />
          </svg>
          <p className="legend-row">
            <span><i style={{ background: 'var(--force)' }} />지금의 토크</span>
            <span><i style={{ background: 'var(--muted)' }} />제어전압 100 %(파선)</span>
            <span><i style={{ background: 'var(--accent)' }} />머무는 속도</span>
          </p>
          <Seg label="2차 저항" options={[{ value: 'high', label: '2차 저항 크게' }, { value: 'low', label: '2차 저항 작게' }]} value={r} onChange={setR} />
          <Slider label="제어전압" min={0} max={1} step={0.05} value={k} onChange={setK} format={(v) => `${Math.round(v * 100)}%`} />
          <p className="fig-note" aria-live="polite" style={{ minHeight: '4.8em' }}>
            {stop
              ? (k === 0 ? '제어전압이 0이다. 도는 쪽의 토크가 음이 되어 모터를 잡는다. 그래서 선다.' : '토크가 마찰보다 작아 선다.')
              : k === 0 ? `제어전압이 0인데도 돌던 쪽의 토크가 남아 동기속도의 ${Math.round(n * 100)} %로 계속 돈다. 서보모터로는 쓸 수 없다.`
                : `가벼운 마찰만 있으면 동기속도의 ${Math.round(n * 100)} %에 머문다.`}
          </p>
          <p className="fig-note">돌고 있던 모터의 제어전압만 바꾼 것이다. 고정자의 임피던스는 뺐고, 최대 토크의 슬립을 크게는 2, 작게는 0.2로 두었다.</p>
        </div>
      )}
    </FigFrame>
  );
}
