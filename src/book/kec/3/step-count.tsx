import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { RULES, stepped, steps, type Rule } from './heights.math';

const OPTS = [{ value: 'height', label: '높이' }, { value: 'town', label: '시가지' }, { value: 'line', label: '약전류·식물' }, { value: 'building', label: '건조물' }] as const;
const SPAN = 100; // 가로축에 보이는 전압의 폭 [kV]
const X = (d: number) => 46 + (d / SPAN) * 300;

/** 기준 전압을 조금이라도 넘으면 한 단이 늘고, 10 kV를 다 채울 때까지는 더 늘지 않는다 */
export default function StepCount() {
  const [rule, setRule] = useState<Rule>('height');
  const [over, setOver] = useState(34); // 기준을 넘는 전압 [kV]
  const r = RULES[rule];
  const kv = r.from + over;
  const n = steps(kv, r.from);
  const value = stepped(rule, kv);
  const max = r.base + 10 * r.add;
  const Y = (v: number) => 176 - ((v - r.base) / (max - r.base)) * 140;
  return (
    <FigFrame title="10 kV 단수를 올려 센다">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 220" role="img" aria-label={`${r.name}: ${kv} kV는 ${n}단, ${value.toFixed(2)} m`}>
            <line x1={X(0)} y1={176} x2={X(SPAN)} y2={176} stroke="var(--line)" />
            <line x1={X(0)} y1={176} x2={X(0)} y2={24} stroke="var(--line)" />
            {Array.from({ length: 10 }, (_, i) => (
              <g key={i}>
                <line x1={X(i * 10)} y1={Y(r.base + (i + 1) * r.add)} x2={X((i + 1) * 10)} y2={Y(r.base + (i + 1) * r.add)} stroke={i + 1 === n ? 'var(--accent)' : 'var(--muted)'} strokeWidth={i + 1 === n ? 3.5 : 1.8} />
                <circle cx={X(i * 10)} cy={Y(r.base + (i + 1) * r.add)} r={2.6} fill="var(--bg)" stroke="var(--muted)" />
                <circle cx={X((i + 1) * 10)} cy={Y(r.base + (i + 1) * r.add)} r={2.6} fill="var(--muted)" />
              </g>
            ))}
            <circle cx={X(over)} cy={Y(value)} r={5} fill="var(--accent)" />
            <line x1={X(over)} y1={Y(value)} x2={X(over)} y2={176} stroke="var(--accent)" strokeDasharray="4 3" />
            {[0, 20, 40, 60, 80, 100].map((d) => (
              <text key={d} x={X(d)} y={192} fontSize="12" textAnchor="middle" fill="var(--muted)">{r.from + d}</text>
            ))}
            <text x={X(SPAN)} y={210} fontSize="12" textAnchor="end" fill="var(--muted)">사용전압 kV</text>
            <text x={X(0) - 4} y={Y(r.base) + 4} fontSize="12" textAnchor="end" fill="var(--muted)">{r.base}</text>
            <text x={X(0) - 4} y={Y(max) + 4} fontSize="12" textAnchor="end" fill="var(--muted)">{Number(max.toFixed(2))}</text>
            <text x={X(0)} y={16} fontSize="12" fill="var(--muted)">{`${r.name} m`}</text>
          </svg>
          <div className="fig-body">
            <p className="legend-row" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
              <span>단수 <output>{over === 0 ? '0' : `⌈${over} ÷ 10⌉ = ${n}`}</output></span>
              <span>값 <output>{`${r.base} + ${n} × ${r.add} = ${value.toFixed(2)} m`}</output></span>
            </p>
            <Slider label="전압" min={0} max={SPAN} step={1} value={over} onChange={setOver} format={(v) => `${r.from + v} kV`} />
            <Seg label="규정" options={OPTS} value={rule} onChange={setRule} />
            <p className="fig-note">{`KEC ${r.clause}. ${r.from} kV를 넘는 10 kV 또는 그 단수마다 ${r.add} m를 더한다. 빈 점은 들지 않고 찬 점은 든다.`}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
