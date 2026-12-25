import { useState } from 'react';
import { HBar } from '../../../visuals/common/HBar';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { IRON, ironLoss } from './loss.math';

/** 가장 큰 값(전압 110%, 40 Hz)의 막대 길이가 200 */
const WIDE = 200 / (ironLoss(1.1, 40).ph + ironLoss(1.1, 40).pe);

/** 전압과 주파수를 바꾸면 히스테리시스손과 와류손이 저마다 어떻게 변하는가 */
export default function IronLoss() {
  const [v, setV] = useState(100);
  const [f, setF] = useState(60);
  const x = ironLoss(v / 100, f);
  const [ph, pe] = [Math.round(x.ph), Math.round(x.pe)];
  const rows = [
    { name: '자속밀도 B_m', value: `${Math.round(100 * x.b)}%`, w: 100 * x.b, color: 'var(--ph-b)' },
    { name: '히스테리시스손', value: `${ph} W`, w: ph * WIDE, color: 'var(--ph-a)' },
    { name: '와류손', value: `${pe} W`, w: pe * WIDE, color: 'var(--ph-c)' },
    { name: '철손(둘의 합)', value: `${ph + pe} W`, w: (ph + pe) * WIDE, color: 'var(--accent)' },
  ];
  return (
    <FigFrame title="전압, 주파수와 철손">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 140" role="img" aria-label="전압과 주파수에 따른 자속밀도, 히스테리시스손, 와류손, 철손의 막대">
            {rows.map((r, i) => <HBar key={r.name} x={100} y={8 + i * 33} h={20} name={r.name} value={r.value} width={r.w} color={r.color} />)}
          </svg>
          <div className="fig-body">
            <Slider label="전압(정격의)" min={50} max={110} step={5} value={v} onChange={setV} format={(n) => `${n}%`} />
            <Slider label="주파수 f" min={40} max={70} step={5} value={f} onChange={setF} format={(n) => `${n} Hz`} />
            <p className="fig-note">60 Hz, 정격전압에서 {IRON.ph} W와 {IRON.pe} W인 변압기다. 자속밀도 100%가 정격값이다. {x.b > 1.05 ? '자속밀도가 정격을 넘었다. 실제 철심은 포화해 여자전류까지 크게 는다.' : '히스테리시스손은 자속밀도의 제곱에 비례한다고 어림해 그렸다.'}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
