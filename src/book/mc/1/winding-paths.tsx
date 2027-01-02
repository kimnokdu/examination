import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { paths } from './winding.math';

/** 병렬회로가 늘면 한 길의 직렬 도체와 전류가 함께 줄어든다. */
export default function WindingPaths() {
  const [p,setP]=useState(4);
  return <FigFrame title="단중 권선의 병렬회로">{()=><div className="fig-body">
    <Seg label="극수" options={[2,4,6].map(value=>({value,label:value+'극'}))} value={p} onChange={setP}/>
    <svg className="viz-svg" viewBox="0 0 360 236" role="img" aria-label="한 줄은 병렬회로 하나, 구리색 한 칸은 직렬 도체 40개">
      {[false,true].map((wave,i)=>{
        const {a,current,series,voltage}=paths(p,wave);
        const x=90+180*i;
        return <g key={i} textAnchor="middle" fontSize={14} fill="var(--text)">
          <text x={x} y={20}>{wave?'파권':'중권'} · {a}길</text>
          {Array.from({length:a},(_,j)=><g key={j}>
            {Array.from({length:series/40},(_,l)=><rect key={l} x={x+(l-series/80)*24} y={92+(j-(a-1)/2)*21} width={22} height={13} fill="var(--m-copper)"/>)}
          </g>)}
          <text x={x} y={181}>한 길 {series}개</text>
          <text x={x} y={205} fill="var(--flow)">한 길 {current} A</text>
          <text x={x} y={222}>{voltage} V</text>
        </g>;
      })}
    </svg>
    <p className="fig-note">총도체수는 480, 전기자 전류는 120 A다. 한 줄이 한 길이고 한 칸은 도체 40개다. 맨 아래는 1극당 0.02 Wb, 900 rpm일 때의 유기기전력이다. 도체를 묶는 원리만 보인다.</p>
  </div>}</FigFrame>;
}
