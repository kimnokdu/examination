import { useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { branches, travel } from './dc.math';

const fmt = (n: number) => Number(n.toFixed(1));

/** 한 가지를 끊으면 남은 가지의 전류가 늘어도 전체 전류는 줄어든다. */
export default function Junction() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10,host);
  useTime(clock);
  const [b,setB] = useState(3);
  const {i,left,right,drop,v} = branches(b);
  const open = !isFinite(b);
  const paths = [
    {d:'M38 95 V45 H195', amps:i},
    {d:'M195 45 V185', amps:left},
    {d:open ? 'M195 45 H302 V96 M302 134 V185 H195' : 'M195 45 H302 V185 H195', amps:right},
    {d:'M195 185 H38 V135', amps:i},
  ];
  return <FigFrame title="마디 a와 두 갈래의 전류" host={host}>{() => <>
    <svg className="viz-svg" viewBox="0 0 360 280" role="img" aria-label="18 V 전원에서 직렬 저항을 지나 두 병렬 가지로 나뉘는 전류">
      {paths.map(({d,amps}) => <g key={d}>
        <path d={d} fill="none" stroke="var(--muted)" strokeWidth="2" />
        {amps > 0 && <Flow d={d} at={travel(amps,clock.phase)} gap={16} />}
      </g>)}
      <g textAnchor="middle" fontSize="14" fill="var(--text)">
        <circle cx="38" cy="115" r="20" fill="none" stroke="var(--text)" strokeWidth="2" />
        <text x="38" y="112" fill="var(--pole-n)">+</text><text x="38" y="130" fill="var(--pole-s)">−</text>
        <text x="88" y="120" fill="var(--text)">18 V</text>
        <circle cx="195" cy="45" r="5" /><circle cx="195" cy="185" r="5" />
        <text x="195" y="27">a</text><text x="195" y="207">b</text>
        <g fill="var(--ph-a)">
          <rect x="91" y="37" width="46" height="16" />
          <text x="114" y="26">3 Ω</text><text x="114" y="76">{fmt(drop)} V</text>
        </g>
        <g fill="var(--ph-c)">
          <rect x="187" y="94" width="16" height="42" />
          <text x="157" y="120">6 Ω</text>
        </g>
        {open ? <text x="302" y="120">개로</text> : <g fill="var(--ph-b)">
          <rect x="294" y="94" width="16" height="42" />
          <text x="330" y="120">{b} Ω</text>
        </g>}
        <text x="248" y="120">{fmt(v)} V</text>
        <g fill="var(--flow)">
          <text x="49" y="26">{fmt(i)} A →</text>
          <text x="130" y="162">↓ {fmt(left)} A</text>
          <text x="248" y="162">{open ? '0 A' : '↓ '+fmt(right)+' A'}</text>
          <text x="180" y="231">마디 a　{fmt(i)} = {fmt(left)} + {fmt(right)}　[A]</text>
        </g>
        <text x="180" y="255">18 − {fmt(drop)} − {fmt(v)} = 0 [V]</text>
      </g>
    </svg>
    <div className="fig-body">
      <TimeBar clock={clock} label="시간" format={q => (10*q).toFixed(1)+' s'} />
      <Seg label="오른쪽 가지" options={[{value:3,label:'3 Ω'},{value:6,label:'6 Ω'},{value:Infinity,label:'개로'}]} value={b} onChange={setB} />
      <p className="fig-note">가운데 전압은 a와 b 사이의 값이다. 점의 속도는 전류에 비례하며 실제 전자의 속도와 다르다. 화살표는 방향만 나타낸다.</p>
    </div>
  </>}</FigFrame>;
}
