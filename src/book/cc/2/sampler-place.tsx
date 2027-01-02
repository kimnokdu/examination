import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Txt, type Pt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { around } from './pulse.math';
import { Block, Signal, Sum, Takeoff } from './parts/diagram';

/** 일정한 때마다 잠깐 닫히는 표본기. 왼쪽 단자 (x−13, y), 오른쪽 단자 (x+13, y) */
const Sampler = ({ x, y }: { x: number; y: number }) => <g stroke="var(--accent)" strokeWidth={2.4} fill="var(--accent)">
  <path d={`M${x - 13} ${y}L${x + 9} ${y - 13}`} /><circle cx={x - 13} cy={y} r={2} /><circle cx={x + 13} cy={y} r={2} />
</g>;
const Line = ({ pts }: { pts: readonly Pt[] }) => <path d={`M${pts.map((p) => p.join(' ')).join('L')}`} fill="none" stroke="currentColor" strokeWidth={1.6} />;

/** G와 H 사이에 표본기를 넣으면 한 바퀴 돌아온 첫 표본이 0에서 1로 바뀐다. 그래서 GH(z)와 G(z)H(z)는 다르다. */
export default function SamplerPlace() {
  const [mid, setMid] = useState(false);
  const back = around(mid, 6);
  return <FigFrame title="표본기의 자리와 돌아온 표본">{() => <div className="fig-body">
    <svg className="viz-svg" viewBox="0 0 360 286" role="img" aria-label={mid ? '오차 쪽과 G와 H 사이에 모두 표본기가 있는 부궤환 고리' : '오차 쪽에만 표본기가 있는 부궤환 고리'}>
      <g color="var(--text)">
        <Txt x={12} y={45} size={14}>R</Txt><Signal pts={[[22, 40], [49, 40]]} /><Sum x={58} y={40} />
        <Txt x={45} y={28} size={14}>+</Txt><Txt x={74} y={64} size={14}>−</Txt>
        <Line pts={[[67, 40], [95, 40]]} /><Sampler x={108} y={40} /><Txt x={108} y={18} size={13} color="var(--accent)">표본기</Txt>
        <Signal pts={[[121, 40], [162, 40]]} /><Txt x={140} y={33} size={14}>E</Txt>
        <Block x={200} y={40} w={76} h={40} num="G(s)" />
        <Signal pts={[[238, 40], [330, 40]]} /><Txt x={342} y={45} size={14}>C</Txt><Takeoff x={284} y={40} />
        {mid ? <><Line pts={[[284, 40], [284, 112], [265, 112]]} /><Sampler x={252} y={112} /><Txt x={252} y={90} size={13} color="var(--accent)">표본기</Txt><Signal pts={[[239, 112], [200, 112]]} /></>
          : <Signal pts={[[284, 40], [284, 112], [200, 112]]} />}
        <Block x={162} y={112} w={76} h={40} num="H(s)" />
        <Signal pts={[[124, 112], [58, 112], [58, 49]]} />
        <Txt x={6} y={162} anchor="start" size={14}>{'E에 펄스 1을 한 번 보낸 뒤 H에서 나온 표본'}</Txt>
        <line x1={24} x2={348} y1={262} y2={262} stroke="var(--muted)" />
        {back.map((v, k) => <g key={k}>
          <rect x={36 + 54 * k} y={262 - 70 * v} width={26} height={70 * v} fill="var(--ph-a)" />
          <Txt x={49 + 54 * k} y={256 - 70 * v}>{v.toFixed(2)}</Txt><Txt x={49 + 54 * k} y={280}>{String(k)}</Txt>
        </g>)}
        <Txt x={350} y={280} anchor="end">번째</Txt>
      </g>
    </svg>
    <Seg label="표본기의 자리" options={[{ value: false, label: '오차에만' }, { value: true, label: 'G와 H 사이에도' }]} value={mid} onChange={setMid} />
    <p className="fig-note">{mid ? '막대를 변환하면 G(z)H(z)다. H가 펄스를 받아 첫 표본부터 나온다.' : '막대를 변환하면 GH(z)다. H가 이어진 신호를 받아 0에서 시작한다.'} 값은 반올림했다. 돌아온 값은 가산점에서 빠진다.</p>
  </div>}</FigFrame>;
}
