import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Ground, Sym, Wire } from '../../../visuals/common/symbols';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { workingC } from './line-constants.math';

const [CS, CM] = [0.005, 0.0013];
const CS_C = 'var(--ph-b)';
const CM_C = 'var(--ph-c)';
const dot = (x: number, y: number, name: string, color = 'var(--m-copper)') => (
  <g>
    <circle cx={x} cy={y} r={7} fill={color} />
    <text x={x - 12} y={y - 4} fontSize="13" textAnchor="end">{name}</text>
  </g>
);

/** 세 선 사이의 선간정전용량을 각 선에서 중성점까지의 값으로 바꾸면 3상은 3배, 단상 2선은 2배가 되어 대지정전용량에 더해진다 */
export default function LineCapacitance() {
  const [phases, setPhases] = useState<1 | 3>(3);
  const [merged, setMerged] = useState(false);
  const C = workingC(CS, CM, phases);
  const k = phases === 3 ? 3 : 2;
  const xs = phases === 3 ? [60, 180, 300] : [100, 260];
  const top = 46;
  const ground = 196;
  return (
    <FigFrame title="대지정전용량과 선간정전용량">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 250" role="img" aria-label="전선 사이와 전선과 땅 사이의 정전용량">
            <line x1={20} y1={ground} x2={340} y2={ground} stroke="var(--muted)" strokeWidth={2} />
            <text x={340} y={ground + 16} fontSize="12" textAnchor="end" fill="var(--muted)">땅(전위 0)</text>
            {!merged ? (
              <>
                {xs.map((x, i) => (
                  <g key={x}>
                    <Sym kind="C" x={x} y={top} rot={90} len={ground - top} color={CS_C} />
                    {dot(x, top, phases === 3 ? 'abc'[i] : ['a', 'b'][i])}
                  </g>
                ))}
                <text x={xs[0] - 14} y={150} fontSize="13" textAnchor="end" fill={CS_C}>{svgSub('C_s')}</text>
                {xs.slice(1).map((x, i) => (
                  <g key={x}>
                    <Sym kind="C" x={xs[i] + 7} y={top + 14} len={x - xs[i] - 14} color={CM_C} />
                    <Wire pts={[[xs[i], top + 6], [xs[i] + 7, top + 14]]} color={CM_C} />
                    <Wire pts={[[x - 7, top + 14], [x, top + 6]]} color={CM_C} />
                  </g>
                ))}
                <text x={(xs[0] + xs[1]) / 2} y={top + 42} fontSize="13" textAnchor="middle" fill={CM_C}>{svgSub('C_m')}</text>
                {phases === 3 && (
                  <>
                    <Wire pts={[[xs[0], top - 7], [xs[0], 14], [152, 14]]} color={CM_C} />
                    <Sym kind="C" x={152} y={14} len={56} color={CM_C} />
                    <Wire pts={[[208, 14], [xs[2], 14], [xs[2], top - 7]]} color={CM_C} />
                    <text x={214} y={34} fontSize="12" fill={CM_C}>{svgSub('C_m')}</text>
                  </>
                )}
              </>
            ) : (
              <>
                {xs.map((x, i) => (
                  <g key={x}>
                    <Sym kind="C" x={x - 22} y={top} rot={90} len={ground - top} color={CS_C} />
                    <Sym kind="C" x={x + 22} y={top} rot={90} len={ground - top} color={CM_C} />
                    <Wire pts={[[x - 22, top], [x + 22, top]]} />
                    {dot(x, top, phases === 3 ? 'abc'[i] : ['a', 'b'][i])}
                    <text x={x - 30} y={96} fontSize="12" textAnchor="end" fill={CS_C}>{svgSub('C_s')}</text>
                    <text x={x + 30} y={170} fontSize="12" textAnchor="start" fill={CM_C}>{svgSub(`${k}C_m`)}</text>
                  </g>
                ))}
              </>
            )}
            <Ground x={180} y={ground} />
            <text x={180} y={240} fontSize="13" textAnchor="middle">{`C = ${CS} + ${k} × ${CM} = ${C.toFixed(4)} μF/km`}</text>
          </svg>
          <div className="fig-body">
            <Seg label="선로" options={[{ value: 3, label: '3상 3선' }, { value: 1, label: '단상 2선' }]} value={phases} onChange={(v) => setPhases(v as 1 | 3)} />
            <Seg label="보기" options={[{ value: false, label: '있는 그대로' }, { value: true, label: '선 하나의 값으로' }]} value={merged} onChange={setMerged} />
            <p className="fig-note">{htmlSub(merged
              ? `선간정전용량은 각 선에서 전위가 0인 점까지의 ${k}배짜리 콘덴서로 바꿔도 충전전류가 같다. 대지정전용량과 나란하므로 더한다.`
              : `${phases === 3 ? '세' : '두'} 선은 저마다 땅과 콘덴서를 이루고(C_s), 선끼리도 콘덴서를 이룬다(C_m). 값은 C_s = ${CS}, C_m = ${CM} μF/km로 정했다.`)}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
