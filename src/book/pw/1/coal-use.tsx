import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { fuelUse } from './heat.math';

const s = makeScale({ x0: 44, x1: 348, y0: 20, y1: 150 }, [23.5, 45], [0, 900]);
const num = (v: number) => Math.round(v).toLocaleString('en-US');

/** 연료는 출력에 비례하고 열효율과 발열량에 반비례한다. 효율 1 %p의 차이가 하루에 수백 t이 된다 */
export default function CoalUse() {
  const [P, setP] = useState(500);
  const [eta, setEta] = useState(38);
  const [H, setH] = useState(6000);
  // 1시간 동안: 발전 전력량 W [kWh] = 출력 [kW] × 1 h
  const perHour = fuelUse(P * 1000, eta / 100, H) / 1000;
  const oneMore = perHour - fuelUse(P * 1000, (eta + 1) / 100, H) / 1000;
  const curve = s.path((e) => fuelUse(P * 1000, e / 100, H) / 1000);
  return (
    <FigFrame title="발전소는 석탄을 얼마나 먹는가">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 190" role="img" aria-label={`출력 ${P} MW, 열효율 ${eta} 퍼센트에서 한 시간에 ${perHour.toFixed(1)} 톤`}>
            <path d="M44 20 V150 H348" fill="none" stroke="var(--muted)" strokeWidth={1.2} />
            {[0, 300, 600, 900].map((v) => <text key={v} x={39} y={s.y(v) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{v}</text>)}
            {[25, 30, 35, 40, 45].map((v) => <text key={v} x={s.x(v)} y={165} fontSize="11" textAnchor="middle" fill="var(--muted)">{v}</text>)}
            <text x={6} y={12} fontSize="12" fill="var(--muted)">1시간의 석탄 [t]</text>
            <text x={348} y={183} fontSize="12" textAnchor="end" fill="var(--muted)">열효율 η [%]</text>
            <path d={curve} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
            <line x1={s.x(eta)} y1={s.y(perHour)} x2={s.x(eta)} y2={150} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
            <circle cx={s.x(eta)} cy={s.y(perHour)} r={5.5} fill="var(--accent)" stroke="var(--bg)" strokeWidth={1.5} />
          </svg>
          <p className="legend-row">
            <span>1시간 <output>{perHour.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} t</output></span>
            <span>하루 <output>{num(perHour * 24)} t</output></span>
            <span>1 kWh에 <output>{(perHour / P).toFixed(3)} kg</output></span>
          </p>
          <Slider label="출력 P" min={100} max={1000} step={50} value={P} onChange={setP} format={(v) => `${v} MW`} />
          <Slider label="열효율 η" min={25} max={45} step={1} value={eta} onChange={setEta} format={(v) => `${v} %`} />
          <div className="fig-row"><span>발열량</span><Seg label="발열량" options={[4000, 5000, 6000].map((v) => ({ value: v, label: `${v.toLocaleString('en-US')}` }))} value={H} onChange={setH} /></div>
          <p className="fig-note">발열량의 단위는 kcal/kg이고 값은 보기로 정했다. 효율이 {eta} %에서 {eta + 1} %로 1 %p 오르면 하루에 약 {num(oneMore * 24)} t을 덜 쓴다.</p>
        </div>
      )}
    </FigFrame>
  );
}
