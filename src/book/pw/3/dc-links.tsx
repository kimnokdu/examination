import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';

/** 쌍극은 반대 극이 귀로가 되고 동극은 두 전류가 공통 귀로에 모인다. */
export default function DcLinks(){
  const [mode,set]=useState(1);
  const pair=mode===1;
  const rows=pair?['+극 · 오른쪽','−극 · 왼쪽']:mode===0?['+극 · 오른쪽','금속 귀선 · 왼쪽']:['+극 · 오른쪽','+극 · 오른쪽','공통 귀선 · 왼쪽'];
  return <FigFrame title="변환소 사이의 직류 전류 방향">{()=><>
    <svg className="viz-svg" viewBox="0 0 360 194" role="img" aria-label="송전 쪽 정류기와 수전 쪽 인버터 사이의 극선과 귀선">
      {[44,316].map((x,i)=><g key={x}>
        <rect x={x-36} y={32} width={72} height={148} stroke="var(--text)" fill="none"/>
        <text x={x} y={110} textAnchor="middle" fontSize={14} fill="var(--text)">{i?'인버터':'정류기'}</text>
      </g>)}
      {rows.map((name,i)=>{
        const y=50+i*(rows.length===2?108:54);
        const color=name.startsWith('+')?'var(--pole-n)':pair?'var(--pole-s)':'var(--muted)';
        return <g key={i}>
          <line x1={80} x2={280} y1={y} y2={y} stroke={color} strokeWidth={3}/>
          <text x={180} y={y-12} textAnchor="middle" fontSize={14} fill={color}>{name}</text>
          <path d={name.startsWith('+')?'M170 '+(y-7)+' L188 '+y+' L170 '+(y+7)+' Z':'M190 '+(y-7)+' L172 '+y+' L190 '+(y+7)+' Z'} fill="var(--flow)"/>
        </g>;
      })}
    </svg>
    <div className="fig-body">
      <Seg label="극 배치" value={mode} onChange={set} options={['단극식','쌍극식','동극식'].map((label,value)=>({label,value}))}/>
      <p className="fig-note">화살촉은 전류 방향만 나타낸다. {pair?'평형이라 중성점 전류가 없다.':'금속 귀선을 쓴 예다.'} 변환소 안의 밸브와 접지설비는 생략했다.</p>
    </div>
  </>}</FigFrame>;
}
