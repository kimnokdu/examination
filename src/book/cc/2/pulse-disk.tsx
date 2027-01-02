import { useState } from 'react';

import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { pole, mode } from './pulse.math';

/** 왼쪽은 가로가 실수축, 세로가 허수축이다. 극점의 각이 ±60°라 여섯 칸마다 같은 방향의 봉우리가 온다. 원점에서 잰 거리가 1을 넘으면 봉우리가 자란다. */
export default function PulseDisk() {

  const [r,setR] = useState(.9);
  const [a,b] = pole(r);
  return <FigFrame title="켤레극점과 표본의 증감" >
    {() => <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 240" role="img" aria-label="켤레극점과 표본의 증감" fontSize={14} fill="var(--text)">
        <text x={48} y={22}>단위원</text><text x={204} y={22} fill="var(--ph-a)">자유응답</text>
        <circle cx={85} cy={120} r={66} fill="none" stroke="var(--text)" />
        <path d="M9 120 H161 M85 43 V197 M185 120 H348" stroke="var(--muted)"/>
        {[-1,1].map(sign=><g key={sign}>
          <path d={`M85 120 L${85+66*a} ${120+sign*66*b}`} stroke="var(--accent)"/>
          <circle cx={85+66*a} cy={120+sign*66*b} r={5} fill="var(--accent)"/>
        </g>)}
        {Array.from({length:13},(_,k)=><path key={k} d={`M${191+12*k} 120 V${120-28*mode(r,k)}`} stroke="var(--ph-a)" strokeWidth={5}/>)}
        <text x={43} y={224} fill="var(--accent)">극점 두 개</text>
        {[0,6,12].map(k=><text key={k} x={191+12*k} y={224} textAnchor="middle">{k}</text>)}
        <text x={300} y={224} textAnchor="middle">k</text><text x={154} y={136}>1</text>
      </svg>

      <Slider label="거리 ρ" min={.5} max={1.1} step={.05} value={r} onChange={setR} format={v=>v.toFixed(2)}/>
      <p className="fig-note">왼쪽은 가로가 실수축, 세로가 허수축이다. 극점의 각이 ±60°라 여섯 칸마다 같은 방향의 봉우리가 온다. 원점에서 잰 거리가 1을 넘으면 봉우리가 자란다.</p>
    </div>}
  </FigFrame>;
}
