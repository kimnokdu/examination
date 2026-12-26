import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { onset, peekLoss } from './corona.math';

/** 운전 전압: 선간 154 kV 의 상전압 */
const E = 154 / Math.sqrt(3);
const S = makeScale({ x0: 34, x1: 346, y0: 18, y1: 196 }, [1, 4], [0, 280]);

/** 굵은 전선일수록 임계전압이 높고, 선간거리는 로그 속이라 거의 듣지 않는다 */
export default function CoronaOnset() {
  const [m0, setM0] = useState(0.85);
  const [m1, setM1] = useState(1);
  const [d, setD] = useState(1.6);
  const [Dm, setDm] = useState(6);
  const at = (x: number) => onset(m0, m1, 1, x, Dm * 100);
  const E0 = at(d);
  const loss = peekLoss(60, 1, d, Dm * 100, E, E0);
  const on = E0 < E;
  return (
    <FigFrame title="코로나 임계전압">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 232" role="img" aria-label="전선의 지름에 따른 코로나 임계전압과 운전 전압">
            <Axes s={S} xTicks={[1, 2, 3, 4]} yTicks={[0, 100, 200]} xLabel="전선의 지름 d [cm]" yLabel="임계전압 E_0 [kV, 상전압]" />
            <line x1={S.box.x0} y1={S.y(E)} x2={S.box.x1} y2={S.y(E)} stroke="var(--text)" strokeWidth={1.6} strokeDasharray="6 4" />
            <path d={S.path(at)} fill="none" stroke="var(--ph-a)" strokeWidth={2.6} />
            <line x1={S.x(d)} y1={S.y(E0)} x2={S.x(d)} y2={S.box.y1} stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 3" />
            <circle cx={S.x(d)} cy={S.y(E0)} r={6} fill="var(--ph-a)" />
          </svg>
          <div className="fig-body">
            <p className="legend-row">
              <span><i style={{ background: 'var(--ph-a)' }} /><b style={{ fontWeight: 400 }}>{htmlSub(`임계전압 E_0 = ${E0.toFixed(0)} kV`)}</b></span>
              <span><i className="dash" style={{ background: 'var(--text)' }} />{`운전 상전압 E = ${E.toFixed(1)} kV`}</span>
              <span style={{ color: on ? 'var(--bad)' : 'var(--ok)' }}>{on ? `코로나가 생긴다. 손실 ${loss.toFixed(2)} kW/km(선 하나)` : '코로나가 없다. 손실 0'}</span>
            </p>
            <Seg label="전선의 겉면" options={[{ value: 1, label: '매끈한 단선' }, { value: 0.85, label: '연선' }]} value={m0} onChange={setM0} />
            <Seg label="날씨" options={[{ value: 1, label: '맑음' }, { value: 0.8, label: '비' }]} value={m1} onChange={setM1} />
            <Slider label="지름 d" min={1} max={4} step={0.1} value={d} onChange={setD} format={(v) => `${v.toFixed(1)} cm`} />
            <Slider label="선간거리 D" min={3} max={10} step={1} value={Dm} onChange={setDm} format={(v) => `${v} m`} />
            <p className="fig-note">선간전압 154 kV, 상대공기밀도 1, 60 Hz로 셈했다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
