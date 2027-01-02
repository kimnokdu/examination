import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Arrow } from '../../../visuals/common/Arrow';
import { Sym } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { seriesH } from './wind.math';
/** 둘째 코일의 단자를 바꾸면 상호항 두 몫이 함께 부호를 바꾼다. */
export default function SeriesDots() {
  const [mode, set] = useState('가동'),
    [m, change] = useState(3);
  const aid = mode === '가동',
    total = seriesH(m, aid);
  return (
    <FigFrame title="직렬로 이은 두 코일">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 160" role="img" aria-label="점 단자의 위치와 합성 인덕턴스 막대">
            <path d="M20 48 H60 M140 48 H220 M300 48 H340" stroke="var(--text)" strokeWidth="2" />
            <Sym kind="L" x={60} y={48} len={80} color="var(--ph-a)" label="4 H" ly={78} />
            <Sym kind="L" x={220} y={48} len={80} color="var(--ph-c)" label="9 H" ly={78} />
            <Arrow x1={152} y1={62} x2={208} y2={62} color="var(--flow)" />
            <text x={180} y={80} textAnchor="middle" fill="var(--flow)" fontSize={14}>전류</text>
            {[55, aid ? 215 : 305].map((x) => (
              <circle key={x} cx={x} cy={29} r={5} fill="var(--text)" />
            ))}
            <rect x={30} y={97} width={300} height={14} fill="var(--line)" />
            <rect x={30} y={97} width={12 * total} height={14} fill="var(--accent)" />
            <text x={180} y={140} textAnchor="middle" fill="var(--accent)" fontSize={15}>
              13 {aid ? '+' : '−'} {2 * m} = {total} H
            </text>
          </svg>
          <Seg label="접속" options={['가동', '차동'].map((value) => ({ value, label: value }))} value={mode} onChange={set} />
          <Slider label="M (H)" min={0} max={6} step={1} value={m} onChange={change} />
          <p className="fig-note">막대 전체 폭은 25 H에 해당한다. 전류 화살표는 방향만 나타낸다. 코일 기호의 굴곡 수는 실제 감은 수와 관계없다.</p>
        </div>
      )}
    </FigFrame>
  );
}
