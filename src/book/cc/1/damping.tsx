import { useState } from 'react';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { damping, rlcNumbers, rlcStep, roots } from './rlc.math';

const [E, L, C] = [10, 10e-3, 100e-6];
const SPAN = 20;
const current = makeScale({ x0: 34, x1: 344, y0: 20, y1: 138 }, [0, SPAN], [-1.1, 1.1]);
const voltage = makeScale({ x0: 34, x1: 344, y0: 20, y1: 138 }, [0, SPAN], [0, 21]);
const REFS = [
  { r: 4, name: 'R = 4 Ω', color: 'var(--ph-a)' },
  { r: 20, name: 'R = 20 Ω', color: 'var(--ph-b)' },
  { r: 60, name: 'R = 60 Ω', color: 'var(--ph-c)' },
];
const NAME = { under: '부족제동: 흔들리며 잦아든다', critical: '임계제동: 흔들리지 않는 가장 빠른 것', over: '과제동: 흔들리지 않고 느리다' };
// s 평면. 두 축의 눈금이 같다
const PX = 340 / 9000;
const sx = (re: number) => 10 + (re + 8200) * PX;
const sy = (im: number) => 60 - im * PX;
const W0 = 1000;

/** 저항이 2√(L/C) 보다 작으면 특성근이 켤레 복소수라 흔들리고, 크면 두 실근이라 흔들리지 않는다 */
export default function DampingCompare() {
  const [amps, setAmps] = useState(true);
  const [r, setR] = useState(8);
  const s = amps ? current : voltage;
  const curve = (ohm: number) => s.path((ms) => { const p = rlcStep(E, ohm, L, C, ms / 1000); return amps ? p.i : p.vC; }, 0, SPAN, 400);
  const { alpha, critical } = rlcNumbers(r, L, C);
  const kind = damping(r, L, C);
  const [a, b] = roots(r, L, C);
  const num = (v: number) => minus(String(Math.round(v)));
  const rootText = kind === 'under' ? `${num(a[0]) === '0' ? '' : `${num(a[0])} `}± j${num(a[1])}` : kind === 'critical' ? `${num(a[0])} (겹친 근)` : `${num(a[0])}, ${num(b[0])}`;
  return (
    <FigFrame title="저항이 가르는 세 가지">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 170" role="img" aria-label={`직류를 넣은 RLC 직렬 회로의 ${amps ? '전류' : '콘덴서 전압'}`}>
            <Axes s={s} xTicks={[0, 5, 10, 15, 20]} yTicks={amps ? [-1, -0.5, 0, 0.5, 1] : [0, 5, 10, 15, 20]} xLabel="t [ms]" yLabel={amps ? '전류 i [A]' : '콘덴서 전압 [V]'} />
            <line x1={s.box.x0} y1={s.y(amps ? 0 : E)} x2={s.box.x1} y2={s.y(amps ? 0 : E)} stroke="var(--muted)" strokeDasharray={amps ? undefined : '6 4'} />
            {REFS.map((ref) => <path key={ref.r} d={curve(ref.r)} fill="none" stroke={ref.color} strokeWidth={1.3} strokeDasharray="4 3" />)}
            <path d={curve(r)} fill="none" stroke={amps ? 'var(--flow)' : 'var(--text)'} strokeWidth={2.8} />
          </svg>
          <p className="legend-row" style={{ padding: '0 14px' }}>
            <span><i style={{ background: amps ? 'var(--flow)' : 'var(--text)' }} />고른 R</span>
            {REFS.map((ref) => <span key={ref.r}><i className="dash" style={{ background: ref.color }} />{ref.name}</span>)}
          </p>
          <svg className="viz-svg" viewBox="0 0 360 120" role="img" aria-label={`특성방정식의 두 근: ${rootText}`}>
            <line x1={10} y1={sy(0)} x2={350} y2={sy(0)} stroke="var(--muted)" />
            <line x1={sx(0)} y1={8} x2={sx(0)} y2={112} stroke="var(--muted)" />
            <path d={`M${sx(0)} ${sy(W0)}A${W0 * PX} ${W0 * PX} 0 0 0 ${sx(0)} ${sy(-W0)}`} fill="none" stroke="var(--muted)" strokeDasharray="4 3" />
            <text x={sx(0) + 9} y={13} fontSize="12" fill="var(--muted)">허수</text>
            <text x={10} y={sy(0) + 20} fontSize="12" fill="var(--muted)">실수</text>
            <text x={10} y={16} fontSize="12" fill="var(--text)">{`특성근 s: ${rootText}`}</text>
            {(kind === 'critical' ? [a] : [a, b]).map(([re, im]) => (
              <path key={`${re} ${im}`} d={`M${sx(re) - 5} ${sy(im) - 5}L${sx(re) + 5} ${sy(im) + 5}M${sx(re) - 5} ${sy(im) + 5}L${sx(re) + 5} ${sy(im) - 5}`} stroke="var(--text)" strokeWidth={2.4} fill="none" />
            ))}
          </svg>
          <div className="fig-body">
            <Seg label="보는 양" options={[{ value: true, label: '전류 i' }, { value: false, label: '콘덴서 전압' }]} value={amps} onChange={setAmps} />
            <Slider label="저항 R" min={0} max={80} step={1} value={r} onChange={setR} format={(x) => `${x} Ω`} />
            <p className="fig-note">
              <strong>{r === 0 ? '저항이 없다: 잦아들지 않고 흔들린다' : NAME[kind]}</strong><br />
              {htmlSub(`α = R/2L = ${Math.round(alpha)}, 2√(L/C) = ${Math.round(critical)} Ω. E = 10 V, L = 10 mH, C = 100 μF. 아래는 근의 자리(단위 1/s)이고 점선 호의 반지름은 ω_0 = 1000이다.`)}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
