import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { SwitchLoop } from './parts/switch-loop';
import { rcSeries, type RcMode } from './transient.math';

const E = 10;
const C = 100e-6;
const SPAN = 0.5;
const s = makeScale({ x0: 40, x1: 344, y0: 20, y1: 150 }, [0, SPAN], [-1.15, 1.15]);

/** 충전과 방전에서 콘덴서 전압은 이어지고 전류는 튄다. 방전 전류는 충전과 방향이 반대다 */
export default function RcTransient() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  useTime(clock);
  const [mode, setMode] = useState<RcMode>('charge');
  const [kohm, setKohm] = useState(1);
  const r = kohm * 1000;
  const t = clock.phase * SPAN;
  const now = rcSeries(mode, E, r, C, t);
  // 흐른 전하(쿨롱). 방전은 거꾸로다
  const moved = C * (now.vC - (mode === 'charge' ? 0 : E));
  const vC = Math.round(now.vC * 10) / 10;
  const vR = (mode === 'charge' ? E : 0) - vC;
  const mA = now.i * 1000;
  const curve = (x: number) => rcSeries(mode, E, r, C, x);
  return (
    <FigFrame title="콘덴서의 충전과 방전" host={host}>
      {() => (
        <>
          <SwitchLoop kind="C" toSource={mode === 'charge'} e="10 V" at={6e5 * moved} live={Math.abs(now.i) > 0.01 * (E / r)} signs={Math.round((now.vC / E) * 4)} label={`전원, 바꿈 스위치, 저항, 콘덴서의 직렬 회로. 지금 ${mode === 'charge' ? '충전' : '방전'} 중이다`} />
          <svg className="viz-svg" viewBox="0 0 360 186" role="img" aria-label="시간에 따른 콘덴서 전압과 전류">
            <Axes s={s} xTicks={[0, 0.1, 0.2, 0.3, 0.4, 0.5]} yTicks={[-1, -0.5, 0, 0.5, 1]} xLabel="t [s]" />
            <text x={s.box.x1} y={s.box.y0 - 7} fontSize="11" textAnchor="end" fill="var(--muted)">최댓값에 대한 비</text>
            <line x1={s.box.x0} y1={s.y(0)} x2={s.box.x1} y2={s.y(0)} stroke="var(--muted)" />
            <line x1={s.x(now.tau)} y1={s.box.y0} x2={s.x(now.tau)} y2={s.box.y1} stroke="var(--muted)" strokeDasharray="4 3" />
            <text x={s.x(now.tau)} y={s.box.y0 - 6} fontSize="12" textAnchor="middle" fill="var(--muted)">τ</text>
            {/* 콘덴서의 보라와 전류의 파랑이 가까워 선의 모양으로도 가른다 */}
            <path d={s.path((x) => curve(x).vC / E, 0, SPAN, 300)} fill="none" stroke="var(--ph-c)" strokeWidth={2.8} strokeDasharray="8 4" />
            <path d={s.path((x) => curve(x).i / (E / r), 0, SPAN, 300)} fill="none" stroke="var(--flow)" strokeWidth={2.4} />
            <circle cx={s.x(t)} cy={s.y(now.vC / E)} r={5} fill="var(--ph-c)" stroke="var(--surface)" strokeWidth={1.5} />
            <circle cx={s.x(t)} cy={s.y(now.i / (E / r))} r={5} fill="var(--flow)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <p className="legend-row" style={{ padding: '0 14px' }}>
            <span><i className="dash" style={{ background: 'var(--ph-c)' }} />콘덴서 전압<output>{`${vC.toFixed(1)} V`}</output></span>
            <span><i style={{ background: 'var(--flow)' }} />전류 i<output>{`${minus((Math.abs(mA) < 0.005 ? 0 : mA).toFixed(2))} mA`}</output></span>
          </p>
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * SPAN).toFixed(2)} s`} label="시간" />
            <Seg label="스위치" options={[{ value: 'charge', label: 'a: 충전' }, { value: 'discharge', label: 'b: 방전' }]} value={mode} onChange={(v) => { setMode(v); clock.seek(0); }} />
            <Slider label="저항 R" min={0.5} max={2} step={0.5} value={kohm} onChange={setKohm} format={(x) => `${x} kΩ`} />
            <p className="fig-note">{htmlSub(`τ = RC = ${now.tau.toFixed(2)} s (C = 100 μF), 저항 전압 ${minus(vR.toFixed(1))} V. 그래프는 v_C를 E로, i를 E/R로 나눈 값이다. 화살표 i 쪽이 +다. 실제보다 12배 느리게 보인다.`)}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
