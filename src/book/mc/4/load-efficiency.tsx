import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { bestLoad, copperAt, efficiency } from './loss.math';

const [PN, PC] = [10000, 200];
const loss = makeScale({ x0: 44, x1: 344, y0: 18, y1: 108 }, [0, 1.25], [0, 320]);
const eta = makeScale({ x0: 44, x1: 344, y0: 138, y1: 216 }, [0, 1.25], [94, 100]);

/** 부하율을 움직이면 효율이 철손과 동손이 같아지는 곳에서 가장 높다 */
export default function LoadEfficiency() {
  const [m, setM] = useState(0.4);
  const [pi, setPi] = useState(128);
  const [pf, setPf] = useState(1);
  const best = bestLoad(pi, PC);
  const at = (x: number) => 100 * efficiency(PN, pf, pi, PC, x);
  const cu = Math.round(copperAt(PC, m));
  return (
    <FigFrame title="부하율과 효율">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 248" role="img" aria-label="부하율에 따른 철손, 동손, 효율의 그래프">
            <Axes s={loss} yTicks={[0, 100, 200, 300]} yLabel="손실 [W]" />
            <Axes s={eta} xTicks={[0, 0.25, 0.5, 0.75, 1, 1.25]} yTicks={[94, 96, 98, 100]} yLabel="효율 [%]" xLabel="부하율 m" />
            {[loss, eta].map((g) => <path key={g.box.y0} d={`M${g.x(best)} ${g.box.y0} V${g.box.y1}`} stroke="var(--ok)" strokeDasharray="5 3" strokeWidth={1.4} />)}
            <path d={loss.path(() => pi)} fill="none" stroke="var(--ph-c)" strokeWidth={2.4} />
            <path d={loss.path((x) => copperAt(PC, x))} fill="none" stroke="var(--ph-a)" strokeWidth={2.4} />
            <path d={eta.path(at, 0.02)} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
            {[loss, eta].map((g) => <line key={g.box.y0} x1={g.x(m)} y1={g.box.y0} x2={g.x(m)} y2={g.box.y1} stroke="var(--text)" strokeDasharray="3 3" />)}
            <circle cx={loss.x(m)} cy={loss.y(pi)} r={4.5} fill="var(--ph-c)" />
            <circle cx={loss.x(m)} cy={loss.y(copperAt(PC, m))} r={4.5} fill="var(--ph-a)" />
            {at(m) >= 94 && <circle cx={eta.x(m)} cy={eta.y(at(m))} r={4.5} fill="var(--accent)" />}
            <text x={350} y={12} fontSize="12" textAnchor="end" fill="var(--ok)">{svgSub(`초록 점선: P_i = m²P_c 인 m = ${best.toFixed(2)}`)}</text>
          </svg>
          <div className="fig-body">
            <p className="legend-row"><span><i style={{ background: 'var(--ph-c)' }} />철손</span><span><i style={{ background: 'var(--ph-a)' }} />동손</span><span><i style={{ background: 'var(--accent)' }} />효율</span></p>
            <Slider label="부하율 m" min={0.05} max={1.25} step={0.05} value={m} onChange={setM} format={(v) => v.toFixed(2)} />
            <Slider label="철손" min={50} max={200} step={2} value={pi} onChange={setPi} format={(v) => `${v} W`} />
            <Seg label="부하의 역률" options={[{ value: 1, label: '역률 1' }, { value: 0.8, label: '역률 0.8' }, { value: 0.6, label: '역률 0.6' }]} value={pf} onChange={setPf} />
            <p className="fig-note">10 kVA, 전부하 동손 200 W. 지금 철손 {pi} W, 동손 {cu} W, 효율 <strong>{at(m).toFixed(2)}%</strong>. {Math.abs(m - best) < 0.026 ? '두 손실이 거의 같아 효율이 가장 높은 곳이다.' : m < best ? '철손이 더 크다. 부하를 늘리면 효율이 오른다.' : '동손이 더 크다. 부하를 늘리면 효율이 내린다.'}{at(m) < 94 ? ' 효율의 점은 그래프 아래로 벗어났다.' : ''}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
