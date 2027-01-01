import { useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { fields } from './load-sharing.math';

function Branches({left,linked,clock}:{left:number;linked:boolean;clock:Clock}) {
  useTime(clock);
  const {first,second,right,across}=fields(left,linked);
  const flow=(d:string,i:number,head:string)=><>
    <path d={d} stroke="var(--line)" strokeWidth={3} fill="none"/>
    {i!==0 && <Flow d={d} at={clock.phase*15*i/5}/>}
    {i!==0 && <path d={head} fill="var(--flow)"/>}
  </>;
  const up=(x:number,y:number)=>`M${x} ${y} L${x-7} ${y+14} L${x+7} ${y+14} Z`;
  return <svg className="viz-svg" viewBox="0 0 360 252" role="img" aria-label="전기자와 직권계자 사이의 두 접속점을 잇는 균압선과 전류">
    <g textAnchor="middle" fill="var(--text)" fontSize={14}>
      <text x={180} y={18} fill="var(--pole-n)">＋ 모선으로 60 A</text>
      <path d="M80 32 H280" stroke="var(--pole-n)" strokeWidth={3}/>
      {linked && flow('M80 140 H280',across,across>0?'M189 140 L175 133 L175 147 Z':'M171 140 L185 133 L185 147 Z')}
      <text x={180} y={121}>{linked?'균압선':'열림'}</text>
      {linked && <text x={180} y={166} fill="var(--flow)">{across<0?'왼쪽으로 ':across>0?'오른쪽으로 ':''}{Math.abs(across)} A</text>}
      {[80,280].map((x,j)=><g key={x}>
        <rect x={x-14} y={61} width={28} height={42} rx={6} fill="none" stroke="var(--m-copper)" strokeWidth={3}/>
        {flow('M'+x+' 140 V32',j?second:first,up(x,112))}
        {flow('M'+x+' 212 V140',j?right:left,up(x,168))}
        <circle cx={x} cy={140} r={4} fill="var(--text)"/>
        <text x={j?324:36} y={87} fill="var(--flow)">{j?second:first} A</text>
        <text x={j?324:36} y={192} fill="var(--flow)">{j?right:left} A</text>
        <text x={x} y={234}>{j+1}호기 전기자</text>
      </g>)}
      <text x={180} y={87} fill="var(--m-copper)">직권계자</text>
    </g>
  </svg>;
}

/** 전기자가 나누어 내는 몫이 바뀌어도 균압선을 이으면 같은 저항의 직권계자는 반씩 나누어 받는다. */
export default function Equalizer() {
  const [linked,setLinked]=useState(true);
  const [left,setLeft]=useState(40);
  const host=useRef<HTMLElement>(null);
  const clock=useClock(4,host);
  return <FigFrame title="직권계자로 들어가는 전류" host={host}>{()=><div className="fig-body">
    <Seg label="균압선" options={[{value:false,label:'균압선 끊음'},{value:true,label:'균압선 이음'}]} value={linked} onChange={setLinked}/>
    <Branches left={left} linked={linked} clock={clock}/>
    <TimeBar clock={clock} label="흐름" format={q=>(4*q).toFixed(1)+'초'}/>
    <Slider label="1호기 전기자" min={10} max={50} step={5} value={left} onChange={setLeft} format={i=>i+' A'}/>
    <p className="fig-note">두 직권계자의 저항은 같다. 전기자 전류를 정해 놓고 양극 쪽만 그렸다. 화살촉은 전류의 방향이다. 점의 빠르기는 전류의 크기에 비례하며 실제 이동 속도와 다르다.</p>
  </div>}</FigFrame>;
}
