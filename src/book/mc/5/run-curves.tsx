import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { meets, peak, running } from './torque.math';

const TOP = peak();
const LOAD = 0.6 * TOP.T;
const [STABLE, UNSTABLE] = meets(LOAD);

const KINDS = {
  T: { label: '토크', unit: 'N·m', axis: '토크 [N·m]', max: 160, ticks: [0, 40, 80, 120, 160], digits: 0, color: 'var(--force)' },
  I1: { label: '1차 전류', unit: 'A', axis: '1차 전류 [A]', max: 120, ticks: [0, 30, 60, 90, 120], digits: 1, color: 'var(--flow)' },
  pf: { label: '역률', unit: '', axis: '1차 역률', max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], digits: 2, color: 'var(--ph-c)' },
  eta: { label: '효율', unit: '%', axis: '효율 [%]', max: 100, ticks: [0, 25, 50, 75, 100], digits: 0, color: 'var(--ph-a)' },
} as const;
type Kind = keyof typeof KINDS;

/** 슬립에 따라 토크, 전류, 역률, 효율이 어떻게 다른가. 토크에서는 부하와 만나는 두 점을 본다 */
export default function RunCurves() {
  const [kind, setKind] = useState<Kind>('T');
  const [slip, setSlip] = useState(0.04);
  const q = KINDS[kind];
  const sc = makeScale({ x0: 40, x1: 344, y0: 28, y1: 190 }, [1.05, 0], [-0.07 * q.max, q.max]);
  const now = running(slip)[kind];
  return (
    <FigFrame title="유도전동기의 운전 특성">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 226" role="img" aria-label={`슬립에 따른 ${q.label} 곡선`}>
            <Axes s={sc} xTicks={[1, 0.8, 0.6, 0.4, 0.2, 0]} yTicks={q.ticks} xLabel="슬립 s (왼쪽 끝이 기동)" yLabel={q.axis} />
            <path d={sc.path((x) => (x === 0 && kind === 'eta' ? 0 : running(x)[kind]), 1, 0, 400)} fill="none" stroke={q.color} strokeWidth={2.6} />
            {kind === 'T' && (
              <>
                <path d={`M${sc.x(1)} ${sc.y(LOAD)}H${sc.x(0)}`} stroke="var(--text)" strokeWidth={1.4} strokeDasharray="6 4" />
                <text x={sc.x(0.42)} y={sc.y(LOAD) + 16} fontSize="12" textAnchor="middle">부하 토크</text>
                {[[STABLE, '안정', 'var(--ok)', 4], [UNSTABLE, '불안정', 'var(--bad)', -6]].map(([x, name, color, dx]) => (
                  <g key={name as string}>
                    <circle cx={sc.x(x as number)} cy={sc.y(LOAD)} r={4.5} fill={color as string} />
                    <text x={sc.x(x as number) + (dx as number)} y={sc.y(LOAD) - 8} fontSize="12" textAnchor={(dx as number) > 0 ? 'start' : 'end'} fill={color as string}>{name}</text>
                  </g>
                ))}
                <path d={`M${sc.x(TOP.s)} ${sc.y(TOP.T)}V${sc.y(0)}`} stroke="var(--muted)" strokeDasharray="3 3" />
                <text x={sc.x(TOP.s) - 5} y={sc.y(0) - 8} fontSize="12" textAnchor="end" fill="var(--muted)">최대 토크</text>
              </>
            )}
            <circle cx={sc.x(slip)} cy={sc.y(now)} r={5.5} fill="var(--bg)" stroke="var(--text)" strokeWidth={2} />
          </svg>
          <div className="fig-body">
            <p className="fig-note" style={{ minHeight: 0 }} aria-live="polite">{htmlSub(`빈 점: s = ${slip.toFixed(2)} 에서 ${q.label} ${now.toFixed(q.digits)} ${q.unit}`)}</p>
            <Seg label="보는 양" options={(Object.keys(KINDS) as Kind[]).map((value) => ({ value, label: KINDS[value].label }))} value={kind} onChange={setKind} />
            <Slider label="슬립 s" min={0.01} max={1} step={0.01} value={slip} onChange={setSlip} format={(v) => v.toFixed(2)} />
            <p className="fig-note">5-2절의 등가회로 모형(선간 380 V, 60 Hz, 4극)으로 셈했다. 기계손은 셈에 넣지 않았으므로 실제 효율은 이보다 조금 낮다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
