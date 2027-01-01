import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { arcPath } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { run } from './series-motor.math';

/** 1 V 와 1 A 의 길이 */
const [PV, PA] = [2.1, 9];
const [X0, Y0] = [70, 222];

/** 빨라질수록 속도기전력이 커져 전압과 전류 사이의 각이 준다. 보상권선은 세로 변을 줄인다 */
export default function SeriesPhasor() {
  const [n, setN] = useState(1);
  const [comp, setComp] = useState(false);
  const r = run(n, comp);
  const [xe, xr, yt] = [X0 + r.E * PV, X0 + (r.E + r.IR) * PV, Y0 - r.IX * PV];
  const [ux, uy] = [(xr - X0) / (100 * PV), (Y0 - yt) / (100 * PV)];
  const [lx, ly] = [X0 + 0.55 * (xr - X0) - 13 * uy, Y0 - 0.55 * (Y0 - yt) - 13 * ux + 4];
  return (
    <FigFrame title="단상 직권의 벡터도">
      {() => (
        <div className="fig-body">
          <p className="legend-row"><span>전류<output>{r.I.toFixed(1)} A</output></span><span>역률 cos θ<output>{r.pf.toFixed(2)}</output></span><span>출력<output>{Math.round(r.P)} W</output></span><span>토크<output>{r.T.toFixed(2)}배</output></span></p>
          <svg className="viz-svg" viewBox="0 0 360 276" role="img" aria-label="전류를 기준으로 속도기전력, 저항강하, 리액턴스강하와 전원 전압을 그린 벡터도">
            <path d={arcPath(X0, Y0, 30, 0, r.theta)} fill="none" stroke="var(--muted)" strokeWidth={1.3} />
            {r.E > 0.5 && <Arrow x1={X0} y1={Y0} x2={xe} y2={Y0} color="var(--ph-b)" width={3} />}
            <Arrow x1={xe} y1={Y0} x2={xr} y2={Y0} color="var(--ph-a)" width={3} />
            <Arrow x1={xr} y1={Y0} x2={xr} y2={yt} color="var(--ph-c)" width={3} />
            <Arrow x1={X0} y1={Y0} x2={xr} y2={yt} color="var(--text)" width={2.6} />
            <Arrow x1={X0} y1={Y0 + 34} x2={X0 + r.I * PA} y2={Y0 + 34} color="var(--flow)" width={2.6} />
            {r.E > 0.5 && <Txt x={(X0 + xe) / 2} y={Y0 + 18} size={13} color="var(--ph-b)">E</Txt>}
            <Txt x={(xe + xr) / 2} y={Y0 + 18} size={13} color="var(--ph-a)">IR</Txt>
            <Txt x={xr + 9} y={(Y0 + yt) / 2 + 4} anchor="start" size={13} color="var(--ph-c)">IX</Txt>
            <Txt x={lx} y={ly} anchor="end" size={13} color="var(--text)">V</Txt>
            <Txt x={X0 + r.I * PA + 8} y={Y0 + 39} anchor="start" size={13} color="var(--flow)">I</Txt>
            <Txt x={X0 - 8} y={Y0 - 4} anchor="end" size={13} color="var(--muted)">θ</Txt>
          </svg>
          <Seg label="보상권선" options={[{ value: false, label: '보상권선 없음' }, { value: true, label: '보상권선 있음' }]} value={comp} onChange={setComp} />
          <Slider label="속도" min={0} max={2} step={0.05} value={n} onChange={setN} format={(v) => `${v.toFixed(2)}배`} />
          <p className="fig-note">전원은 100 V로 일정하고 속도 1배가 정격속도다. 전류 I는 겹치지 않게 아래로 내려 그렸고 전압과 눈금이 다르다. 토크는 보상권선 없이 정격속도로 돌 때의 몇 배인지 적었다.</p>
        </div>
      )}
    </FigFrame>
  );
}
