import { useState } from 'react';
import { minus } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Cross, plane, PlaneAxes } from './parts/splane';
import { CRITICAL, moving, movingColumn, rightRoots, roots } from './routh.math';

const P = plane({ x0: 6, x1: 354, y0: 8, y1: 232 }, [-6, 2], [-3.6, 3.6]);
const [LO, HI] = [-5, 40];
/** K 를 끝에서 끝까지 바꿀 때 세 근이 지나는 자리 */
const KS = Array.from({ length: 451 }, (_, i) => LO + (i * (HI - LO)) / 450);
/** 두 근이 만나는 K 가까이에서는 근이 빠르게 움직이므로 촘촘히 잡는다 */
const MEET = (-5 + Math.sqrt(13)) / 3;
const KB = -(MEET ** 3 + 5 * MEET ** 2 + 4 * MEET);
const NEAR = Array.from({ length: 121 }, (_, i) => { const t = (i - 60) / 60; return KB + t * Math.abs(t); });
const TRAIL = [...KS, ...NEAR].map((k) => roots(moving(k))).flat()
  .filter((z) => z.re > -6 && z.re < 2 && Math.abs(z.im) < 3.6)
  .map((z) => `M${P.x(z.re).toFixed(1)} ${P.y(z.im).toFixed(1)}L${(P.x(z.re) + 1.2).toFixed(1)} ${P.y(z.im).toFixed(1)}`).join('');
const num = (v: number) => minus(Number(v.toFixed(2)));

/** K 를 키우면 두 근이 만나 벌어지다가 K = 20 에서 허수축을 넘고, 그때 루스표의 s¹ 행이 0이 된다는 것을 알게 된다 */
export default function RootMove() {
  const [K, setK] = useState(4);
  const col = movingColumn(K);
  const right = rightRoots(moving(K));
  const state = K === CRITICAL.K ? `s¹ 칸이 0이다. 근 ±j${CRITICAL.w}가 허수축에 있어 임계안정이고 ω = ${CRITICAL.w} rad/s로 흔들린다`
    : K === 0 ? '근 하나가 원점에 있다. 임계안정이다'
      : right === 0 ? '세 근이 모두 왼쪽이다. 안정하다' : `오른쪽에 근이 ${right}개다. 불안정하다`;
  return (
    <FigFrame title="K를 바꾸면 근이 옮겨 간다">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 240" role="img" aria-label={`s(s+1)(s+4)+K=0 의 세 근. ${state}`}>
            <rect x={P.x(0)} y={P.y0} width={P.x1 - P.x(0)} height={P.y1 - P.y0} fill="var(--bad)" opacity={0.1} />
            <PlaneAxes p={P} reName="σ" imName="jω" />
            {[-4, -2].map((v) => (
              <g key={v}>
                <line x1={P.x(v)} y1={P.y(0) - 3} x2={P.x(v)} y2={P.y(0) + 3} stroke="var(--muted)" />
                <text x={P.x(v)} y={P.y(0) + 18} fontSize="12" textAnchor="middle" fill="var(--muted)">{minus(v)}</text>
              </g>
            ))}
            {[3, -3].map((v) => <text key={v} x={P.x(0) - 7} y={P.y(v) + 4} fontSize="12" textAnchor="end" fill="var(--muted)">{v > 0 ? "j3" : "−j3"}</text>)}
            <path d={TRAIL} fill="none" stroke="var(--ph-c)" strokeWidth={3} strokeLinecap="round" />
            {roots(moving(K)).map((z, i) => <Cross key={i} x={P.x(z.re)} y={P.y(z.im)} r={6} color={z.re > 1e-6 ? 'var(--bad)' : 'var(--text)'} />)}
          </svg>
          <p className="legend-row">
            <span>루스표 첫 열<output>{col.map(num).join(', ')}</output></span>
          </p>
          <Slider label="이득 K" min={LO} max={HI} step={0.5} value={K} onChange={setK} format={num} />
          <p className="fig-note" aria-live="polite">{`${state}. 색을 칠한 선은 K를 ${minus(LO)}에서 ${HI}까지 바꿀 때 근이 지나는 길이다.`}</p>
        </div>
      )}
    </FigFrame>
  );
}
