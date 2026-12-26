import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { makeScale } from '../../../visuals/common/plot';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { emfWave, fluxWave, WAVE, type FluxShape } from './induction.math';

const UP = makeScale({ x0: 14, x1: 346, y0: 24, y1: 106 }, [0, 1], [-1.15, 1.15]);
const LOW = makeScale({ x0: 14, x1: 346, y0: 140, y1: 250 }, [0, 1], [-215, 215]);
const HALF = 34;

function Graphs({ clock, shape, k }: { clock: Clock; shape: FluxShape; k: number }) {
  useTime(clock);
  const u = clock.phase;
  const [top, low] = useMemo(() => [UP.path((v) => fluxWave(shape, v, k), 0, 1, 600), LOW.path((v) => emfWave(shape, v, k), 0, 1, 600)], [shape, k]);
  const [flux, e] = [fluxWave(shape, u, k), emfWave(shape, u, k)];
  // 접선: 화면에서의 기울기로 길이가 같은 토막을 긋는다
  const slope = -e / (WAVE.N * WAVE.flux * WAVE.f);
  const [dx, dy] = [UP.x(1) - UP.x(0), slope * (UP.y(1) - UP.y(0))];
  const n = HALF / Math.hypot(dx, dy);
  const [x, y] = [UP.x(u), UP.y(flux)];
  const mWb = flux * WAVE.flux * 1000;
  return (
    <>
      <p className="legend-row">
        <span><i style={{ background: 'var(--ph-b)' }} />자속 Φ<output>{minus(Number(mWb.toFixed(1)) || 0)} mWb</output></span>
        <span><i style={{ background: 'var(--accent)' }} />기전력 e<output>{minus(Math.round(e) || 0)} V</output></span>
      </p>
      <svg className="viz-svg" viewBox="0 0 360 272" role="img" aria-label="위는 자속, 아래는 기전력의 파형. 기전력은 자속의 기울기에 비례하고 부호가 반대다">
        <defs><clipPath id="flux-emf-top"><rect x={14} y={16} width={332} height={98} /></clipPath></defs>
        <text x={14} y={13} fontSize="12" fill="var(--ph-b)">자속 Φ (굵은 토막이 기울기)</text>
        <text x={14} y={133} fontSize="12" fill="var(--accent)">기전력 e</text>
        {[UP, LOW].map((s) => <line key={s.box.y0} x1={14} y1={s.y(0)} x2={346} y2={s.y(0)} stroke="var(--line)" strokeWidth={1.4} />)}
        <path d={top} fill="none" stroke="var(--ph-b)" strokeWidth={2} />
        <path d={low} fill="none" stroke="var(--accent)" strokeWidth={2} />
        {[UP, LOW].map((s) => <line key={s.box.y1} x1={x} y1={s.box.y0} x2={x} y2={s.box.y1} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />)}
        <g clipPath="url(#flux-emf-top)"><line x1={x - n * dx} y1={y - n * dy} x2={x + n * dx} y2={y + n * dy} stroke="var(--text)" strokeWidth={3.4} strokeLinecap="round" /></g>
        <circle cx={x} cy={y} r={4.5} fill="var(--ph-b)" stroke="var(--surface)" strokeWidth={1.5} />
        <circle cx={x} cy={LOW.y(e)} r={4.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />
        {[0, 50, 100].map((t) => <text key={t} x={UP.x(t / 100)} y={267} fontSize="12" textAnchor={t === 0 ? 'start' : t === 100 ? 'end' : 'middle'} fill="var(--muted)">{t === 0 ? '0' : `${t} ms`}</text>)}
      </svg>
    </>
  );
}

/** 기전력은 자속의 크기가 아니라 자속이 변하는 빠르기(기울기)를 따라간다 */
export default function FluxEmf() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [shape, setShape] = useState<FluxShape>('sine');
  const [k, setK] = useState(1);
  const peak = Math.abs(emfWave(shape, shape === 'sine' ? 0 : 0.01, k));
  return (
    <FigFrame title="자속의 파형과 기전력의 파형" host={host}>
      {() => (
        <div className="fig-body">
          <Graphs clock={clock} shape={shape} k={k} />
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)} ms`} label="시간" />
          <Seg label="자속의 파형" options={[{ value: 'sine', label: '사인파' }, { value: 'ramp', label: '곧게 오르내림' }] as const} value={shape} onChange={setShape} />
          <Slider label="주파수" min={1} max={3} step={1} value={k} onChange={setK} format={(v) => `${v * WAVE.f} Hz`} />
          <p className="fig-note">권수 100, 자속의 최댓값 10 mWb인 코일이다. 기전력의 최댓값은 <strong>{Math.round(peak)} V</strong>다. {shape === 'sine' ? '자속이 꼭대기에 있을 때 기전력은 0이다.' : '자속이 곧게 변하는 동안 기전력은 일정하고, 자속이 멈추면 0이다.'} 시간은 80배 느리게 흐른다.</p>
        </div>
      )}
    </FigFrame>
  );
}
