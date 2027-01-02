import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';

type Way = 'open' | 'along';
const WAYS = [{ value: 'open', label: '일반' }, { value: 'along', label: '조영재 면을 따라' }] as const;
const SPAN: Record<Way, number> = { open: 6, along: 2 };
/** 1 m 의 픽셀(옆모습의 가로) */
const M = 34;
const X0 = 20;

/** 고압 애자공사는 지지점 간격, 전선끼리의 간격, 조영재와의 간격 셋이 정해져 있고 면을 따라 붙이면 지지점이 촘촘해진다 */
export default function IndoorWire() {
  const [way, setWay] = useState<Way>('open');
  const span = SPAN[way];
  const spots = Array.from({ length: 6 / span + 1 }, (_, i) => X0 + i * span * M);
  return (
    <FigFrame title="고압 옥내배선의 애자공사">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 206" role="img" aria-label={`옆모습과 단면. 지지점 간 거리 ${span} m 이하, 전선 상호 0.08 m 이상, 조영재와 0.05 m 이상`}>
            <text x={X0} y={18} fontSize="12" fill="var(--muted)">옆모습</text>
            <rect x={10} y={26} width={224} height={10} fill="var(--muted)" fillOpacity={0.35} />
            {spots.map((x) => <rect key={x} x={x - 5} y={36} width={10} height={22} rx={2} fill="var(--text)" fillOpacity={0.55} />)}
            <line x1={10} y1={62} x2={234} y2={62} stroke="var(--m-copper)" strokeWidth={4} />
            <path d={`M${X0} 82 H${X0 + span * M} M${X0} 74 V90 M${X0 + span * M} 74 V90`} stroke="var(--accent)" fill="none" />
            <text x={X0 + (span * M) / 2 + (way === 'along' ? 12 : 0)} y={104} fontSize="12" textAnchor="middle" fill="var(--accent)">{`지지점 ${span} m 이하`}</text>
            <text x={262} y={18} fontSize="12" fill="var(--muted)">단면</text>
            <rect x={252} y={26} width={100} height={10} fill="var(--muted)" fillOpacity={0.35} />
            {[280, 320].map((x) => (
              <g key={x}>
                <rect x={x - 3} y={36} width={6} height={42} fill="var(--text)" fillOpacity={0.55} />
                <circle cx={x} cy={84} r={7} fill="var(--m-copper)" />
              </g>
            ))}
            <path d="M287 84 H313" stroke="var(--accent)" strokeDasharray="3 2" />
            <path d="M280 96 V112 M320 96 V112 M280 106 H320" stroke="var(--accent)" fill="none" />
            <text x={300} y={128} fontSize="12" textAnchor="middle" fill="var(--accent)">0.08 m 이상</text>
            <path d="M342 36 V84 M336 36 H348 M336 84 H348" stroke="var(--accent)" fill="none" />
            <text x={352} y={150} fontSize="12" textAnchor="end" fill="var(--accent)">조영재와 0.05 m 이상</text>
            <text x={X0} y={150} fontSize="12" fill="var(--text)">전선 6 mm² 이상</text>
            <text x={X0} y={172} fontSize="12" fill="var(--muted)">옆모습의 가로만 실제 비율</text>
          </svg>
          <div className="fig-body">
            <Seg label="붙이는 방법" options={WAYS} value={way} onChange={setWay} />
          </div>
        </>
      )}
    </FigFrame>
  );
}
