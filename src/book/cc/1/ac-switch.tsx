import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { DEG } from './complex.math';
import { acSwitch } from './rlc.math';

const SPAN = 6 * Math.PI;
/** ω = 1 로 잡은 값. RL 은 φ = 75° 가 되게 ωL/R = tan 75° 로 둔다 */
const CIRCUITS = { RL: { r: 1, l: Math.tan(75 * DEG), c: null }, RLC: { r: 0.6, l: 1, c: 0.25 } } as const;
type Kind = keyof typeof CIRCUITS;
const s = makeScale({ x0: 30, x1: 346, y0: 20, y1: 196 }, [0, SPAN], [-2.3, 2.3]);

/** 교류를 넣으면 정상분에 과도분이 얹힌다. RL 은 투입 위상이 임피던스각과 같으면 과도분이 없지만 RLC 는 어느 위상에서도 남는다 */
export default function AcSwitch() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  useTime(clock);
  const [kind, setKind] = useState<Kind>('RL');
  const [deg, setDeg] = useState(0);
  const { r, l, c } = CIRCUITS[kind];
  const theta = deg * DEG;
  const at = (x: number) => acSwitch(r, l, c, theta, x);
  const { im, phi } = at(0);
  const x = clock.phase * SPAN;
  const now = at(x);
  const biggest = Math.max(...Array.from({ length: 381 }, (_, k) => Math.abs(at((k / 380) * SPAN).transient))) / im;
  const none = biggest < 0.005;
  const line = (f: (u: number) => number) => s.path(f, 0, SPAN, 400);
  return (
    <FigFrame title="교류를 넣은 순간부터의 전류" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 228" role="img" aria-label="전압, 전류, 정상분, 과도분의 파형">
            <Axes s={s} xTicks={[0, 2 * Math.PI, 4 * Math.PI, 6 * Math.PI]} yTicks={[-2, -1, 0, 1, 2]} fmtX={(v) => (v ? `${Math.round(v / Math.PI)}π` : '0')} xLabel="ωt" yLabel="정상분 최댓값 = 1" />
            <line x1={s.box.x0} y1={s.y(0)} x2={s.box.x1} y2={s.y(0)} stroke="var(--muted)" />
            <path d={line((u) => Math.sin(u + theta))} fill="none" stroke="var(--text)" strokeWidth={1} opacity={0.45} />
            <path d={line((u) => at(u).steady / im)} fill="none" stroke="var(--ph-b)" strokeWidth={1.6} strokeDasharray="6 4" />
            <path d={line((u) => at(u).transient / im)} fill="none" stroke="var(--ph-c)" strokeWidth={2} />
            <path d={line((u) => at(u).total / im)} fill="none" stroke="var(--flow)" strokeWidth={2.6} />
            <line x1={s.x(x)} y1={s.box.y0} x2={s.x(x)} y2={s.box.y1} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
            <circle cx={s.x(x)} cy={s.y(now.total / im)} r={5} fill="var(--flow)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <p className="legend-row" style={{ padding: '0 14px' }}>
            <span><i style={{ background: 'var(--flow)' }} />전류 i</span>
            <span><i className="dash" style={{ background: 'var(--ph-b)' }} />정상분</span>
            <span><i style={{ background: 'var(--ph-c)' }} />과도분</span>
            <span><i style={{ background: 'var(--text)', opacity: 0.45 }} />전압</span>
          </p>
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * 6).toFixed(1)}π`} label="ωt" />
            <Seg label="회로" options={[{ value: 'RL', label: 'RL 직렬' }, { value: 'RLC', label: 'RLC 직렬' }]} value={kind} onChange={(v) => { setKind(v); clock.seek(0); }} />
            <Slider label="투입 위상 θ" min={0} max={180} step={5} value={deg} onChange={setDeg} format={(a) => `${a}°`} />
            <p className="fig-note">
              <strong>{none ? '과도분이 없다' : `과도분의 가장 큰 값: 정상분 최댓값의 ${biggest.toFixed(2)}배`}</strong><br />
              {htmlSub(`전압 V_m sin(ωt + θ)를 t = 0에 넣는다. 임피던스각 φ = ${Math.round(phi / DEG) < 0 ? '−' : ''}${Math.abs(Math.round(phi / DEG))}°. ${kind === 'RL' ? 'ωL은 R의 3.73배다.' : 'R : ωL : 1/ωC = 0.6 : 1 : 4다. 콘덴서는 비어 있다.'} 전압은 높이의 눈금이 다르다.`)}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
