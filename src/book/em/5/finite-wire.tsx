import { useState } from 'react';
import { svgSub } from '../../../visuals/common/sub';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { finite } from './current.math';

const [CX, PY, U] = [180, 58, 50]; // 점 P 와, 거리 a 의 픽셀
const WY = PY + U;
const deg = (b: number) => Math.round((b * 180) / Math.PI);
/** 끝없이 긴 도선을 100 으로 한 값 */
const share = (b1: number, b2: number) => (100 * finite(1, 1, b1, b2)) / finite(1, 1, Math.PI / 2, Math.PI / 2);
const [BX, BW] = [30, 300];

/** 도선의 양 끝을 본 각만 알면 자계가 정해지고, 거리의 몇 배만 뻗어도 끝없이 긴 도선과 거의 같다 */
export default function FiniteWire() {
  const [l1, set1] = useState(1);
  const [l2, set2] = useState(2);
  const [b1, b2] = [Math.atan(l1), Math.atan(l2)];
  const all = Math.round(share(b1, b2));
  const left = Math.round(share(b1, 0));
  const arc = (b: number, k: number) => `M${CX} ${PY + 26}A26 26 0 0 ${k > 0 ? 0 : 1} ${CX + k * 26 * Math.sin(b)} ${PY + 26 * Math.cos(b)}`;
  return (
    <FigFrame title="길이가 정해진 도선의 자계">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 210" role="img" aria-label="점 P에서 도선의 왼쪽 끝과 오른쪽 끝을 본 각, 그리고 끝없이 긴 도선에 견준 자계의 막대">
            {l1 + l2 > 0 && <path d={`M${CX - l1 * U} ${WY}H${CX + l2 * U}`} stroke="var(--m-copper)" strokeWidth={6} fill="none" />}
            <path d={`M${CX} ${PY}V${WY}`} stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="3 3" fill="none" />
            {l1 > 0 && <><path d={`M${CX} ${PY}L${CX - l1 * U} ${WY}`} stroke="var(--ph-a)" strokeWidth={1.8} fill="none" /><path d={arc(b1, -1)} stroke="var(--ph-a)" strokeWidth={2.4} fill="none" /></>}
            {l2 > 0 && <><path d={`M${CX} ${PY}L${CX + l2 * U} ${WY}`} stroke="var(--ph-c)" strokeWidth={1.8} fill="none" /><path d={arc(b2, 1)} stroke="var(--ph-c)" strokeWidth={2.4} fill="none" /></>}
            <circle cx={CX} cy={PY} r={4} fill="var(--text)" />
            <g fontSize="13">
              <text x={CX} y={PY - 12} textAnchor="middle" fill="var(--text)">점 P</text>
              <text x={CX - 34} y={PY - 12} textAnchor="end" fill="var(--ph-a)">{svgSub(`β_1 = ${deg(b1)}°`)}</text>
              <text x={CX + 34} y={PY - 12} fill="var(--ph-c)">{svgSub(`β_2 = ${deg(b2)}°`)}</text>
            </g>
            <text x={CX} y={WY + 20} fontSize="12" textAnchor="middle" fill="var(--muted)">점선이 거리 a</text>
            <text x={BX} y={160} fontSize="12" fill="var(--text)">{`점 P의 자계: 끝없이 긴 도선의 ${all}%`}</text>
            <rect x={BX} y={170} width={BW} height={20} rx={3} fill="none" stroke="var(--muted)" strokeWidth={1.2} />
            <rect x={BX} y={170} width={(BW * share(b1, 0)) / 100} height={20} fill="var(--ph-a)" />
            <rect x={BX + (BW * share(b1, 0)) / 100} y={170} width={(BW * share(0, b2)) / 100} height={20} fill="var(--ph-c)" />
          </svg>
          <p className="legend-row"><span style={{ color: 'var(--ph-a)' }}>■ 왼쪽 도선의 몫 {left}%</span> <span style={{ color: 'var(--ph-c)' }}>■ 오른쪽 도선의 몫 {all - left}%</span></p>
          <Slider label="왼쪽 길이" min={0} max={3} step={0.25} value={l1} onChange={set1} format={(v) => (v === 0 ? '0' : `${v}a`)} />
          <Slider label="오른쪽 길이" min={0} max={3} step={0.25} value={l2} onChange={set2} format={(v) => (v === 0 ? '0' : `${v}a`)} />
          <p className="fig-note">{l1 + l2 === 0 ? '도선이 없으니 자계도 없다.' : l1 === l2 ? '점 P가 도선 한가운데의 맞은편에 있다. 양쪽의 몫이 같다.' : l1 === 0 || l2 === 0 ? '점 P가 도선 끝의 맞은편에 있다. 한쪽의 몫만 남는다. 아무리 길어도 50%를 넘지 못한다.' : '두 각의 sin을 더한 만큼 자계가 생긴다. 각이 90°에 가까워지면 더 늘여도 거의 그대로다.'}</p>
        </div>
      )}
    </FigFrame>
  );
}
