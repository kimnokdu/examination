import { useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { useClock, useTime } from '../../../motion/useClock';
import { TimeBar } from '../../../motion/TimeBar';
import { Seg } from '../../../visuals/common/Seg';
import { Nodes, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { branches } from './resistive.math';

const cases = [[12,6],[12,0],[0,6],[0,12]];
const signed = (x:number) => String(x).replace('-', '−');

/** 전원을 하나씩 남기면 두 망의 전류가 바뀌고 가운데에는 그 차가 흐른다. */
export default function MeshSum(){
  const host=useRef<HTMLElement>(null);
  const clock=useClock(6,host);
  const t=useTime(clock);
  const [mode,setMode]=useState(0);
  const [l,r]=cases[mode];
  const s=branches(l,r);
  return <FigFrame title="두 망이 함께 쓰는 2 Ω" host={host}>
    {()=><>
      <svg className="viz-svg" viewBox="0 0 360 243" role="img" aria-label="외곽 두 가지의 전원과 중앙 부하를 지나는 전류">
        <Txt x={180} y={18}>{'A   '+s.v+' V'}</Txt>
        {[l,r].map((e,j)=>{
          const x=j?318:42;
          const color=j?'var(--ph-b)':'var(--ph-a)';
          const mid=j?249:111;
          return <g key={x}>
            <Sym kind="R" x={j?180:42} y={34} len={138} color={color} label="4 Ω"/>
            <Wire pts={[[x,34],[x,80]]}/>
            {e?<Sym kind="E" x={x} y={80} rot={90} len={58} color={color} label={e+' V'} lx={j?293:67} anchor={j?'end':'start'}/>:
              <><Wire pts={[[x,80],[x,138]]}/><Txt x={mid} y={113}>단락</Txt></>}
            <Wire pts={[[x,138],[x,185],[180,185]]}/>
            <Txt x={mid} y={77} color={color}>{'망 '+(j+1)+' ↻'}</Txt>
            <Txt x={mid} y={153} color={color}>{'I_'+(j+1)+' = '+signed(j?s.second:s.first)+' A'}</Txt>
          </g>;
        })}
        <Sym kind="R" x={180} y={34} rot={90} len={151} label="2 Ω" color="var(--ph-c)"/>
        <Nodes at={[[180,34],[180,185]]}/>
        <Flow d="M170 185 H42 V140" at={40*t*s.first}/>
        <Flow d="M318 140 V185 H190" at={40*t*s.second}/>
        <Flow d="M165 48 V172" at={40*t*s.load}/>
        <Txt x={180} y={207}>B   0 V</Txt>
        <Txt x={180} y={232} color="var(--flow)">{'A → B   '+s.load+' A'}</Txt>
      </svg>
      <div className="fig-body">
        <TimeBar clock={clock} format={q=>(6*q).toFixed(1)+' s'}/>
        <Seg label="전원" value={mode} onChange={setMode} options={['둘 다','왼쪽만','오른쪽만','자리 교환'].map((label,value)=>({label,value}))}/>
        <p className="fig-note">긴 판이 +극이다. 망 번호 옆은 기준 방향이다. 점의 속도는 전류 크기에 비례하며 가운데 점은 저항 옆에 그렸다. 자리 교환은 왼쪽만 켠 상태에서 12 V를 오른쪽으로 옮긴다.</p>
      </div>
    </>}
  </FigFrame>;
}
