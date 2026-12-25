import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { average, BOUNDARY, conductingThyristors, output, type Controlled, type Load } from './phase-control.math';

const TAU = Math.PI * 2;
const RAD = Math.PI / 180;
const PHASE_COLOR = ['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'];
type Three = Extract<Controlled, 'three-half' | 'three-full'>;

/** 점선으로 그리는 전원 전압(E = 1): 반파는 상전압 셋, 전파는 선간전압 여섯 */
function sources(kind: Three) {
  return kind === 'three-half'
    ? [0, 1, 2].map((i) => ({ color: PHASE_COLOR[i], f: (w: number) => Math.SQRT2 * Math.sin(w - (i * TAU) / 3) }))
    : [0, 1, 2, 3, 4, 5].map((i) => ({ color: 'var(--muted)', f: (w: number) => Math.SQRT2 * Math.sin(w + Math.PI / 6 - (i * Math.PI) / 3) }));
}

function Wave({ kind, load, deg, wt }: { kind: Three; load: Load; deg: number; wt: number }) {
  const s = makeScale({ x0: 34, x1: 346, y0: 34, y1: 204 }, [0, TAU], [-1.55, 1.55]);
  const alpha = deg * RAD;
  const f = (w: number) => output(kind, load, w, alpha);
  const mean = average(kind, load, deg);
  const natural = Math.PI / 6;
  const [xa, xb] = [s.x(natural), s.x(natural + alpha)];
  return (
    <svg className="viz-svg" viewBox="0 0 360 224" role="img" aria-label="3상 전원 전압과 부하 전압의 파형, 점호각을 재기 시작하는 자리">
      <line x1={34} y1={s.y(0)} x2={346} y2={s.y(0)} stroke="var(--line)" strokeWidth={1.4} />
      <text x={29} y={s.y(0) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">0</text>
      {sources(kind).map((r, i) => <path key={i} d={s.path(r.f, 0, TAU, 180)} fill="none" stroke={r.color} strokeWidth={1.2} strokeDasharray="4 3" opacity={0.75} />)}
      <line x1={xa} y1={18} x2={xa} y2={204} stroke="var(--muted)" strokeWidth={1.2} />
      <line x1={xb} y1={18} x2={xb} y2={204} stroke="var(--accent)" strokeWidth={1.6} />
      <line x1={xa} y1={24} x2={xb} y2={24} stroke="var(--accent)" strokeWidth={2} />
      <text x={xa - 3} y={14} fontSize="12" textAnchor="end" fill="var(--muted)">30°</text>
      <text x={xb + 4} y={14} fontSize="12" fill="var(--accent)">{`α = ${deg}° 뒤 펄스`}</text>
      <line x1={34} y1={s.y(mean)} x2={346} y2={s.y(mean)} stroke="var(--text)" strokeWidth={1.1} strokeDasharray="7 3" />
      <text x={29} y={Math.abs(mean) < 0.3 ? s.y(0) + (mean < -0.02 ? 19 : -11) : s.y(mean) + 4} fontSize="12" textAnchor="end" fill="var(--text)">{svgSub('E_d')}</text>
      <path d={s.path(f, 0, TAU, 720)} fill="none" stroke="var(--flow)" strokeWidth={2.6} />
      <line x1={s.x(wt)} y1={34} x2={s.x(wt)} y2={204} stroke="var(--text)" strokeDasharray="3 3" />
      <circle cx={s.x(wt)} cy={s.y(f(wt))} r={4.5} fill="var(--flow)" stroke="var(--surface)" strokeWidth={1.5} />
      {[0, 180, 360].map((v) => <text key={v} x={s.x((v * Math.PI) / 180)} y={220} fontSize="11" textAnchor={v === 0 ? 'start' : v === 360 ? 'end' : 'middle'} fill="var(--muted)">{`${v}°`}</text>)}
    </svg>
  );
}

function note(kind: Three, load: Load, deg: number): string {
  const ed = `E_d = ${average(kind, load, deg).toFixed(2).replace('-', '−')}E.`;
  const b = BOUNDARY[kind];
  if (deg <= b) return `${ed} ${b}°까지는 R과 코일의 값이 같다.`;
  if (load === 'R') return `${ed} 전압이 0이면 끊겨 음이 없다.`;
  if (deg <= 90) return `${ed} 음의 토막만큼 평균이 준다.`;
  return `${ed} 부하 쪽 직류 전원이 필요하다.`;
}

function Run({ clock, kind, load, deg }: { clock: Clock; kind: Three; load: Load; deg: number }) {
  useTime(clock);
  const wt = clock.phase * TAU;
  const on = conductingThyristors(kind, load, wt, deg * RAD);
  return (
    <>
      <Wave kind={kind} load={load} deg={deg} wt={wt} />
      <div>
        <p className="legend-row">
          <span><i style={{ background: 'var(--flow)' }} /><bdi>{htmlSub('부하 전압 e_d')}</bdi></span>
          <span><i className="dash" style={{ background: 'var(--muted)' }} />{kind === 'three-half' ? '상전압 a·b·c' : '선간전압 6개'}</span>
          <span style={{ flexBasis: '100%' }}><bdi>{on.length ? htmlSub(`켜짐 ${on.map((t) => t.replace('Th', 'Th_')).join(', ')}`) : '모두 꺼짐'}</bdi></span>
        </p>
        <p className="fig-note" aria-live="polite">{htmlSub(note(kind, load, deg))}</p>
      </div>
    </>
  );
}

/** 3상은 점호각을 30° 늦은 자리에서 재고, 반파는 30°, 전파는 60°를 넘어야 저항과 코일의 파형이 갈라진다는 것을 알게 된다 */
export default function ThreeControl() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [kind, setKind] = useState<Three>('three-half');
  const [load, setLoad] = useState<Load>('R');
  const [deg, setDeg] = useState(60);
  return (
    <FigFrame title="3상 위상제어의 출력 파형" host={host}>
      {() => (
        <div className="fig-body">
          <Run clock={clock} kind={kind} load={load} deg={deg} />
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
          <Slider label="점호각 α" min={0} max={120} step={5} value={deg} onChange={setDeg} format={(v) => `${v}°`} />
          <Seg label="회로" options={[{ value: 'three-half', label: '3상 반파' }, { value: 'three-full', label: '3상 전파' }]} value={kind} onChange={setKind} />
          <Seg label="부하" options={[{ value: 'R', label: '저항 R' }, { value: 'L', label: '저항과 큰 코일' }]} value={load} onChange={setLoad} />
          <p className="fig-note">가로는 a상 전압의 위상이다. E는 반파가 상전압, 전파가 선간전압이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
