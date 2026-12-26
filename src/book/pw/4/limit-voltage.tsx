import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { LINE, NORMAL, elementCurrent, elementVoltage, operating, type Element } from './lightning.math';

const s = makeScale({ x0: 46, x1: 340, y0: 22, y1: 214 }, [0, 5], [0, 1800]);
const curve = (kind: Element) =>
  Array.from({ length: 251 }, (_, k) => { const i = k / 50; return `${k ? 'L' : 'M'}${s.x(i).toFixed(1)} ${s.y(Math.min(1800, elementVoltage(i, kind))).toFixed(1)}`; }).join('');

/** 피뢰기의 비직선 특성 때문에 침입파가 커져도 단자전압은 거의 오르지 않는다 */
export default function LimitVoltage() {
  const [ei, setEi] = useState(600);
  const [kind, setKind] = useState<Element>('zno');
  // 화면의 수끼리 맞도록 전류를 먼저 반올림하고 전압은 식으로 낸다
  const i = Math.round(operating(ei, kind).i * 1000) / 1000;
  const v = Math.round(2 * ei - LINE * i);
  const normal = elementCurrent(NORMAL, kind);
  return (
    <FigFrame title="피뢰기의 제한전압 찾기">
      {() => (
        <div className="fig-body">
          <p className="legend-row">
            <span><i style={{ background: 'var(--text)' }} />피뢰기의 특성</span>
            <span><i className="dash" style={{ background: 'var(--muted)' }} />선로가 주는 직선</span>
          </p>
          <svg className="viz-svg" viewBox="0 0 360 246" role="img" aria-label="선로가 주는 직선과 피뢰기 특성 곡선이 만나는 점이 제한전압과 방전전류다">
            <Axes s={s} xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[0, 600, 1200, 1800]} xLabel="방전전류 [kA]" yLabel="단자전압 [kV]" />
            <line x1={s.x(0)} y1={s.y(2 * ei)} x2={s.x((2 * ei) / LINE)} y2={s.y(0)} stroke="var(--muted)" strokeWidth={2} strokeDasharray="7 4" />
            <path d={curve(kind)} fill="none" stroke="var(--text)" strokeWidth={2.6} />
            <path d={`M${s.x(0)} ${s.y(v)}H${s.x(i)}V${s.y(0)}`} fill="none" stroke="var(--line)" strokeWidth={1.4} />
            <circle cx={s.x(i)} cy={s.y(v)} r={5.5} fill="var(--surface)" stroke="var(--text)" strokeWidth={2.4} />
            <circle cx={s.x(0)} cy={s.y(2 * ei)} r={4} fill="var(--muted)" />
            <text x={s.x(5)} y={s.y(1700)} fontSize="12" textAnchor="end" fill="var(--muted)">{`피뢰기가 없으면 ${2 * ei} kV`}</text>
          </svg>
          <p className="legend-row"><span>단자전압<output>{`${v} kV`}</output></span><span>방전전류<output>{`${i.toFixed(3)} kA`}</output></span></p>
          <p className="legend-row"><span>평소 전압 {Math.round(NORMAL)} kV(154 kV 계통의 대지전압 최댓값)일 때의 전류<output>{normal < 0.001 ? '거의 0' : `${normal.toFixed(2)} kA`}</output></span></p>
          <Seg label="저항 소자" options={[{ value: 'zno', label: '비직선 저항' }, { value: 'linear', label: '보통 저항 100 Ω' }] as const} value={kind} onChange={setKind} />
          <Slider label="침입파 e_i" min={300} max={900} step={50} value={ei} onChange={setEi} format={(n) => `${n} kV`} />
          <p className="fig-note">선로 400 Ω의 끝(변압기 앞)에 단 것으로 본다. 직선은 e<sub>a</sub> = 2e<sub>i</sub> − 400i<sub>a</sub> 다(e<sub>a</sub>는 단자전압, e<sub>i</sub>는 침입파로 kV, i<sub>a</sub>는 방전전류로 kA). 수는 예로 든 값이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
