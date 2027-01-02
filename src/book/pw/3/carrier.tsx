import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';

/** 상용전류는 모선으로, 반송파는 결합점을 거쳐 통신장치로 간다. */
export default function Carrier(){
  const [radio,set]=useState(true);
  const power=radio?'var(--muted)':'var(--flow)';
  const signal=radio?'var(--accent)':'var(--muted)';
  return <FigFrame title="송전선 한쪽 끝의 반송통신">{()=><>
    <svg className="viz-svg" viewBox="0 0 360 224" role="img" aria-label="모선 앞에 직렬로 놓인 트랩과 송전선 쪽에서 갈라진 통신 회로">
      <g fill={power} fontSize={14} textAnchor="middle">
        <path d="M30 30 V100 M30 66 H78 M178 66 H230" stroke={power} strokeWidth={4}/>
        <text x={30} textAnchor="middle" y={120}>모선</text>
        <rect x={78} y={46} width={100} height={40} stroke={power} fill="none"/>
        <text x={128} textAnchor="middle" y={71}>선로 트랩</text>
      </g>
      <g fill={signal} fontSize={14}>
        <path d="M230 66 V111 M210 111 H250 M210 120 H250 M230 120 V162" stroke={signal} strokeWidth={3}/>
        <text x={198} y={120} textAnchor="end">결합콘덴서</text>
        <rect x={132} y={162} width={196} height={42} fill="none" stroke={signal}/>
        <text x={230} y={189} textAnchor="middle">결합장치와 송수신기</text>
      </g>
      <path d="M230 66 H346" stroke={radio?signal:power} strokeWidth={4}/>
      <path d="M300 58 L284 66 L300 74 Z" fill={radio?signal:power}/>
      <path d={radio?'M222 136 L230 152 L238 136 Z':'M64 58 L48 66 L64 74 Z'} fill={radio?signal:power}/>
      <circle cx={230} cy={66} r={5} fill="var(--text)"/>
      <text x={288} y={45} fontSize={14} fill="var(--text)">송전선</text>
    </svg>
    <div className="fig-body">
      <Seg label="주파수" value={radio} onChange={set} options={[{label:'상용주파수',value:false},{label:'반송파',value:true}]}/>
      <p className="fig-note">{radio?'트랩에서 막혀 통신장치 쪽으로 간다.':'트랩을 지나 모선으로 간다.'} 화살촉은 송전선에서 들어올 때의 방향이다. 주된 경로만 강조했다. 접지와 보호장치는 생략했다.</p>
    </div>
  </>}</FigFrame>;
}
