import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { fitting, specificSpeed, speedOf, TYPES } from './turbine.math';

/** 가로축은 비속도의 로그 눈금 */
const LO = 4;
const HI = 2000;
const X = (ns: number) => 74 + (Math.log10(ns / LO) / Math.log10(HI / LO)) * 276;

/** 낙차가 낮은 곳에서 같은 속도로 돌리려면 비속도가 큰 수차가 있어야 한다 */
export default function SpecificSpeed() {
  const [H, setH] = useState(80);
  const [poles, setPoles] = useState(20);
  const [P, setP] = useState(20000);
  const N = speedOf(poles);
  const ns = specificSpeed(N, P, H);
  const fit = fitting(ns, H);
  const at = X(Math.min(HI, Math.max(LO, ns)));
  return (
    <FigFrame title="비속도로 수차 고르기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 180" role="img" aria-label={`비속도 ${ns.toFixed(0)}, 맞는 수차 ${fit.join(', ') || '없음'}`}>
            {[10, 30, 100, 300, 1000].map((v) => (
              <g key={v}>
                <path d={`M${X(v)} 30 V152`} stroke="var(--line)" strokeWidth={1} fill="none" />
                <text x={X(v)} y={166} fontSize="11" textAnchor="middle" fill="var(--muted)">{v}</text>
              </g>
            ))}
            <text x={350} y={178} fontSize="11" textAnchor="end" fill="var(--muted)">비속도 [m·kW], 눈금이 곱으로 커진다</text>
            {TYPES.map((t, i) => {
              const on = fit.includes(t.name);
              return (
                <g key={t.name}>
                  <text x={66} y={47 + i * 30} fontSize="12" textAnchor="end">{t.name}</text>
                  <rect x={X(t.ns[0])} y={36 + i * 30} width={X(t.ns[1]) - X(t.ns[0])} height={15} rx={3} fill={on ? 'var(--ok)' : 'var(--muted)'} opacity={on ? 1 : 0.45} stroke="none" />
                </g>
              );
            })}
            <path d={`M${at} 26 V154`} stroke="var(--text)" strokeWidth={2} fill="none" />
            <text x={Math.min(300, Math.max(120, at))} y={18} fontSize="13" textAnchor="middle">{`N_s = ${ns < 10 ? ns.toFixed(1) : ns.toFixed(0)}`.replace('N_s', '비속도')}</text>
          </svg>
          <p className="legend-row">
            <span>회전속도 <output>{N.toFixed(0)} rpm</output></span>
            <span>맞는 수차 <output>{fit.join(', ') || '없음'}</output></span>
          </p>
          <Slider label="유효낙차 H" min={20} max={500} step={10} value={H} onChange={setH} format={(v) => `${v} m`} />
          <Slider label="발전기 극수" min={8} max={48} step={2} value={poles} onChange={setPoles} format={(v) => `${v}극`} />
          <Seg label="러너 하나의 출력" options={[{ value: 5000, label: '5,000 kW' }, { value: 20000, label: '20,000 kW' }, { value: 50000, label: '50,000 kW' }]} value={P} onChange={setP} />
          <p className="fig-note">60 Hz 발전기에 바로 이었다. 막대 범위와 낙차의 조건은 대략의 값이고, 색이 진해진 줄이 비속도와 낙차가 모두 맞는 수차다.</p>
        </div>
      )}
    </FigFrame>
  );
}
