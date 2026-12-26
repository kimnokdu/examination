import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { enough, GAP, type Where, type WireKind } from './gap.math';

const KINDS = [{ value: 'insulated', label: '저압 절연전선' }, { value: 'guarded', label: '접촉 우려 없게' }, { value: 'cable', label: '케이블' }] as const;
const WHERES = [{ value: 'above', label: '지붕 위' }, { value: 'side', label: '벽 옆' }] as const;
/** 1 m 의 길이, 지붕의 높이와 벽의 자리 */
const [K, ROOF, WALL] = [52, 140, 190];

/** 건물의 지붕 위와 벽 옆에 띄워야 하는 거리. 전선의 종류가 좋아지면 비워 둘 자리가 줄어든다 */
export default function BuildingGap() {
  const [kind, setKind] = useState<WireKind>('insulated');
  const [where, setWhere] = useState<Where>('side');
  const [d, setD] = useState(0.8);
  const need = GAP[kind];
  const ok = enough(kind, where, d);
  const [x, y] = where === 'above' ? [110, ROOF - K * d] : [WALL + K * d, ROOF + 36];
  const zone = 'var(--bad)';
  return (
    <FigFrame title="저압 가공전선과 건물 사이의 간격">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 232" role="img" aria-label="건물의 지붕 위와 벽 옆에 전선을 두지 못하는 자리">
            {/* 두지 못하는 자리: 지붕 위와 벽 옆을 모두 칠한다 */}
            <path d={`M30 ${ROOF - K * need.above}H${WALL}V${ROOF}H30Z`} fill={zone} opacity={0.16} />
            <path d={`M${WALL} ${ROOF}H${WALL + K * need.side}V216H${WALL}Z`} fill={zone} opacity={0.16} />
            <path d={`M30 216V${ROOF}H${WALL}V216`} fill="none" stroke="var(--text)" strokeWidth={2} />
            <path d="M10 216H350" stroke="var(--line)" strokeWidth={1.5} fill="none" />
            <text x={110} y={ROOF + 18} fontSize="12" textAnchor="middle" fill="var(--text)">지붕(상부 조영재)</text>
            <text x={110} y={190} fontSize="12" textAnchor="middle" fill="var(--muted)">건조물</text>
            <path d={`M44 ${ROOF}V${ROOF - K * need.above}M38 ${ROOF - K * need.above}H50`} stroke="var(--text)" strokeWidth={1.4} fill="none" />
            <text x={52} y={ROOF - (K * need.above) / 2} fontSize="13" fill="var(--text)">{`위 ${need.above} m`}</text>
            <path d={`M${WALL} 204H${WALL + K * need.side}M${WALL + K * need.side} 198V210`} stroke="var(--text)" strokeWidth={1.4} fill="none" />
            <text x={WALL + K * need.side + 8} y={208} fontSize="13" fill="var(--text)">{`옆 ${need.side} m`}</text>
            {/* 전선의 단면 */}
            <circle cx={x} cy={y} r={7} fill={ok ? 'var(--ok)' : 'var(--bad)'} stroke="var(--text)" strokeWidth={1.5} />
            <text x={350} y={24} fontSize="13" textAnchor="end" fill="var(--text)">{`전선(●)까지 ${d.toFixed(1)} m`}</text>
          </svg>
          <div className="fig-body">
            <Seg label="전선" options={KINDS} value={kind} onChange={setKind} />
            <Seg label="전선의 자리" options={WHERES} value={where} onChange={setWhere} />
            <Slider label="떨어진 거리" min={0.2} max={2.4} step={0.2} value={d} onChange={(v) => setD(Math.round(v * 10) / 10)} format={(v) => `${v.toFixed(1)} m`} />
            <p className="fig-note">{ok ? `${need[where]} m 이상이라 된다.` : `${need[where]} m에 모자란다.`} '케이블'은 고압·특고압 절연전선도 같다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
