import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { EVEN_EMF, LOAD, split } from './sync-parallel.math';

const [OX, OY, U] = [40, 34, 190];
const COLORS = ['var(--ph-a)', 'var(--ph-c)'];

/** 원동기 입력은 유효전력의 몫을, 여자는 무효전력의 몫을 옮긴다. 둘의 합은 부하가 정한다 */
export default function LoadSplit() {
  const [p1, setP] = useState(0.6);
  const [k, setK] = useState(1);
  const units = split(p1, EVEN_EMF * k);
  const q1 = units[0].q;
  const end = (p: number, q: number): [number, number] => [OX + p * U, OY + q * U];
  const mid = end(p1, q1);
  const all = end(LOAD.p, LOAD.q);
  return (
    <FigFrame title="두 발전기의 부하 나누기">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 290" role="img" aria-label="단자전압을 기준으로 두 발전기의 전류를 이어 붙이면 언제나 부하전류가 되는 벡터도와, 두 발전기의 기전력과 역률">
            <Arrow x1={OX} y1={OY} x2={OX + 290} y2={OY} color="var(--text)" width={2} head={9} />
            <text x={OX + 296} y={OY + 4} fontSize="13" fill="var(--text)">V</text>
            <Arrow x1={OX} y1={OY} x2={all[0]} y2={all[1]} color="var(--flow)" width={1.6} dashed head={9} />
            <Arrow x1={OX} y1={OY} x2={mid[0]} y2={mid[1]} color={COLORS[0]} width={2.6} head={9} />
            <Arrow x1={mid[0]} y1={mid[1]} x2={all[0]} y2={all[1]} color={COLORS[1]} width={2.6} head={9} />
            <text x={14} y={14} fontSize="12" fill="var(--flow)">점선: 부하전류(그대로)</text>
            <text x={352} y={14} fontSize="12" textAnchor="end" fill="var(--muted)">아래로 갈수록 지상</text>
            {units.map((u, k) => (
              <g key={k}>
                <text x={14 + k * 180} y={230} fontSize="13" fontWeight={700} fill={COLORS[k]}>{svgSub(`${k + 1}호기 I_${k + 1}`)}</text>
                <text x={14 + k * 180} y={247} fontSize="12" fill="var(--text)">{`유효 ${Math.round(u.p * 100)}%, 무효 ${Math.round(u.q * 100)}%`}</text>
                <text x={14 + k * 180} y={264} fontSize="12" fill="var(--text)">{svgSub(`E_${k + 1} = ${u.e.toFixed(2)}, δ = ${Math.round(u.delta)}°`)}</text>
                <text x={14 + k * 180} y={281} fontSize="12" fill="var(--text)">{`역률 ${u.pf.toFixed(2)}(지상)`}</text>
              </g>
            ))}
          </svg>
          <div className="fig-body">
            <Slider label="1호기 원동기" min={0.4} max={0.8} step={0.1} value={p1} onChange={setP} format={(v) => `입력 ${Math.round(v * 100)}%`} />
            <Slider label="1호기 여자" min={0.9} max={1.1} step={0.05} value={k} onChange={setK} format={(v) => `${Math.round(v * 100)}%`} />
            <p className="fig-note">단자전압과 주파수가 그대로이게 2호기의 원동기와 여자를 함께 맞춘다. 여자 막대는 똑같이 나눌 때의 기전력이 100%다. 다른 %는 1대의 정격용량 기준, E는 V를 1로 본 값, {htmlSub('X_s')}는 100%로 정했다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
