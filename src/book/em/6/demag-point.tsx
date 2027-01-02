import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { makeScale, Axes } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { bestPoint, demagB, MAGNETS, MU0, operate, pOf, type MagnetKind } from './hyst.math';

const KINDS = (Object.keys(MAGNETS) as MagnetKind[]).map((k) => ({ value: k, label: MAGNETS[k].name }));
const TICKS: Record<MagnetKind, number[]> = { alnico: [0, 10, 20, 30, 40, 50], ferrite: [0, 50, 100, 150, 200, 250], neo: [0, 300, 600, 900] };

/** 공극이 정한 직선과 감자곡선이 만나는 곳이 동작점이고, 네모의 넓이 BH 가 가장 큰 자리가 따로 있다 */
export default function DemagPoint() {
  const [kind, setKind] = useState<MagnetKind>('alnico');
  const [s, setS] = useState(45);
  const m = MAGNETS[kind];
  const p = pOf(s);
  const o = operate(m, p);
  const best = bestPoint(m);
  const Hk = m.Hc / 1000;
  // 왼쪽이 −H 쪽인 둘째 사분면. 가로 눈금은 −H 의 크기를 왼쪽으로 잰다
  const S = makeScale({ x0: 20, x1: 314, y0: 28, y1: 188 }, [-Hk, 0], [0, 1.4]);
  const X = (K: number) => S.x(-K / 1000);
  // 직선 B = p μ0 K 가 그래프를 벗어나는 곳
  const Kend = Math.min(m.Hc, 1.4 / (p * MU0));
  const share = Math.round((100 * o.BH) / best.BH);
  return (
    <FigFrame title="감자곡선과 동작점">
      {() => (
        <div className="fig-body">
          <Seg label="자석 재료" options={KINDS} value={kind} onChange={setKind} />
          <svg className="viz-svg" viewBox="0 0 360 222" role="img" aria-label="영구자석의 감자곡선, 공극이 정하는 직선, 둘이 만나는 동작점과 BH 넓이의 네모">
            <Axes s={{ ...S, x: S.x }} xTicks={TICKS[kind].map((v) => -v)} xLabel="H [kAT/m]" />
            <path d={`M314 28V188`} stroke="var(--muted)" fill="none" />
            <g fontSize="11" fill="var(--muted)">
              {[0.4, 0.8, 1.2].map((v) => <text key={v} x={320} y={S.y(v) + 4}>{v}</text>)}
              <text x={320} y={20}>B [T]</text>
            </g>
            {/* 선이 지나지 않는 위쪽 여백에 두 선의 이름 */}
            <g fontSize="12">
              <path d="M24 14H46" stroke="var(--ph-b)" strokeWidth={2.8} />
              <text x={51} y={18} fill="var(--ph-b)">감자곡선</text>
              <path d="M126 14H148" stroke="var(--text)" strokeWidth={1.4} strokeDasharray="6 4" />
              <text x={153} y={18} fill="var(--text)">공극이 정한 직선</text>
            </g>
            <rect x={X(o.K)} y={S.y(o.B)} width={314 - X(o.K)} height={188 - S.y(o.B)} fill="var(--accent)" fillOpacity={0.18} />
            <path d={S.path((h) => demagB(m, -h * 1000))} stroke="var(--ph-b)" strokeWidth={2.8} fill="none" />
            <path d={`M314 188L${X(Kend).toFixed(1)} ${S.y(p * MU0 * Kend).toFixed(1)}`} stroke="var(--text)" strokeWidth={1.4} strokeDasharray="6 4" fill="none" />
            <path d={`M${X(best.K) - 5} ${S.y(best.B)}L${X(best.K)} ${S.y(best.B) - 5}L${X(best.K) + 5} ${S.y(best.B)}L${X(best.K)} ${S.y(best.B) + 5}Z`} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.4} />
            <circle cx={X(o.K)} cy={S.y(o.B)} r={5} fill="var(--accent)" />
          </svg>
          <Slider label="모양 p" min={0} max={100} step={1} value={s} onChange={setS} format={() => p.toFixed(p < 10 ? 2 : 1)} />
          <p className="fig-note">동작점 B<sub>d</sub> = {o.B.toFixed(2)} T, H<sub>d</sub> = −{(o.K / 1000).toFixed(1)} kAT/m. BH = <strong>{(o.BH / 1000).toFixed(1)} kJ/m³</strong>로 최대 {(best.BH / 1000).toFixed(1)}의 {share}%다.</p>
          <p className="fig-note">이 재료의 B<sub>r</sub> = {m.Br} T, H<sub>c</sub> = {Hk} kAT/m다. 마름모가 BH 최대점이고 그때 p는 약 {best.p.toFixed(1)}이다. p가 크면 자석이 길거나 공극이 짧다. 가로 눈금은 재료마다 다르다. 보기로 만든 모형 곡선이다. 실제 값은 재료마다 다르다.</p>
        </div>
      )}
    </FigFrame>
  );
}
