import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { HBar } from '../../../visuals/common/HBar';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { outputs, theoryPower } from './hydro.math';

const WATER = 'var(--pole-s)';
const EFF = { high: [0.9, 0.97], low: [0.8, 0.95], none: [1, 1] } as const;
const MAX = theoryPower(60, 100);
const num = (v: number) => Math.round(v).toLocaleString('en-US');

/** 출력은 유량과 낙차의 곱에 비례하고, 효율만큼씩 줄어든다 */
export default function HeadOutput() {
  const [Q, setQ] = useState(20);
  const [H, setH] = useState(50);
  const [eff, setEff] = useState<keyof typeof EFF>('high');
  const [et, eg] = EFF[eff];
  const o = outputs(Q, H, et, eg);
  const tail = 122;
  const top = tail - H;
  const w = 3 + Q * 0.2;
  const bar = (v: number) => (168 * v) / MAX;
  return (
    <FigFrame title="낙차와 유량을 바꾸면 출력은">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 236" role="img" aria-label={`유량 ${Q}, 낙차 ${H}일 때 발전기 출력 ${num(o.generator)} kW`}>
            <path d={`M20 ${top} H100 V${top + 14} H20 Z`} fill={WATER} opacity={0.5} />
            <path d={`M18 ${top - 4} V${top + 14} H100 V${top - 4}`} fill="none" stroke="var(--text)" strokeWidth={1.5} />
            <path d={`M100 ${top + 8} L206 ${tail - 6}`} stroke={WATER} strokeWidth={w} fill="none" />
            <circle cx={214} cy={tail - 6} r={11} fill="var(--m-steel)" stroke="var(--text)" strokeWidth={1.5} />
            <path d={`M206 ${tail} H300`} stroke={WATER} strokeWidth={5} fill="none" />
            <text x={214} y={tail + 17} fontSize="12" textAnchor="middle">수차</text>
            <path d={`M100 ${top} H336 M300 ${tail} H336`} stroke="var(--muted)" strokeWidth={1} strokeDasharray="4 3" fill="none" />
            <Arrow x1={330} y1={(top + tail) / 2} x2={330} y2={top} color="var(--text)" width={1.5} />
            <Arrow x1={330} y1={(top + tail) / 2} x2={330} y2={tail} color="var(--text)" width={1.5} />
            <text x={322} y={(top + tail) / 2 + 4} fontSize="12" textAnchor="end">H = {H} m</text>
            <text x={20} y={14} fontSize="12">Q = {Q} m³/s (관의 굵기)</text>
            <HBar x={96} y={150} name="이론 출력" value={`${num(o.theory)} kW`} width={bar(o.theory)} color="var(--muted)" />
            <HBar x={96} y={178} name="수차 출력" value={`${num(o.turbine)} kW`} width={bar(o.turbine)} color="var(--ph-a)" />
            <HBar x={96} y={206} name="발전기 출력" value={`${num(o.generator)} kW`} width={bar(o.generator)} color="var(--ph-c)" />
          </svg>
          <Slider label="유량 Q" min={10} max={60} step={5} value={Q} onChange={setQ} format={(v) => `${v} m³/s`} />
          <Slider label="유효낙차 H" min={20} max={100} step={5} value={H} onChange={setH} format={(v) => `${v} m`} />
          <p className="fig-note">그림은 손실낙차가 없다고 보아 두 수면의 차를 그대로 유효낙차 H로 그렸다.</p>
          <Seg label="효율" options={[{ value: 'high', label: 'η_t 0.90, η_g 0.97' }, { value: 'low', label: 'η_t 0.80, η_g 0.95' }, { value: 'none', label: '손실 없음' }]} value={eff} onChange={setEff} />
        </div>
      )}
    </FigFrame>
  );
}
