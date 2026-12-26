import { useId, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { CASES, imageAt, omegaAt, turns, type Case } from './nyquist.math';
import { Cross, pathOf, plane, PlaneAxes } from './parts/splane';

const VIEW: Record<Case, { re: [number, number]; im: [number, number]; name: string; poles: [number, number][] }> = {
  calm: { re: [-2.4, 2.4], im: [-1.8, 1.8], name: '2/(s+1)⁴', poles: [[-1, 0]] },
  wild: { re: [-4.5, 8.5], im: [-7, 7], name: '8/(s+1)⁴', poles: [[-1, 0]] },
  unstable: { re: [-3.6, 1.4], im: [-2.1, 2.1], name: '3/(s−1)', poles: [[1, 0]] },
};
const S = plane({ x0: 70, x1: 290, y0: 4, y1: 116 }, [-2.6, 2.6], [-1.45, 1.45]);
const BOX = { x0: 8, x1: 352, y0: 20, y1: 210 };
const R = 1;
/** s 평면에 그리는 경로. 실제 반원은 끝없이 크다 */
function contour(u: number) {
  if (u < 0.4) return { re: 0, im: (u / 0.4) * R };
  if (u <= 0.6) { const a = Math.PI / 2 - ((u - 0.4) / 0.2) * Math.PI; return { re: R * Math.cos(a), im: R * Math.sin(a) }; }
  return { re: 0, im: -R + ((u - 0.6) / 0.4) * R };
}
const US = Array.from({ length: 601 }, (_, i) => i / 600);

/** s 가 오른쪽 반평면을 시계 방향으로 감싸 도는 동안 −1 에서 GH 로 그은 화살표가 몇 바퀴 도는지가 N 이라는 것을 알게 된다 */
export default function NyquistPath() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  useTime(clock);
  const [kind, setKind] = useState<Case>('calm');
  const id = useId().replace(/:/g, '');
  const v = VIEW[kind];
  const G = plane(BOX, v.re, v.im);
  const u = clock.phase;
  const passed = [...US.filter((q) => q < u), u];
  const s = contour(u);
  const z = imageAt(kind, u);
  const w = omegaAt(u);
  const turned = turns(kind, u, 600);
  const { N, P } = CASES[kind];
  const side = Math.abs(turned) < 0.005 ? '0' : turned > 0 ? `시계 방향 ${turned.toFixed(2)}` : `반시계 방향 ${(-turned).toFixed(2)}`;
  return (
    <FigFrame title="경로를 한 바퀴 돌며 세기" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 120" role="img" aria-label="s 평면의 나이퀴스트 경로와 지금의 s">
            <PlaneAxes p={S} reName="σ" imName="jω" />
            <path d={pathOf(S, US.map(contour))} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 4" />
            <path d={pathOf(S, passed.map(contour))} fill="none" stroke="var(--ph-a)" strokeWidth={2.6} />
            {v.poles.map(([re, im]) => <Cross key={re} x={S.x(re)} y={S.y(im)} />)}
            <circle cx={S.x(s.re)} cy={S.y(s.im)} r={5} fill="var(--ph-a)" />
            <text x={8} y={18} fontSize="13" fill="var(--text)">s 평면</text>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 216" role="img" aria-label={`GH 평면. 점 −1에서 GH(s) 로 그은 화살표가 ${side}바퀴 돌았다`}>
            <clipPath id={id}><rect x={BOX.x0} y={BOX.y0} width={BOX.x1 - BOX.x0} height={BOX.y1 - BOX.y0} /></clipPath>
            <PlaneAxes p={G} imName="" />
            <text x={G.x(0) + 5} y={14} fontSize="12" fill="var(--muted)">허수</text>
            <g clipPath={`url(#${id})`}>
              <path d={pathOf(G, US.map((q) => imageAt(kind, q)))} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 4" />
              <path d={pathOf(G, passed.map((q) => imageAt(kind, q)))} fill="none" stroke="var(--ph-a)" strokeWidth={2.6} />
              <Arrow x1={G.x(-1)} y1={G.y(0)} x2={G.x(z.re)} y2={G.y(z.im)} color="var(--ph-b)" />
              <circle cx={G.x(z.re)} cy={G.y(z.im)} r={5} fill="var(--ph-a)" />
            </g>
            <circle cx={G.x(-1)} cy={G.y(0)} r={4} fill="var(--bad)" />
            <text x={8} y={14} fontSize="13" fill="var(--text)">GH 평면</text>
          </svg>
          <p className="legend-row">
            <span>{w === null ? '큰 반원' : 'ω'}<output>{w === null ? 'GH ≈ 0' : Math.abs(w) > 99 ? (w > 0 ? '아주 큼' : '아주 작음') : minus(w.toFixed(2))}</output></span>
            <span>돈 바퀴<output>{side}</output></span>
            <span><i style={{ background: 'var(--bad)' }} />점 −1</span>
          </p>
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)} %`} label="경로를 돈 정도" />
          <Seg label="개루프" options={[{ value: 'calm', label: VIEW.calm.name }, { value: 'wild', label: VIEW.wild.name }, { value: 'unstable', label: VIEW.unstable.name }]} value={kind} onChange={(x) => { setKind(x); clock.seek(0); }} />
          <p className="fig-note">{`한 바퀴를 다 돌면 N = ${minus(N)}, 개루프의 오른쪽 극점 P = ${P}, 그래서 Z = N + P = ${N + P}. ${N + P === 0 ? '폐루프는 안정하다.' : '폐루프는 불안정하다.'}`}</p>
        </div>
      )}
    </FigFrame>
  );
}
