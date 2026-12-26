import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { SwitchLoop } from './parts/switch-loop';
import { firstOrderArea, rlSeries, type RlMode } from './transient.math';

const E = 10;
const SPAN = 0.5;
const s = makeScale({ x0: 34, x1: 344, y0: 20, y1: 142 }, [0, SPAN], [0, 2.2]);

/** 직렬 RL 의 전류는 시정수 L/R 만큼의 빠르기로 오르고 준다. 처음 기울기 그대로였다면 꼭 τ 에 끝값에 닿는다 */
export default function RlTransient() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  useTime(clock);
  const [mode, setMode] = useState<RlMode>('on');
  const [r, setR] = useState(10);
  const [l, setL] = useState(0.5);
  const t = clock.phase * SPAN;
  const now = rlSeries(mode, E, r, l, t);
  const { tau, i0, iEnd } = now;
  const atTau = rlSeries(mode, E, r, l, tau).i;
  const full = E / r;
  const vR = Math.round(now.vR * 10) / 10;
  const vL = (mode === 'on' ? E : 0) - vR;
  return (
    <FigFrame title="직렬 RL 의 전류" host={host}>
      {() => (
        <>
          <SwitchLoop kind="L" toSource={mode === 'on'} e="10 V" at={1200 * firstOrderArea(i0, iEnd, tau, t)} live={now.i > 0.01 * full} label={`전원, 바꿈 스위치, 저항, 코일의 직렬 회로. 스위치는 ${mode === 'on' ? 'a 에 닿아 전원이 이어져 있다' : 'b 에 닿아 전원을 떼고 단락했다'}`} />
          <svg className="viz-svg" viewBox="0 0 360 178" role="img" aria-label="시간에 따른 전류">
            <Axes s={s} xTicks={[0, 0.1, 0.2, 0.3, 0.4, 0.5]} yTicks={[0, 0.5, 1, 1.5, 2]} xLabel="t [s]" />
            <text x={s.box.x1} y={s.box.y0 - 7} fontSize="11" textAnchor="end" fill="var(--muted)">전류 i [A]</text>
            <line x1={s.box.x0} y1={s.y(full)} x2={s.box.x1} y2={s.y(full)} stroke="var(--muted)" strokeDasharray="6 4" />
            <text x={s.box.x1} y={s.y(full) - 5} fontSize="12" textAnchor="end" fill="var(--muted)">E/R</text>
            <line x1={s.x(tau)} y1={s.box.y0} x2={s.x(tau)} y2={s.box.y1} stroke="var(--ph-a)" strokeDasharray="4 3" />
            <text x={s.x(tau)} y={s.box.y0 - 6} fontSize="12" textAnchor="middle" fill="var(--ph-a)">τ</text>
            <line x1={s.x(0)} y1={s.y(i0)} x2={s.x(tau)} y2={s.y(iEnd)} stroke="var(--ph-a)" strokeWidth={1.6} />
            <path d={s.path((x) => rlSeries(mode, E, r, l, x).i, 0, SPAN, 300)} fill="none" stroke="var(--flow)" strokeWidth={2.6} />
            <circle cx={s.x(tau)} cy={s.y(atTau)} r={4} fill="var(--surface)" stroke="var(--ph-a)" strokeWidth={2} />
            <circle cx={s.x(t)} cy={s.y(now.i)} r={5} fill="var(--flow)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * SPAN).toFixed(2)} s`} label="시간" />
            <Seg label="스위치" options={[{ value: 'on', label: 'a: 전원을 넣는다' }, { value: 'short', label: 'b: 떼며 단락한다' }]} value={mode} onChange={(v) => { setMode(v); clock.seek(0); }} />
            <Slider label="저항 R" min={5} max={20} step={5} value={r} onChange={setR} format={(x) => `${x} Ω`} />
            <Slider label="인덕턴스 L" min={0.25} max={1} step={0.25} value={l} onChange={setL} format={(x) => `${x} H`} />
            <p className="fig-note">
              <strong>{`τ = L/R = ${tau.toFixed(3)} s, i = ${now.i.toFixed(2)} A`}</strong><br />
              {`저항 전압 ${vR.toFixed(1)} V, 코일 전압 ${minus(vL.toFixed(1))} V. 비스듬한 곧은 선은 처음 기울기이고, 속 빈 점은 t = τ 의 전류다. 흐름 점은 전류가 있을 때만 보인다. 실제보다 12배 느리게 보인다.`}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
