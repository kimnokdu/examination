import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { warming } from './dc-loss.math';

/** 온도가 오르며 방열이 늘어나면 같은 손실에도 온도가 더디게 오른다. */
export default function DcHeating() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(16, host);
  const [w, setW] = useState(400);
  const t = useTime(clock) * 5;
  const p = warming(t, w);
  const cool = Math.round(p.cooling);
  const curve = Array.from({ length: 81 }, (_, i) =>
    `${i ? 'L' : 'M'}${32+i*3.7} ${156-2*warming(i,w).rise}`).join(' ');
  return <FigFrame title="열이 쌓이는 동안" host={host}>
    {() => <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 252" role="img" aria-label="시간에 따른 온도상승과 손실 중 밖으로 나가는 몫">
        <g fontSize={14} fill="var(--muted)">
          <text x={32} y={19} fill="var(--accent)">온도상승 {p.rise.toFixed(1)} K</text>
          <text x={328} y={19} textAnchor="end">평형 {w/10} K</text>
          {[0,30,60].map(v => <text key={v} x={26} y={160-2*v} textAnchor="end">{v}</text>)}
          <path d="M32 36 V156 H328 M32 96 H328" stroke="var(--line)" fill="none" />
          <line x1={32} x2={328} y1={156-w/5} y2={156-w/5} stroke="var(--muted)" strokeDasharray="5 4" />
          <text x={32} y={177}>0</text>
          <text x={180} y={177} textAnchor="middle">시간 [분]</text>
          <text x={328} y={177} textAnchor="end">80</text>
          <path d={curve} stroke="var(--accent)" strokeWidth={2.5} fill="none" />
          <circle cx={32+t*3.7} cy={156-2*p.rise} r={5} fill="var(--accent)" />
          <text x={32} y={206} fill="var(--flow)">방열 {cool} W</text>
          <text x={328} y={206} textAnchor="end" fill="var(--ph-a)">저장 {w-cool} W</text>
          <rect x={32} y={218} width={296*p.cooling/w} height={18} fill="var(--flow)" />
          <rect x={32+296*p.cooling/w} y={218} width={296*p.stored/w} height={18} fill="var(--ph-a)" />
        </g>
      </svg>
      <TimeBar clock={clock} format={q => (80*q).toFixed(1)+'분'} />
      <Slider label="일정한 손실" min={200} max={600} step={100} value={w} onChange={setW} format={v => v+' W'} />
      <p className="fig-note">80분을 16초로 줄였다. 점선은 평형 온도상승이다. 아래 막대 전체가 선택한 손실이고 왼쪽이 밖으로 나가는 몫이다.</p>
    </div>}
  </FigFrame>;
}
