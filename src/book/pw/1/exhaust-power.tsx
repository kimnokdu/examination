import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Unit } from './parts/Unit';
import { balance } from './shaft.math';

/** 가스터빈에서 남은 열 가운데 회수한 몫에만 증기 쪽 효율을 곱한다. */
export default function ExhaustPower(){
  const [r,set]=useState(80);
  const values=balance(r);
  return <FigFrame title="연료 열입력 100 MW의 행방">{()=> <div className="fig-body">
    <svg className="viz-svg" viewBox="0 0 360 255" role="img" aria-label="가스터빈 배기가스로 증기를 만들 때의 전력 두 몫과 버린 열">
      <path d="M106 48 H127 M233 48 H254" stroke="var(--muted)" strokeWidth={2}/>
      <Unit x={60} y={48} name="가스터빈" tone="ph-a"/>
      <Unit x={180} y={48} name="배열회수보일러" tone="ph-b" width={106}/>
      <Unit x={300} y={48} name="증기터빈" tone="ph-c"/>
      <text x={120} y={22} textAnchor="middle" fill="var(--muted)" fontSize={12}>배기가스</text>
      <text x={240} y={22} textAnchor="middle" fill="var(--muted)" fontSize={12}>증기</text>
      {values.map((v,i)=>{
        const color=['var(--ph-a)','var(--ph-c)','var(--muted)'][i];
        const y=102+44*i;
        return <g key={i}>
          <text x={12} y={y+5} fontSize={13} fill={color}>{['가스 전력','증기 전력','버린 열'][i]}</text>
          <rect x={84} y={y-9} width={3*v} height={18} fill={color}/>
          <text x={274} y={y+5} fontSize={13} fill={color}>{v.toFixed(1)} MW</text>
        </g>;
      })}
      <text x={180} y={239} textAnchor="middle" fontSize={15} fill="var(--text)">종합 효율 {(40+values[1]).toFixed(1)}%</text>
    </svg>
    <Slider label="남은 열의 회수율 (%)" min={0} max={100} step={10} value={r} onChange={set}/>
    <p className="fig-note">가스 쪽 효율은 40%, 증기 쪽은 30%로 고정했다. 왼쪽부터 열을 넘기는 순서다. 회수율 100%는 계산상 한계다.</p>
  </div>}</FigFrame>;
}
