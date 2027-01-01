import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { DIAG, DIAMETER, outward, parts, point, shownParts } from './circle-diagram.math';

const [OX, OY, K] = [14, 190, 2.8];
const X = (amp: number) => OX + K * amp;
const Y = (amp: number) => OY - K * amp;
const at = (s: number) => { const p = point(s); return [X(p.x), Y(p.y)] as const; };
const N = at(0), S = at(1), T = at(Infinity);
const END = X(DIAG.Im + DIAMETER);
const R = (END - N[0]) / 2;
const COLORS = { PQ: 'var(--force)', QR: 'var(--ph-a)', RU: 'var(--muted)', UV: 'var(--ph-c)' };
const NAMES = { PQ: '출력', QR: '2차 동손', RU: '1차 동손', UV: '무부하손' };

/** 점 P 에서 내린 세로선의 네 토막이 곧 전력의 몫이고, 그 비에서 슬립과 효율이 나온다 */
export default function CircleRead() {
  const [s, setS] = useState(0.1);
  const P = at(s);
  const off = outward(s);
  const t = parts(s);
  const q = shownParts(s);
  const pf = point(s).y / Math.hypot(point(s).x, point(s).y);
  const heights = { V: OY, U: Y(t.UV), R: Y(t.UV + t.RU), Q: Y(t.UV + t.RU + t.QR), P: P[1] };
  const seg = [['UV', heights.V, heights.U], ['RU', heights.U, heights.R], ['QR', heights.R, heights.Q], ['PQ', heights.Q, heights.P]] as const;
  return (
    <FigFrame title="원선도 읽기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 212" role="img" aria-label="원선도의 점 P 에서 아래로 내린 세로선이 출력, 2차 동손, 1차 동손, 무부하손의 토막으로 나뉜다">
            <path d={`M${OX} 14V${OY}H354`} fill="none" stroke="var(--muted)" strokeWidth={1.2} />
            <text x={OX - 2} y={OY + 17} fontSize="12">O</text>
            <path d={`M${N[0]} ${N[1]}H354`} stroke="var(--muted)" strokeDasharray="5 4" />
            <path d={`M${N[0]} ${N[1]}A${R} ${R} 0 0 1 ${END} ${N[1]}`} fill="none" stroke="var(--accent)" strokeWidth={1.8} />
            <path d={`M${N[0]} ${N[1]}L${S[0]} ${S[1]}`} stroke="var(--force)" strokeWidth={1.2} />
            <path d={`M${N[0]} ${N[1]}L${T[0]} ${T[1]}`} stroke="var(--ph-a)" strokeWidth={1.2} />
            <path d={`M${OX} ${OY}L${P[0]} ${P[1]}`} stroke="var(--flow)" strokeWidth={1.6} />
            {seg.map(([id, y0, y1]) => <path key={id} d={`M${P[0]} ${y0}V${y1}`} stroke={COLORS[id]} strokeWidth={7} />)}
            <circle cx={P[0]} cy={P[1]} r={5} fill="var(--accent)" />
            <text x={P[0] + off[0]} y={P[1] + off[1] + 5} fontSize="14" textAnchor="middle" fill="var(--accent)">P</text>
            <text x={N[0]} y={OY + 17} fontSize="13" textAnchor="middle">N</text>
            {Math.hypot(P[0] - S[0], P[1] - S[1]) > 30 && <text x={S[0] + 8} y={S[1] - 3} fontSize="13">S</text>}
            <text x={T[0] + 7} y={T[1] + 4} fontSize="13">T</text>
          </svg>
          <p className="legend-row">
            {(['PQ', 'QR', 'RU', 'UV'] as const).map((id) => <span key={id}><i style={{ background: COLORS[id] }} />{`${id} ${NAMES[id]} ${q[id].toFixed(2)} kW`}</span>)}
          </p>
          <p className="fig-note" aria-live="polite">{htmlSub(`1차 입력 ${q.P1.toFixed(2)} kW, 2차 입력 P_2 ${q.P2.toFixed(2)} kW. 효율 ${Math.round((100 * t.PQ) / t.PV)}%, 2차 효율 ${Math.round(100 * (1 - s))}%, 역률 ${pf.toFixed(2)}.`)}</p>
          <Slider label="슬립 s" min={0.02} max={1} step={0.02} value={s} onChange={setS} format={(v) => v.toFixed(2)} />
          <p className="fig-note">토막은 아래부터 V, U, R, Q, P 의 차례다. 세로 길이(A)에 3 × 220 V 를 곱한 값이 전력이다. 기계손은 0으로 두었다.</p>
        </div>
      )}
    </FigFrame>
  );
}
