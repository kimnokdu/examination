import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Ground } from '../../../visuals/common/symbols';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { junction, waveAt } from './surge.math';

const RATIOS = [0.1, 0.25, 0.5, 1, 2, 4, 10];
type End = 'line' | 'open' | 'short';
const Z1 = 400;
const H = 132;
const x = (u: number) => 180 + u * 162;
const y = (v: number) => 16 + ((2.15 - v) / 3.35) * (H - 22);
const num = (v: number) => { const r = Math.round(v * 100) / 100; return (r === 0 ? 0 : r).toFixed(2).replace('-', '−'); };
type Sample = ReturnType<typeof waveAt>;

/** 이음매 너머가 무엇이냐에 따라 반사파의 부호가 정해지고, 전류의 반사파는 언제나 전압과 반대 부호다 */
export default function WaveJunction() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  useTime(clock);
  const [end, setEnd] = useState<End>('line');
  const [k, setK] = useState(1);
  const ratio = RATIOS[k];
  const z2 = end === 'open' ? Infinity : end === 'short' ? 0 : Z1 * ratio;
  const c = junction(Z1, z2);
  const line = (get: (w: Sample) => number, a: number, b: number) =>
    Array.from({ length: 201 }, (_, i) => { const u = a + ((b - a) * i) / 200; return `${i ? 'L' : 'M'}${x(u).toFixed(1)} ${y(get(waveAt(u, clock.phase, Z1, z2))).toFixed(1)}`; }).join('');
  const plot = (name: string, color: string, total: (w: Sample) => number, inc: (w: Sample) => number, ref: (w: Sample) => number) => (
    <svg className="viz-svg" viewBox={`0 0 360 ${H}`} role="img" aria-label={`선로를 따라 본 ${name}의 입사파, 반사파, 투과파`}>
      <line x1={x(-1)} y1={y(0)} x2={end === 'line' ? x(1) : x(0)} y2={y(0)} stroke="var(--line)" strokeWidth={1.4} />
      {[1, 2].map((v) => <line key={v} x1={x(-1)} y1={y(v)} x2={x(end === 'line' ? 1 : 0)} y2={y(v)} stroke="var(--line)" strokeWidth={0.8} strokeDasharray="2 4" />)}
      <line x1={x(0)} y1={14} x2={x(0)} y2={H - 4} stroke="var(--muted)" strokeWidth={1.4} />
      <path d={line(inc, -1, 0)} fill="none" stroke={color} strokeWidth={1.6} strokeDasharray="7 4" />
      <path d={line(ref, -1, 0)} fill="none" stroke={color} strokeWidth={2} strokeDasharray="2 3" />
      <path d={line(total, -1, 0)} fill="none" stroke={color} strokeWidth={2.8} strokeLinejoin="round" opacity={0.85} />
      {end === 'line' && <path d={line(total, 1e-6, 1)} fill="none" stroke={color} strokeWidth={2.8} strokeLinejoin="round" opacity={0.85} />}
      {end === 'short' && <Ground x={x(0)} y={y(0)} />}
      <text x={x(-1)} y={12} fontSize="13" fill={color}>{name}</text>
      <text x={x(-0.5)} y={12} fontSize="12" textAnchor="middle" fill="var(--muted)">{svgSub('Z_1 선로')}</text>
      <text x={x(0.5)} y={12} fontSize="12" textAnchor="middle" fill="var(--muted)">{end === 'line' ? svgSub('Z_2 선로 (투과파)') : end === 'open' ? '끊긴 끝(개방)' : '땅에 이은 끝(단락)'}</text>
      {[1, 2].map((v) => <text key={v} x={x(-1) - 4} y={y(v) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{v}</text>)}
    </svg>
  );
  return (
    <FigFrame title="이음매에 닿은 진행파" host={host}>
      {() => (
        <div className="fig-body">
          <p className="legend-row">
            <span><i style={{ background: 'var(--muted)' }} />실제 값(합)</span>
            <span><i className="dash" style={{ background: 'var(--muted)' }} />입사파(긴 점선)</span>
            <span>··· 반사파(점)</span>
          </p>
          {plot('전압', 'var(--text)', (w) => w.v, (w) => w.vi, (w) => w.vr)}
          {plot('전류', 'var(--flow)', (w) => w.i, (w) => w.ii, (w) => w.ir)}
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)} %`} />
          <p className="legend-row">
            <span>전압: 반사 <output>{`${num(c.rho)}배`}</output></span><span>투과 <output>{end === 'line' ? `${num(c.tau)}배` : '없음'}</output></span>
          </p>
          <p className="legend-row">
            <span>전류: 반사 <output>{`${num(c.rhoI)}배`}</output></span><span>투과 <output>{end === 'line' ? `${num(c.tauI)}배` : '없음'}</output></span>
          </p>
          <Seg label="이음매 너머" options={[{ value: 'line', label: '다른 선로' }, { value: 'open', label: '개방' }, { value: 'short', label: '단락' }] as const} value={end} onChange={setEnd} />
          {end === 'line' && <Slider label="Z_2 ÷ Z_1" min={0} max={RATIOS.length - 1} step={1} value={k} onChange={setK} format={(i) => `${RATIOS[i]}배`} />}
          <p className="fig-note">높이 1은 입사파의 전압과 전류다. 배수는 입사파에 대한 값이고, 오른쪽을 +로 잡았다. 두 선로의 전파속도는 같게 그렸다.</p>
        </div>
      )}
    </FigFrame>
  );
}
