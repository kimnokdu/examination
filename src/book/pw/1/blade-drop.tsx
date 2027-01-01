import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { pressure } from './shaft.math';

/** 정익과 동익의 경계에서 압력을 읽으면 어느 쪽에서 팽창하는지 보인다. */
export default function BladeDrop(){
  const [reaction,set]=useState(false);
  const p=pressure(reaction);
  return <FigFrame title="한 단을 지나는 증기의 압력">{()=> <div className="fig-body">
    <Seg label="단의 종류" value={reaction} onChange={set} options={[{value:false,label:'충동단'},{value:true,label:'반동단'}]}/>
    <svg className="viz-svg" viewBox="0 0 360 220" role="img" aria-label="왼쪽 정익과 오른쪽 동익을 지나는 증기의 입구와 출구 압력">
      {['정익','동익'].map((name,i)=>{
        const color=i?'var(--ph-c)':'var(--ph-b)';
        return <g key={name}>
          <rect x={44+136*i} y={30} width={136} height={148} fill={color} fillOpacity={0.08}/>
          <text x={112+136*i} y={21} fontSize={14} textAnchor="middle" fill={color}>{name}</text>
          <line x1={44+136*i} x2={180+136*i} y1={178-12*p[i]} y2={178-12*p[i+1]} stroke={color} strokeWidth={3}/>
        </g>;
      })}
      {p.map((v,i)=><g key={i}>
        <circle cx={44+136*i} cy={178-12*v} r={4} fill="var(--text)"/>
        <text x={44+136*i+(i===1?6:0)} y={166-12*v} fontSize={13} textAnchor={i===1?'start':'middle'} fill="var(--text)">{v} bar</text>
        <text x={44+136*i} y={201} fontSize={13} textAnchor="middle" fill="var(--muted)">{['입구','경계','출구'][i]}</text>
      </g>)}
    </svg>
    <p className="fig-note">각 지점의 정압을 예로 들어 직선으로 이었다. 반동단에서도 두 압력 강하가 꼭 같을 필요는 없다.</p>
  </div>}</FigFrame>;
}
