import { useState } from 'react';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { best, idle, torques } from './single-phase.math';

const sc = makeScale({ x0: 34, x1: 346, y0: 24, y1: 206 }, [-1, 1], [-10, 10]);
const TIMES = [1, 3, 8] as const;
const TOP = Object.fromEntries(TIMES.map((k) => [k, best(k).T]));
const FREE = Object.fromEntries(TIMES.map((k) => [k, idle(k)]));
/** 화면의 세 값이 그대로 더해도 맞도록, 합은 두 값의 차로 적는다 */
const one = (v: number) => Math.round(v * 10) / 10;

/** 멈춰 있을 때만 두 토크가 비기고, 2차 저항을 키우면 최대 토크가 줄어든다 */
export default function TwoTorques() {
  const [n, setN] = useState(0);
  const [k, setK] = useState<(typeof TIMES)[number]>(1);
  const t = torques(n, k);
  const [f, b] = [one(t.fwd), one(-t.back)];
  const net = one(f - b);
  return (
    <FigFrame title="단상 유도전동기의 토크">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 242" role="img" aria-label="회전속도에 따른 정방향, 역방향 토크와 그 합">
            <Axes s={sc} xTicks={[-1, -0.5, 0, 0.5, 1]} yTicks={[-10, -5, 0, 5, 10]} xLabel="회전속도 ÷ 동기속도" yLabel="토크 [N·m]" />
            <path d={`M34 ${sc.y(0)}H346M${sc.x(0)} 24V206`} stroke="var(--muted)" strokeWidth={1} />
            <path d={sc.path((x) => torques(x, k).fwd)} fill="none" stroke="var(--ph-b)" strokeWidth={1.8} />
            <path d={sc.path((x) => torques(x, k).back)} fill="none" stroke="var(--ph-c)" strokeWidth={1.8} strokeDasharray="7 3" />
            <path d={sc.path((x) => torques(x, k).net)} fill="none" stroke="var(--force)" strokeWidth={2.8} />
            <circle cx={sc.x(n)} cy={sc.y(t.fwd)} r={3.6} fill="var(--ph-b)" />
            <circle cx={sc.x(n)} cy={sc.y(t.back)} r={3.6} fill="var(--ph-c)" />
            <circle cx={sc.x(n)} cy={sc.y(t.net)} r={5.2} fill="var(--bg)" stroke="var(--force)" strokeWidth={2.4} />
          </svg>
          <div className="fig-body">
            <p className="legend-row"><span><i style={{ background: 'var(--ph-b)' }} />가는 실선: 정방향</span><span><i className="dash" style={{ background: 'var(--ph-c)' }} />점선: 역방향</span><span><i style={{ background: 'var(--force)' }} />굵은 선: 합</span></p>
            <p className="fig-note" style={{ minHeight: 0 }} aria-live="polite">{`정방향 슬립 ${t.s.toFixed(2)}, 역방향 슬립 ${t.sb.toFixed(2)}. 토크는 ${f.toFixed(1)} − ${b.toFixed(1)} = ${minus(net.toFixed(1))} N·m다.`}{n === 0 && ' 멈춰 있으면 비긴다.'}</p>
            <Slider label="속도의 비" min={-0.95} max={0.95} step={0.05} value={n} onChange={(v) => setN(Math.abs(v) < 0.02 ? 0 : v)} format={(v) => minus(v.toFixed(2))} />
            <Seg label="2차 저항" options={TIMES.map((value) => ({ value, label: value === 1 ? '2차 저항 그대로' : `${value}배` }))} value={k} onChange={setK} />
            <p className="fig-note">{`이 저항에서 최대 토크는 ${TOP[k].toFixed(1)} N·m, 토크가 0이 되는 속도는 동기속도의 ${FREE[k].toFixed(3)}배다. 220 V, 60 Hz, 4극으로 정한 모형이다.`}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
