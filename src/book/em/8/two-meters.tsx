import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { LOOP, meters } from './laws.math';

const [L, R, T, B] = [124, 236, 40, 184]; // 고리의 네 변
const M = (T + B) / 2;
const say = (v: number) => (v === 0 ? '0 V' : `${v < 0 ? '−' : '+'}${Math.abs(v)} V`);

/** 고리 안의 자속이 변하면 같은 두 점에 이은 두 전압계가 다른 값을 읽고, 그 차가 기전력이다 */
export default function TwoMeters() {
  const [r1, setR1] = useState(4);
  const [on, setOn] = useState(true);
  const m = meters(r1, on);
  const meter = (x: number, v: number) => (
    <g>
      <circle cx={x} cy={M} r={22} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.6} />
      <text x={x} y={M + 5} fontSize="13" fontWeight={700} textAnchor="middle" fill="var(--text)">{say(v)}</text>
    </g>
  );
  return (
    <FigFrame title="같은 두 점, 다른 전압">
      {() => (
        <div className="fig-body">
          <Seg label="고리 안의 자속" options={[{ value: true, label: '자속이 늘어난다' }, { value: false, label: '자속이 그대로다' }] as const} value={on} onChange={setOn} />
          <svg className="viz-svg" viewBox="0 0 360 224" role="img" aria-label="자속이 지나는 고리의 왼쪽과 오른쪽 저항, 같은 두 점 A와 B에 양쪽에서 이은 전압계">
            <path d={`M${L} ${T}H34V${M - 22}M34 ${M + 22}V${B}H${L}M${R} ${T}H326V${M - 22}M326 ${M + 22}V${B}H${R}`} fill="none" stroke="var(--muted)" strokeWidth={1.4} />
            <path d={`M${L} ${T}H${R}M${L} ${B}H${R}M${L} ${T}V${M - 26}M${L} ${M + 26}V${B}M${R} ${T}V${M - 26}M${R} ${M + 26}V${B}`} fill="none" stroke="var(--m-copper)" strokeWidth={3.4} />
            <rect x={L - 10} y={M - 26} width={20} height={52} rx={3} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.6} />
            <rect x={R - 10} y={M - 26} width={20} height={52} rx={3} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.6} />
            <circle cx={(L + R) / 2} cy={M} r={34} fill="var(--ph-b)" fillOpacity={0.14} stroke="var(--ph-b)" strokeWidth={1.2} />
            {[[0, 0], [-17, 0], [17, 0], [0, -17], [0, 17]].map(([x, y]) => <circle key={`${x},${y}`} cx={(L + R) / 2 + x} cy={M + y} r={2.8} fill="var(--ph-b)" />)}
            {meter(34, m.left)}{meter(326, m.right)}
            {on && <>
              <Arrow x1={158} y1={B - 14} x2={L + 14} y2={B - 14} color="var(--flow)" width={2.6} head={9} />
              <Arrow x1={202} y1={T + 14} x2={R - 14} y2={T + 14} color="var(--flow)" width={2.6} head={9} />
            </>}
            <circle cx={(L + R) / 2} cy={T} r={4.5} fill="var(--text)" />
            <circle cx={(L + R) / 2} cy={B} r={4.5} fill="var(--text)" />
            <g fontSize="13">
              <text x={(L + R) / 2} y={T - 12} textAnchor="middle" fontWeight={700} fill="var(--text)">A</text>
              <text x={(L + R) / 2} y={B + 22} textAnchor="middle" fontWeight={700} fill="var(--text)">B</text>
              <text x={L - 16} y={M + 4} fontSize="12" textAnchor="end" fill="var(--text)">{`${r1} Ω`}</text>
              <text x={R + 16} y={M + 4} fontSize="12" fill="var(--text)">{`${m.r2} Ω`}</text>
            </g>
          </svg>
          <p className="legend-row"><span style={{ color: 'var(--ph-b)' }}>■ 점: 앞으로 나오는 자속</span>{on && <> <span style={{ color: 'var(--flow)' }}>■ 화살표: 유도전류 {m.i} A</span></>}</p>
          <Slider label="왼쪽 저항" min={1} max={11} step={1} value={r1} onChange={setR1} format={(v) => `${v} Ω`} />
          <p className="fig-note">{on
            ? <>오른쪽 값에서 왼쪽 값을 빼면 {m.right} − (−{-m.left}) = <strong>{`${LOOP.emf}\u00a0V`}</strong>다. 고리 안에서 자속이 변해 생긴 기전력과 같다.</>
            : '자속이 변하지 않으면 유도전류가 없고 두 전압계가 모두 0 V다. 어느 길로 재어도 값이 하나다.'} 전압계는 둘 다 +단자를 A에, −단자를 B에 이었다.</p>
        </div>
      )}
    </FigFrame>
  );
}
