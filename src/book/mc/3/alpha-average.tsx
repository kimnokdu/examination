import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { average, BOUNDARY, ZERO_AT, type Controlled } from './phase-control.math';

const NAME: Record<Controlled, string> = { half: '단상 반파', full: '단상 전파', 'three-half': '3상 반파', 'three-full': '3상 전파' };
const minus = (v: number) => v.toFixed(2).replace('-0.00', '0.00').replace('-', '−');

/** 점호각을 키우면 E_d 가 줄고, 어디까지는 부하에 상관없다가 그 뒤로 저항과 코일이 갈라진다는 것을 알게 된다 */
export default function AlphaAverage() {
  const [kind, setKind] = useState<Controlled>('full');
  const [deg, setDeg] = useState(60);
  const s = makeScale({ x0: 40, x1: 340, y0: 14, y1: 222 }, [0, 180], [-1.45, 1.45]);
  const half = kind === 'half';
  const top = average(kind, 'R', 0);
  const r = (a: number) => (a < ZERO_AT[kind] ? average(kind, 'R', a) : 0);
  const l = (a: number) => average(kind, 'L', a);
  const b = BOUNDARY[kind];
  return (
    <FigFrame title="점호각과 직류 평균전압">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 262" role="img" aria-label="점호각에 따른 직류 평균전압의 곡선">
            <Axes s={s} xTicks={[0, 30, 60, 90, 120, 150, 180]} yTicks={[-1, -0.5, 0, 0.5, 1]} xLabel="점호각 α (°)" yLabel="E_d / E" />
            <line x1={40} y1={s.y(0)} x2={340} y2={s.y(0)} stroke="var(--muted)" strokeWidth={1.2} />
            {b > 0 && <line x1={s.x(b)} y1={14} x2={s.x(b)} y2={222} stroke="var(--text)" strokeWidth={1.6} />}
            {!half && <path d={s.path(l, 0, 180, 180)} fill="none" stroke="var(--accent)" strokeWidth={2.4} strokeDasharray="7 4" />}
            <path d={s.path(r, 0, 180, 360)} fill="none" stroke="var(--flow)" strokeWidth={2.6} />
            <line x1={s.x(deg)} y1={14} x2={s.x(deg)} y2={222} stroke="var(--text)" strokeDasharray="3 3" />
            {!half && <circle cx={s.x(deg)} cy={s.y(l(deg))} r={4.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />}
            <circle cx={s.x(deg)} cy={s.y(r(deg))} r={4.5} fill="var(--flow)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <p className="legend-row">
            <span><i style={{ background: 'var(--flow)' }} />{half ? '저항 부하(환류 다이오드를 단 코일 부하도 같다)' : '저항 부하'}</span>
            {!half && <span><i className="dash" style={{ background: 'var(--accent)' }} />큰 코일(전류가 안 끊김)</span>}
          </p>
          <p className="fig-note" aria-live="polite">
            {htmlSub(half
              ? `다이오드면 ${top.toFixed(2)}E. α = ${deg}°는 ${minus(r(deg))}E.`
              : `다이오드면 ${top.toFixed(2)}E. α = ${deg}°는 저항 ${minus(r(deg))}E, 코일 ${minus(l(deg))}E.`)}
          </p>
          <Slider label="점호각 α" min={0} max={180} step={5} value={deg} onChange={setDeg} format={(v) => `${v}°`} />
          <Seg label="회로" options={(Object.keys(NAME) as Controlled[]).map((k) => ({ value: k, label: NAME[k] }))} value={kind} onChange={setKind} />
          {!half && <p className="fig-note">{b > 0 ? `굵은 세로선은 경계 ${b}°다. ` : ''}음의 값은 부하 쪽에 직류 전원이 있을 때만 나온다.</p>}
        </div>
      )}
    </FigFrame>
  );
}
