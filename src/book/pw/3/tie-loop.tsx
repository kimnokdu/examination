import { useState } from 'react';
import { FigFrame } from '../../FigFrame';
import { Seg } from '../../../visuals/common/Seg';
import { routes } from './dispatch.math';

/** 두 번째 길을 끊으면 첫 길이 전력을 모두 맡는다. */
export default function TieLoop(){
  const [closed,set]=useState(true);
  const [a,b]=routes(closed);
  return <FigFrame title="두 변전소 사이의 두 경로">{()=><>
    <svg className="viz-svg" viewBox="0 0 360 184" role="img" aria-label="왼쪽 공급 모선과 오른쪽 부하 모선을 잇는 병렬 선로">
      <path d="M48 34 V150 M312 34 V150" stroke="var(--text)" strokeWidth={6}/>
      <path d="M48 56 H312" stroke="var(--ph-a)" strokeWidth={3}/>
      <path d={closed?'M48 130 H312':'M48 130 H160 L200 108 M200 130 H312'} stroke="var(--ph-c)" strokeWidth={3} fill="none"/>
      <path d="M238 49 L254 56 L238 63 Z" fill="var(--flow)"/>
      {closed&&<path d="M238 123 L254 130 L238 137 Z" fill="var(--flow)"/>}
      <text x={180} y={38} textAnchor="middle" fill="var(--ph-a)" fontSize={15}>위 경로 · X · {a} MW</text>
      <text x={180} y={159} textAnchor="middle" fill="var(--ph-c)" fontSize={15}>아래 경로 · 2X · {b} MW</text>
      <text x={48} y={21} textAnchor="middle" fill="var(--text)" fontSize={14}>공급</text>
      <text x={312} y={21} textAnchor="middle" fill="var(--text)" fontSize={14}>부하</text>
    </svg>
    <div className="fig-body">
      <Seg label="아래 경로" value={closed} onChange={set} options={[{label:'루프 닫기',value:true},{label:'아래 경로 열기',value:false}]}/>
      <p className="fig-note">총 90 MW를 왼쪽에서 오른쪽으로 보낸다. 화살촉은 전력의 방향이다. 저항과 충전전류를 무시했다. 선의 굵기는 전력과 무관하다.</p>
    </div>
  </>}</FigFrame>;
}
