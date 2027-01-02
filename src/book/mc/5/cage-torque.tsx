import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { amps, partTorque, SLOT_NAME, torque, type Slot } from './special-cage.math';

const sc = makeScale({ x0: 30, x1: 344, y0: 24, y1: 196 }, [1.05, 0], [0, 3]);
const at = (v: number) => v.toFixed(2);

/** 2중 농형의 토크 곡선은 성질이 다른 두 농형의 곡선을 더한 것이다 */
export default function CageTorque() {
  const [kind, setKind] = useState<Slot>('double');
  const [slip, setSlip] = useState(1);
  const both = kind === 'double';
  return (
    <FigFrame title="특수 농형의 토크 곡선">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 232" role="img" aria-label={`${SLOT_NAME[kind]}의 슬립에 따른 토크 곡선`}>
            <Axes s={sc} xTicks={[1, 0.8, 0.6, 0.4, 0.2, 0]} yTicks={[0, 1, 2, 3]} xLabel="슬립 s (왼쪽 끝이 기동)" yLabel="토크(정격의 배)" />
            {kind !== 'plain' && <path d={sc.path((s) => torque(s, 'plain'), 1, 0, 300)} fill="none" stroke="var(--muted)" strokeWidth={1.5} strokeDasharray="5 4" />}
            {both && <path d={sc.path((s) => partTorque(s, 'outer'), 1, 0, 300)} fill="none" stroke="var(--ph-a)" strokeWidth={1.8} />}
            {both && <path d={sc.path((s) => partTorque(s, 'inner'), 1, 0, 300)} fill="none" stroke="var(--ph-b)" strokeWidth={1.8} />}
            <path d={sc.path((s) => torque(s, kind), 1, 0, 300)} fill="none" stroke="var(--force)" strokeWidth={2.8} />
            <path d={`M${sc.x(slip)} ${sc.y(0)}V24`} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
            {both && <circle cx={sc.x(slip)} cy={sc.y(partTorque(slip, 'outer'))} r={3.6} fill="var(--ph-a)" />}
            {both && <circle cx={sc.x(slip)} cy={sc.y(partTorque(slip, 'inner'))} r={3.6} fill="var(--ph-b)" />}
            <circle cx={sc.x(slip)} cy={sc.y(torque(slip, kind))} r={5.2} fill="var(--bg)" stroke="var(--force)" strokeWidth={2.4} />
          </svg>
          <div className="fig-body">
            <p className="legend-row">
              <span><i style={{ background: 'var(--force)' }} />{`굵은 선: ${SLOT_NAME[kind]}`}</span>
              {both && <span><i style={{ background: 'var(--ph-a)' }} />바깥 농형의 몫</span>}
              {both && <span><i style={{ background: 'var(--ph-b)' }} />안쪽 농형의 몫</span>}
              {kind !== 'plain' && <span><i className="dash" style={{ background: 'var(--muted)' }} />점선: 보통 농형</span>}
            </p>
            <p className="fig-note" style={{ minHeight: 0 }} aria-live="polite">{`s = ${at(slip)} 에서 ${SLOT_NAME[kind]}의 토크는 정격의 ${at(torque(slip, kind))}배, 2차 전류는 정격의 ${amps(slip, kind).toFixed(1)}배다.`}{kind !== 'plain' && ` 보통 농형은 ${at(torque(slip, 'plain'))}배와 ${amps(slip, 'plain').toFixed(1)}배다.`}</p>
            <Seg label="홈의 모양" options={(['plain', 'deep', 'double'] as Slot[]).map((value) => ({ value, label: SLOT_NAME[value] }))} value={kind} onChange={setKind} />
            <Slider label="슬립 s" min={0.01} max={1} step={0.01} value={slip} onChange={setSlip} format={at} />
            <p className="fig-note">정격 운전(s = 0.03)의 성능이 거의 같도록 맞춘 세 모형이다. 전압은 셋이 같고 1차 임피던스는 무시했다. 정격은 보통 농형의 값이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
