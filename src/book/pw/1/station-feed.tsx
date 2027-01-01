import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Unit } from './parts/Unit';
import { supply } from './shaft.math';

/** 발전 전에도 계통에서 펌프에 전력을 대는 길이 있다. */
export default function StationFeed(){
  const [run,set]=useState(false);
  const live='var(--flow)', idle='var(--line)';
  return <FigFrame title="소내 모선에 전기를 대는 두 길">{()=> <div className="fig-body">
    <Seg label="운전 상태" value={run} onChange={set} options={[{value:false,label:'기동 중'},{value:true,label:'병입 뒤'}]}/>
    <svg className="viz-svg" viewBox="0 0 360 250" role="img" aria-label="발전기 단자의 소내변압기와 계통 쪽 기동변압기가 소내 모선에 연결되는 경로">
      <g fill="none" strokeWidth={3}>
        <path d="M106 32 H134 M226 32 H254 M120 32 V65 H62 V88 M62 120 V154 H180" stroke={run?live:idle}/>
        <path d="M300 48 V88 M300 120 V154 H180" stroke={run?idle:live}/>
        <path d="M180 154 V206" stroke={live}/>
        <path d="M43 154 H317" stroke="var(--text)" strokeWidth={5}/>
      </g>
      <Unit x={60} y={32} name="발전기" tone="ph-a"/>
      <Unit x={180} y={32} name="주변압기" tone="muted"/>
      <Unit x={300} y={32} name="계통" tone="ph-c"/>
      <Unit x={62} y={104} name="소내변압기" tone="ph-b"/>
      <Unit x={300} y={104} name="기동변압기" tone="ph-a"/>
      <text x={196} y={183} fontSize={13} fill="var(--text)">소내 모선</text>
      <Unit x={180} y={222} name="펌프와 송풍기" width={120} tone="flow"/>
    </svg>
    <p className="fig-note">진한 전력 경로를 따라가면 {supply(run)}가 소내 모선에 전기를 댄다. 단선결선도의 기호는 열고 닫힘을 뜻하지 않는다. 차단기와 예비 회로는 생략했다.</p>
  </div>}</FigFrame>;
}
