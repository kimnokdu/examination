import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Txt } from '../../../visuals/common/symbols';
import { htmlSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { REG, regulator } from './special-cage.math';

/** 그림의 1 V */
const K = 1.05;
const [X0, Y0] = [40, 92];

/** 3상은 크기가 일정한 전압을 돌려서, 단상은 전압의 크기를 바꾸어 더한다 */
export default function InductionRegulator() {
  const [three, setThree] = useState(true);
  const [alpha, setAlpha] = useState(60);
  const q = regulator(alpha, three);
  const tip = X0 + REG.V1 * K;
  const end = [X0 + q.v[0] * K, Y0 - q.v[1] * K] as const;
  const e = Math.hypot(...q.e);
  const shift = Math.abs(q.shift) < 0.05 ? 0 : q.shift;
  return (
    <FigFrame title="유도전압조정기의 전압">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 176" role="img" aria-label="전원 전압에 직렬권선의 전압을 더한 벡터 그림">
            {three ? <circle cx={tip} cy={Y0} r={REG.E2 * K} fill="none" stroke="var(--muted)" strokeDasharray="4 3" /> : <path d={`M${tip - REG.E2 * K} ${Y0 - 9}V${Y0 + 9}M${tip + REG.E2 * K} ${Y0 - 9}V${Y0 + 9}`} stroke="var(--muted)" strokeWidth={1.4} />}
            {/* 단상은 세 전압이 한 줄에 겹치므로 아래위로 벌려 놓는다 */}
            <Arrow x1={X0} y1={Y0 + (three ? 0 : 8)} x2={tip} y2={Y0 + (three ? 0 : 8)} color="var(--ph-b)" width={2.6} head={10} />
            <Arrow x1={X0} y1={three ? Y0 : Y0 - 8} x2={end[0]} y2={three ? end[1] : Y0 - 8} color="var(--text)" width={3} head={11} />
            {e > 1 && <Arrow x1={tip} y1={three ? Y0 : Y0 + 8} x2={end[0]} y2={three ? end[1] : Y0 + 8} color="var(--ph-a)" width={2.8} head={10} />}
            <circle cx={X0} cy={Y0} r={2.6} fill="currentColor" />
            <Txt x={X0 + 74} y={Y0 + REG.E2 * K + 22} color="var(--ph-b)">{`전원 V_1 = ${REG.V1} V`}</Txt>
            <Txt x={tip} y={Y0 + REG.E2 * K + 22} color="var(--ph-a)">{three ? `직렬권선 E_2 = ${REG.E2} V` : `더하는 전압 ${minus(Math.round(q.e[0]))} V`}</Txt>
            <Txt x={X0 + 74} y={28}>{`나가는 전압 V_2 = ${Math.round(q.V2)} V`}</Txt>
          </svg>
          <div className="fig-body">
            <p className="fig-note" style={{ minHeight: 0 }} aria-live="polite">{htmlSub(three ? `E_2의 크기는 그대로이고 방향만 돈다. ${shift === 0 ? '지금은 V_2와 V_1의 위상이 같다' : `V_2는 V_1보다 ${Math.abs(shift).toFixed(1)}° ${shift > 0 ? '앞선다' : '늦는다'}`}.` : '더하는 전압은 E_2 cos α 로 크기만 변한다. V_1과 V_2의 위상이 늘 같다.')}</p>
            <Seg label="상수" options={[{ value: true, label: '3상' }, { value: false, label: '단상' }]} value={three} onChange={setThree} />
            <Slider label="회전자를 돌린 각 α" min={-180} max={180} step={10} value={alpha} onChange={setAlpha} format={(v) => `${v < 0 ? '−' : ''}${Math.abs(v)}°`} />
            <p className="fig-note">각은 전기각이다. 전원 200 V에 직렬권선의 최대 전압 40 V로 셈했다. {three ? '점선은 V₂의 끝이 움직이는 길이다.' : '겹치는 화살표를 아래위로 벌려 놓았다. 세로 금은 V₂의 끝이 움직이는 양 끝이다.'}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
