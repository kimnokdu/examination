import { useState } from 'react';
import { Vectors } from '../../../motion/Vectors';
import { Slider } from '../../../visuals/common/Slider';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { SH, shunt3 } from './three-phase.math';

const DEG = 180 / Math.PI;
const [PV, PA] = [700, 88];

/** 조정전압의 크기는 속도를, 위상은 역률을 바꾼다 */
export default function Shunt3Phasor() {
  const [ec, setEc] = useState(0.3);
  const [psi, setPsi] = useState(3);
  const v = shunt3(ec, psi);
  const drop = Math.hypot(...v.drop);
  const now = Math.abs(v.q) < 0.03 ? '' : v.q < 0 ? ' 지상' : ' 진상';
  return (
    <FigFrame title="3상 분권의 벡터도">
      {() => (
        <div className="fig-body">
          <p className="legend-row"><span>슬립 s<output>{v.s.toFixed(2)}</output></span><span>1차 역률<output>{v.pf.toFixed(2)}{now}</output></span></p>
          <svg className="viz-svg" viewBox="0 0 360 286" role="img" aria-label="위는 2차 회로의 전압, 아래는 1차로 환산한 전류의 벡터도">
            <Txt x={8} y={14} anchor="start" color="var(--muted)">2차 회로의 전압</Txt>
            <Vectors cx={24} cy={46} list={[
              { label: 'sE_2', color: 'var(--text)', len: v.s * PV, deg: 0, width: 5 },
              { label: 'E_c', color: 'var(--accent)', len: ec * PV, deg: -psi },
              { label: 'I_2r_2', color: 'var(--ph-a)', len: drop * PV, deg: Math.atan2(v.drop[1], v.drop[0]) * DEG, from: 'E_c' },
            ]} />
            <Txt x={8} y={122} anchor="start" color="var(--muted)">1차로 환산한 전류</Txt>
            <path d="M250 206H336" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 4" />
            <Txt x={336} y={224} anchor="end" color="var(--muted)">전압의 방향</Txt>
            <Vectors cx={110} cy={206} list={[
              { label: 'I_1', color: 'var(--flow)', len: Math.hypot(1, v.q) * PA, deg: Math.atan2(v.q, 1) * DEG, width: 5 },
              { label: 'I_0', color: 'var(--ph-b)', len: SH.I0 * PA, deg: -90 },
              { label: 'I_2', color: 'var(--ph-c)', len: Math.hypot(1, v.lead) * PA, deg: Math.atan2(v.lead, 1) * DEG, from: 'I_0' },
            ]} />
          </svg>
          <Slider label="조정전압 E_c" min={0.1} max={0.35} step={0.05} value={ec} onChange={setEc} format={(x) => `${x.toFixed(2)}E₂`} />
          <Slider label="늦춘 각" min={0} max={12} step={1} value={psi} onChange={setPsi} format={(x) => `${x}°`} />
          <p className="fig-note">동기속도보다 느린 쪽에서 같은 토크를 낼 때를 견주었다. 굵은 화살표가 합이다. 슬립 주파수가 낮아 2차 리액턴스는 무시했고, 저항강하는 크게 잡았다.</p>
        </div>
      )}
    </FigFrame>
  );
}
