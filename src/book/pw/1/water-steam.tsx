import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { ISOBAR, SAT } from './steam.data';
import { heatRange, PHASE_NAME, saturated, snap, stateAt, type Pressure } from './steam.math';

const s = makeScale({ x0: 34, x1: 348, y0: 18, y1: 172 }, [0, 9.4], [0, 640]);
type Pt = readonly [number, number];
const line = (pts: readonly Pt[]) => pts.map(([a, t], i) => `${i ? 'L' : 'M'}${s.x(a).toFixed(1)} ${s.y(t).toFixed(1)}`).join(' ');
const DOME = line([...SAT.map(([T, f]): Pt => [f, T]), ...[...SAT].reverse().map(([T, , g]): Pt => [g, T])]);
const curve = (p: Pressure) => line(ISOBAR[p].filter((r) => r[2] <= 601).map((r): Pt => [r[1], r[2]]));
const OPTIONS: { value: Pressure; label: string }[] = [
  { value: '0.101', label: '대기압' }, { value: '10', label: '10 MPa' }, { value: '22.064', label: '22.1 MPa' }, { value: '25', label: '25 MPa' },
];

/** 압력을 정해 놓고 열을 주면 물이 어떤 차례로 증기가 되는지, 압력이 높을수록 끓는 구간이 짧아져 임계점에서 없어지는 것 */
export default function WaterSteam() {
  const [p, setP] = useState<Pressure>('0.101');
  const [h, setH] = useState(1500);
  const [lo, hi] = heatRange(p);
  const at = stateAt(p, Math.min(hi, Math.max(lo, snap(p, h))));
  const sat = saturated(p);
  const start = stateAt(p, lo);
  return (
    <FigFrame title="물에 열을 주면: 압력마다 다른 길">
      {() => (
        <div className="fig-body">
          <Seg label="압력" options={OPTIONS} value={p} onChange={setP} />
          <svg className="viz-svg" viewBox="0 0 360 208" role="img" aria-label={`압력 ${p} MPa에서 ${PHASE_NAME[at.phase]}, 온도 ${at.T.toFixed(0)}도`}>
            <path d="M34 18 V172 H348" fill="none" stroke="var(--muted)" strokeWidth={1.2} />
            {[100, 300, 500].map((v) => <text key={v} x={29} y={s.y(v) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{v}</text>)}
            {[0, 2, 4, 6, 8].map((v) => <text key={v} x={s.x(v)} y={187} fontSize="11" textAnchor="middle" fill="var(--muted)">{v}</text>)}
            <text x={6} y={12} fontSize="12" fill="var(--muted)">온도 T [℃]</text>
            <text x={348} y={204} fontSize="12" textAnchor="end" fill="var(--muted)">엔트로피 s [kJ/(kg·K)]</text>
            <path d={DOME} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 3" />
            <circle cx={s.x(4.412)} cy={s.y(373.95)} r={3} fill="var(--text)" />
            <text x={s.x(4.412) - 6} y={s.y(373.95) - 8} fontSize="12" textAnchor="end">임계점</text>
            <text x={s.x(4.4)} y={s.y(200)} fontSize="12" textAnchor="middle" fill="var(--muted)">습증기 영역</text>
            <path d={curve(p)} fill="none" stroke="var(--line)" strokeWidth={2} />
            <path d={line([...ISOBAR[p].filter((r) => r[0] < at.h).map((r): Pt => [r[1], r[2]]), [at.s, at.T]])} fill="none" stroke="var(--ph-a)" strokeWidth={3.5} />
            <circle cx={s.x(start.s)} cy={s.y(start.T)} r={3} fill="var(--ph-a)" />
            {sat && [sat.f, sat.g].map((r, i) => <circle key={i} cx={s.x(r[1])} cy={s.y(r[2])} r={3.5} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />)}
            <circle cx={s.x(at.s)} cy={s.y(at.T)} r={6} fill={at.phase === 'water' || at.phase === 'satWater' || (at.phase === 'dense' && at.T < 373.95) ? 'var(--pole-s)' : 'var(--ph-c)'} stroke="var(--text)" strokeWidth={1.8} />
          </svg>
          <Slider label="열을 준다" min={Math.ceil(lo)} max={Math.floor(hi)} step={5} value={Math.round(Math.min(hi, Math.max(lo, h)))} onChange={setH} format={() => `${at.h.toFixed(0)} kJ/kg`} />
          <p className="fig-note">
            <strong>{PHASE_NAME[at.phase]}</strong>{at.phase === 'wet' ? `, 건도 ${(at.x! * 100).toFixed(0)} %` : ''}. 온도 {at.T.toFixed(0)} ℃, 엔탈피 {at.h.toFixed(0)} kJ/kg.
            {sat ? ` 이 압력에서는 ${sat.f[2].toFixed(0)} ℃에서 끓고, 다 끓이는 데 ${(sat.g[0] - sat.f[0]).toFixed(0)} kJ/kg이 든다.` : ' 끓는 구간 없이 온도가 이어서 오른다.'}
          </p>
        </div>
      )}
    </FigFrame>
  );
}
