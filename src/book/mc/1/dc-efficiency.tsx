import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { balance } from './dc-loss.math';

const curve = Array.from({ length: 301 }, (_, i) =>
  `${i ? 'L' : 'M'}${30+i} ${140-balance(i/300).efficiency}`).join(' ');

/** 손실 두 막대가 나란해질 때 효율 곡선의 가장 높은 곳에 닿는다. */
export default function DcEfficiency() {
  const [load, setLoad] = useState(60);
  const b = balance(load / 100);
  return <FigFrame title="부하에 따른 손실과 효율">
    {() => <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 267" role="img" aria-label="부하율에 따른 효율 곡선과 고정손, 가변손">
        <g fontSize={13} fill="var(--muted)">
          <text x={30} y={21} fill="var(--accent)">효율 {b.efficiency.toFixed(2)} %</text>
          <text x={330} y={21} textAnchor="end">입력 {Math.round(b.input)} W</text>
          <path d="M30 40 H330 M30 90 H330 M30 140 H330" fill="none" stroke="var(--line)" />
          {[0,50,100].map(v => <text key={v} x={26} y={144-v} textAnchor="end">{v}</text>)}
          <text x={30} y={161}>0</text>
          <text x={180} y={161} textAnchor="middle">부하율 [%]</text>
          <text x={330} y={161} textAnchor="end">100</text>
        </g>
        <path d={curve} stroke="var(--accent)" strokeWidth={2.5} fill="none" />
        <line x1={30+3*load} x2={30+3*load} y1={140} y2={140-b.efficiency} stroke="var(--accent)" strokeDasharray="3 3" />
        <circle cx={30+3*load} cy={140-b.efficiency} r={5} fill="var(--accent)" />
        {[b.fixed, b.variable].map((w, i) => <g key={i} fill={i ? 'var(--ph-b)' : 'var(--ph-a)'}>
          <text x={30} y={185+44*i} fontSize={14}>{i ? '가변손' : '고정손'} {Math.round(w)} W</text>
          <rect x={30} y={193+44*i} width={300} height={13} fill="var(--line)" />
          <rect x={30} y={193+44*i} width={0.75*w} height={13} />
        </g>)}
      </svg>
      <Slider label="부하율" min={0} max={100} step={5} value={load} onChange={setLoad} format={v => v+' %'} />
      <p className="fig-note">출력 {Math.round(b.output)} W. {load === 60 ? '두 손실이 같아 효율이 가장 높다.' : load < 60 ? '고정손이 더 크다. 부하를 조금 늘리면 효율이 오른다.' : '가변손이 더 크다. 부하를 조금 줄이면 효율이 오른다.'}</p>
    </div>}
  </FigFrame>;
}
