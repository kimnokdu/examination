import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { cornerRise, GAP, type WireKind } from './gap.math';

const KINDS = [{ value: 'insulated', label: '저압 절연전선' }, { value: 'guarded', label: '접촉 우려 없게' }, { value: 'cable', label: '케이블' }] as const;
/** 1 m 의 길이, 지붕의 높이와 벽의 자리 */
const [K, ROOF, WALL] = [52, 140, 190];

/** 건물의 지붕 위, 벽 옆, 모서리에 비워 두는 자리. 전선의 종류가 좋아지면 줄어든다 */
export default function BuildingGap() {
  const [kind, setKind] = useState<WireKind>('insulated');
  const need = GAP[kind];
  const [v, h] = [K * need.above, K * need.side];
  return (
    <FigFrame title="저압 가공전선과 건물 사이의 간격">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 232" role="img" aria-label="건물의 지붕 위, 벽 옆, 모서리에 전선을 두지 못하는 자리">
            {/* 지붕 위, 모서리(원호), 벽 옆을 모두 칠한다 */}
            <path d={`M0 ${ROOF - v}H${WALL}A${v} ${v} 0 0 1 ${WALL + h} ${ROOF - K * cornerRise(need.above, need.side)}V216H${WALL}V${ROOF}H0Z`} fill="var(--bad)" opacity={0.16} />
            <path d={`M0 ${ROOF}H${WALL}V216`} fill="none" stroke="var(--text)" strokeWidth={2} />
            <path d="M0 216H350" stroke="var(--muted)" strokeWidth={1.5} fill="none" />
            <text x={110} y={ROOF + 18} fontSize="12" textAnchor="middle" fill="var(--text)">지붕(상부 조영재)</text>
            <text x={110} y={190} fontSize="12" textAnchor="middle" fill="var(--muted)">건조물</text>
            <path d={`M44 ${ROOF}V${ROOF - v}M38 ${ROOF - v}H50`} stroke="var(--accent)" strokeWidth={1.6} fill="none" />
            <text x={52} y={ROOF - v / 2} fontSize="14" fontWeight={700} fill="var(--accent)">{`위 ${need.above} m`}</text>
            <path d={`M${WALL} 204H${WALL + h}M${WALL + h} 198V210`} stroke="var(--accent)" strokeWidth={1.6} fill="none" />
            <text x={WALL + h + 8} y={208} fontSize="14" fontWeight={700} fill="var(--accent)">{`옆 ${need.side} m`}</text>
            <text x={WALL + h + 8} y={ROOF - 20} fontSize="12" fill="var(--text)">모서리</text>
          </svg>
          <div className="fig-body">
            <Seg label="전선" options={KINDS} value={kind} onChange={setKind} />
            <p className="fig-note">붉은 자리에는 전선을 두지 못한다. '케이블'은 고압·특고압 절연전선도 같다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
