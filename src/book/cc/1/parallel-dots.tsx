import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Sym } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { parallelH } from './wind.math';
/** 둘째 코일의 단자를 바꾸면 상호항 부호가 병렬 합성값을 바꾼다. */
export default function ParallelDots() {
  const [mode, set] = useState('가동');
  const aid = mode === '가동',
    total = parallelH(aid);
  return (
    <FigFrame title="병렬로 이은 두 코일">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 232" role="img" aria-label="점 단자의 위치와 합성 인덕턴스 막대">
            <path
              d="M60 20 H300 M100 20 V40 M260 20 V40 M100 120 V140 M260 120 V140 M60 140 H300"
              stroke="var(--text)"
              strokeWidth="2"
            />
            <Sym kind="L" x={100} y={40} rot={90} lx={60} len={80} color="var(--ph-a)" label="4 H" ly={78} />
            <Sym kind="L" x={260} y={40} rot={90} lx={295} len={80} color="var(--ph-c)" label="9 H" ly={78} />
            {[100, 260].map((x) => (
              <circle key={x} cx={x - 15} cy={x === 100 || aid ? 36 : 124} r={5} fill="var(--text)" />
            ))}
            <rect x={30} y={170} width={300} height={14} fill="var(--line)" />
            <rect x={30} y={170} width={75 * total} height={14} fill="var(--accent)" />
            <text x={180} y={84} textAnchor="middle" fill="var(--text)" fontSize={14}>
              M = 3 H
            </text>
            <g textAnchor="middle" fill="var(--accent)" fontSize={15}>
              <text x={180} y={205}>(4×9 − 3²) ÷ (4 + 9 {aid ? '−' : '+'} 2×3)</text>
              <text x={180} y={225}>
                = 27 ÷ {aid ? 7 : 19} ≈ {total.toFixed(2)} H
              </text>
            </g>
          </svg>
          <Seg label="접속" options={['가동', '차동'].map((value) => ({ value, label: value }))} value={mode} onChange={set} />
          <p className="fig-note">막대 눈금 전체 폭은 4 H에 해당한다. 코일 기호의 굴곡 수는 실제 감은 수와 관계없다.</p>
        </div>
      )}
    </FigFrame>
  );
}
