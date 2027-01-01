import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Arrow } from '../../../visuals/common/Arrow';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { DIAG, DIAMETER, outward, point } from './circle-diagram.math';

const [OX, OY, K] = [14, 200, 2.8];
const X = (amp: number) => OX + K * amp;
const Y = (amp: number) => OY - K * amp;
const at = (s: number) => { const p = point(s); return [X(p.x), Y(p.y)] as const; };
const N = at(0), S = at(1), T = at(Infinity);
const END = X(DIAG.Im + DIAMETER);
const R = (END - N[0]) / 2;
/** S 에서 내린 세로선이 토크선과 수평선을 만나는 높이 */
const Rs = Y(DIAG.Iw + (DIAG.r1 * point(1).b) / DIAG.X);
const PERIOD = 8;
/** 시계의 0~1 을 슬립으로. 뒤의 2할은 s = 1 에서 쉰다 */
const slipAt = (phase: number) => Math.min(1, phase / 0.8);

const STEPS = [
  { title: '무부하점 N', p: { n: 1 }, text: '무부하시험의 전류를 역률각만큼 늦게 그려 끝을 N 으로 찍는다. N 을 지나는 수평선이 원의 지름이 놓일 선이다.' },
  { title: '구속점 S', p: { n: 2 }, text: '구속시험의 전류를 정격전압의 값으로 환산해 그린다. 끝이 S 다. 전류가 크고, 이 그림에서는 전압보다 60° 넘게 늦다.' },
  { title: '원', p: { n: 3 }, text: 'N 과 S 를 지나고 중심이 수평선 위에 있는 원은 하나다. 지름은 $V_1/X$ 다.' },
  { title: '두 직선', p: { n: 4 }, text: 'S 의 세로선을 2차 동손 : 1차 동손 = $r_2\' : r_1$ 로 나눈 점을 R 이라 한다. NS 가 출력선, NR 을 늘인 선이 토크선이다.' },
  { title: '운전점 P', p: { n: 5 }, text: '슬립을 0에서 1로 올리면 1차 전류의 끝 P 가 원을 따라 N 에서 S 로 간다. 시간 막대를 밀어 보자.' },
];

/** 두 시험의 두 점에서 원이 정해지고, 부하가 늘면 1차 전류의 끝이 그 원을 따라 움직인다 */
export default function CircleDraw() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  useTime(clock);
  const { p, guide } = useGuided(STEPS);
  const s = slipAt(clock.phase);
  const P = at(s);
  const off = outward(s);
  const amp = Math.hypot(point(s).x, point(s).y);
  return (
    <FigFrame title="원선도 그리기" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 224" role="img" aria-label="전압을 위로 잡은 원선도. 무부하점 N, 구속점 S, 반원, 출력선과 토크선">
            <Arrow x1={OX} y1={OY} x2={OX} y2={14} color="var(--text)" width={1.6} head={9} />
            <text x={OX + 10} y={22} fontSize="12">{svgSub('V_1 의 방향(유효분)')}</text>
            <path d={`M${OX} ${OY}H354`} stroke="var(--muted)" strokeWidth={1.2} />
            <text x={354} y={OY + 17} fontSize="12" textAnchor="end" fill="var(--muted)">90° 늦은 성분</text>
            <text x={OX - 2} y={OY + 17} fontSize="12">O</text>
            <path d={`M${N[0]} ${N[1]}H354`} stroke="var(--muted)" strokeDasharray="5 4" />
            <Arrow x1={OX} y1={OY} x2={N[0]} y2={N[1]} color="var(--flow)" width={2} head={7} />
            <circle cx={N[0]} cy={N[1]} r={3.5} fill="var(--text)" />
            <text x={N[0]} y={OY + 17} fontSize="13" textAnchor="middle">N</text>
            {p.n >= 2 && (
              <g>
                {p.n < 5 && <Arrow x1={OX} y1={OY} x2={S[0]} y2={S[1]} color="var(--flow)" width={2} head={9} />}
                <circle cx={S[0]} cy={S[1]} r={4} fill="var(--text)" />
                {(p.n < 5 || Math.hypot(P[0] - S[0], P[1] - S[1]) > 30) && <text x={S[0] + 8} y={S[1] - 3} fontSize="13">S</text>}
              </g>
            )}
            {p.n >= 3 && <path d={`M${N[0]} ${N[1]}A${R} ${R} 0 0 1 ${END} ${N[1]}`} fill="none" stroke="var(--accent)" strokeWidth={2} />}
            {p.n >= 4 && (
              <g>
                <path d={`M${N[0]} ${N[1]}L${S[0]} ${S[1]}`} stroke="var(--force)" strokeWidth={2} />
                <path d={`M${N[0]} ${N[1]}L${T[0]} ${T[1]}`} stroke="var(--ph-a)" strokeWidth={2} />
                <path d={`M${S[0]} ${S[1]}V${N[1]}`} stroke="var(--text)" strokeWidth={1.2} strokeDasharray="3 3" />
                <circle cx={S[0]} cy={Rs} r={3} fill="var(--text)" />
                <text x={S[0] - 12} y={Rs - 5} fontSize="13">R</text>
                <circle cx={T[0]} cy={T[1]} r={3} fill="var(--ph-a)" />
                <text x={T[0] + 7} y={T[1] + 4} fontSize="13" fill="var(--ph-a)">T</text>
              </g>
            )}
            {p.n >= 5 && (
              <g>
                <Arrow x1={OX} y1={OY} x2={P[0]} y2={P[1]} color="var(--flow)" width={2.4} head={9} />
                <circle cx={P[0]} cy={P[1]} r={5} fill="var(--accent)" />
                <text x={P[0] + off[0]} y={P[1] + off[1] + 5} fontSize="14" textAnchor="middle" fill="var(--accent)">P</text>
              </g>
            )}
          </svg>
          {p.n >= 4 && <p className="legend-row"><span><i style={{ background: 'var(--force)' }} />출력선 NS</span><span><i style={{ background: 'var(--ph-a)' }} />토크선 NT</span></p>}
          {p.n >= 5 && <TimeBar clock={clock} format={(q) => `s ${slipAt(q).toFixed(2)}`} label="슬립" />}
          {p.n >= 5 && <p className="fig-note">{htmlSub(`슬립 ${s.toFixed(2)}, 1차 전류 ${amp.toFixed(0)} A(1상)`)}</p>}
          <Guide {...guide} />
          <p className="fig-note">{htmlSub(`1상 220 V, r_1 = ${DIAG.r1} Ω, r_2′ = ${DIAG.r2} Ω, X = ${DIAG.X} Ω 의 모형이다. 무부하 전류의 유효분은 잘 보이게 크게 잡았다.`)}</p>
        </div>
      )}
    </FigFrame>
  );
}
