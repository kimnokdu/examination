import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { size, voltageAt } from './long-line.math';

const MAX = 800;
const [X0, X1, MID, U] = [40, 340, 122, 48];
const px = (d: number) => X0 + (d / MAX) * (X1 - X0);
const py = (v: number) => MID - v * U;

function Graph({ clock, l, k }: { clock: Clock; l: number; k: number }) {
  useTime(clock);
  const wt = clock.phase * 2 * Math.PI;
  const path = (f: (d: number) => number) => Array.from({ length: 81 }, (_, i) => { const d = (i / 80) * l; return `${i ? 'L' : 'M'}${px(d).toFixed(1)} ${py(f(d)).toFixed(1)}`; }).join('');
  // d 는 송전단에서 잰 거리. 셈은 수전단에서 잰 l − d 로 한다
  const rms = (d: number) => size(l - d, l, k);
  const now = (d: number) => { const e = voltageAt(l - d, l, k); return e.re * Math.cos(wt) - e.im * Math.sin(wt); };
  const end = rms(l);
  return (
    <svg className="viz-svg" viewBox="0 0 360 240" role="img" aria-label="송전단에서 수전단까지의 전압 크기와 지금 순간의 전압">
      {[-1, 0, 1].map((v) => <line key={v} x1={X0} y1={py(v)} x2={X1} y2={py(v)} stroke="var(--line)" strokeWidth={v === 0 ? 1.4 : 1} strokeDasharray={v === 0 ? undefined : '3 3'} />)}
      <line x1={px(l)} y1={py(2)} x2={px(l)} y2={py(-2)} stroke="var(--muted)" strokeWidth={1} />
      <path d={path((d) => -rms(d))} fill="none" stroke="var(--text)" strokeWidth={1.4} opacity={0.45} />
      <path d={path(now)} fill="none" stroke="var(--text)" strokeWidth={1.8} strokeDasharray="6 4" />
      <path d={path(rms)} fill="none" stroke="var(--text)" strokeWidth={2.8} />
      <circle cx={px(0)} cy={py(1)} r={4} fill="var(--text)" />
      <circle cx={px(l)} cy={py(end)} r={4} fill="var(--text)" />
      {[[1, '100'], [0, '0'], [-1, '−100']].map(([v, t]) => <text key={t} x={X0 - 6} y={py(Number(v)) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{t}</text>)}
      {[0, 200, 400, 600, 800].map((d) => <text key={d} x={px(d)} y={234} fontSize="11" textAnchor="middle" fill="var(--muted)">{d === MAX ? `${d} km` : d}</text>)}
      <text x={X0 - 30} y={14} fontSize="12" fill="var(--text)">{`송전단 100%  →  수전단 ${Math.round(end * 100)}%`}</text>
    </svg>
  );
}

const LOADS = [
  { value: 0, label: '무부하' }, { value: 0.5, label: '가벼운 부하' }, { value: 1, label: '고유부하' }, { value: 2, label: '무거운 부하' },
];

/** 긴 선로는 부하가 가벼우면 수전단 쪽 전압이 오르고, 고유부하면 크기가 고르며, 무거우면 내려간다. 길수록 뚜렷하다 */
export default function LineVoltage() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(4, host);
  const [k, setK] = useState(0);
  const [l, setL] = useState(500);
  return (
    <FigFrame title="선로를 따라 변하는 전압" host={host}>
      {() => (
        <>
          <Graph clock={clock} l={l} k={k} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
            <Seg label="부하" options={LOADS} value={k} onChange={setK} />
            <Slider label="선로 길이" min={100} max={MAX} step={20} value={l} onChange={setL} format={(v) => `${v} km`} />
            <p className="fig-note">가로축은 송전단에서 잰 거리이고(본문의 x는 수전단에서 잰다), 세로줄이 수전단이다. 굵은 선은 전압의 크기(실효값), 점선은 지금 순간의 모양(실효값 눈금에 맞춤), 옅은 선은 크기를 아래로 뒤집은 것이다. 무손실 선로, 60 Hz이고 부하는 저항이다. 고유부하의 ½과 2배를 가벼운, 무거운 부하로 정했다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
