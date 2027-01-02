import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';

type Where = 'at' | 'near' | 'far';
const OPTIONS = [{ value: 'at', label: '분기점에' }, { value: 'near', label: '3 m까지' }, { value: 'far', label: '거리 제한 없이' }] as const;

/** 분기점 O 의 자리와 장치 P2 의 윗끝. 세로 1 m 가 22 px (거리 제한 없음은 줄여 그린다) */
const OY = 44;
const TOP: Record<Where, number> = { at: OY + 6, near: OY + 66, far: OY + 130 };

const SAY: Record<Where, readonly [string, string]> = {
  at: ['원칙. 허용전류가 줄어드는 곳에 단다.', '원칙. 분기점에 단다.'],
  near: ['O와 P_2 사이에 다른 분기·콘센트가 없고, 단락·화재·인체 위험을 최소화해 시설한 경우', 'O와 P_2 사이에 다른 분기·콘센트가 없고, 단락·화재·인체 위험이 최소화될 경우'],
  far: ['사이에 다른 분기·콘센트가 없고, 분기회로의 단락보호가 이루어지고 있는 경우', 'O에서 P_2까지의 도체가 전원측 P_1에 의해 단락보호가 되는 경우'],
};

/** 분기회로의 보호장치를 어디까지 옮겨 달 수 있고 그때 무엇이 필요한지 보인다 */
export default function BranchPosition() {
  const [where, setWhere] = useState<Where>('near');
  const top = TOP[where];
  return (
    <FigFrame title="분기회로의 보호장치를 다는 곳">
      {() => (
        <div className="fig-body">
          <Seg label="다는 곳" options={OPTIONS} value={where} onChange={setWhere} />
          <svg className="viz-svg" viewBox="0 0 360 240" role="img" aria-label="간선의 분기점 O 와 분기회로의 보호장치 P2 의 자리">
            <path d={`M10 ${OY}H36M82 ${OY}H340`} stroke="var(--text)" strokeWidth={4} fill="none" />
            <path d={`M340 ${OY - 7}L352 ${OY}L340 ${OY + 7}Z`} fill="var(--text)" />
            <rect x={36} y={OY - 13} width={46} height={26} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.8} />
            <text x={59} y={OY + 5} fontSize="13" textAnchor="middle" fill="var(--text)">{svgSub('P_1')}</text>
            <text x={140} y={OY - 12} fontSize="13" textAnchor="middle" fill="var(--text)">{svgSub('굵은 간선 S_1')}</text>
            <circle cx={230} cy={OY} r={5} fill="var(--accent)" />
            <text x={230} y={OY - 12} fontSize="13" textAnchor="middle" fill="var(--accent)">분기점 O</text>
            <path d={`M230 ${OY}V${top}M230 ${top + 28}V226`} stroke="var(--text)" strokeWidth={2} fill="none" />
            <path d="M224 220L230 232L236 220Z" fill="var(--text)" />
            <rect x={207} y={top} width={46} height={28} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.8} />
            <text x={230} y={top + 19} fontSize="13" textAnchor="middle" fill="var(--text)">{svgSub('P_2')}</text>
            {where !== 'at' && (
              <g>
                <text x={240} y={OY + 26} fontSize="12" fill="var(--text)">{svgSub('가는 분기선 S_2')}</text>
                <path d={`M176 ${OY}H202M176 ${top}H202M189 ${OY}V${top}`} stroke="var(--accent)" strokeWidth={1.4} fill="none" />
                <text x={182} y={(OY + top) / 2 + 4} fontSize="13" textAnchor="end" fill="var(--accent)">{where === 'near' ? '3 m 이하' : '길이 제한 없음'}</text>
              </g>
            )}
          </svg>
          <p className="fig-note" style={{ minHeight: '9em' }}>
            <b>과부하</b> 보호장치: {htmlSub(SAY[where][0])}<br />
            <b>단락</b> 보호장치: {htmlSub(SAY[where][1])}
          </p>
        </div>
      )}
    </FigFrame>
  );
}
