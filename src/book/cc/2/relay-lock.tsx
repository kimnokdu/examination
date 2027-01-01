import { useState } from 'react';

import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { interlock } from './relay.math';

/** 현재 접점으로 다음 명령의 허가 여부를 읽는다. 반대쪽이 아직 붙어 있으면 선택을 바꿔도 바로 넘어가지 못한다. */
export default function RelayLock() {

  const [request,setRequest] = useState(0);
  const [active,setActive] = useState(0);
  const rows = interlock(request,active);
  return <FigFrame title="전환접점과 상대의 b접점" >
    {() => <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 240" role="img" aria-label="전환접점과 상대의 b접점" fontSize={14} fill="var(--text)">
        <text x={18} y={94}>공통</text>
        <text x={16} y={150} fill="var(--accent)">선택 c</text>
        <path d={`M12 120 H48 L112 ${request?180:60}`} stroke="var(--accent)" strokeWidth={3} fill="none"/>
        <circle cx={48} cy={120} r={4} fill="var(--accent)"/>
        {rows.map(({name,other,closed,allowed},i)=>{
          const y=60+120*i;
          const color=i?'var(--ph-c)':'var(--ph-a)';
          return <g key={name}>
            <circle cx={112} cy={y} r={4} fill="var(--accent)"/>
            <text x={108} y={y+25}>{i?'a':'b'}</text>
            <path d={`M112 ${y} H170 M210 ${y} H260 M304 ${y} H338`} stroke="var(--text)" strokeWidth={2}/>
            <path d={`M170 ${y} L${closed?210:202} ${y-(closed?0:24)}`} stroke={i?'var(--ph-a)':'var(--ph-c)'} strokeWidth={3}/>
            <circle cx={210} cy={y} r={3}/>
            <text x={190} y={y+25} textAnchor="middle" fill={i?'var(--ph-a)':'var(--ph-c)'}>{other}의 b</text>
            <circle cx={282} cy={y} r={22} stroke={color} strokeWidth={2} fill="none"/>
            <text x={282} y={y+5} textAnchor="middle" fill={color}>{name}</text>
            <text x={282} y={y+45} textAnchor="middle" fill={color}>{allowed?'허가':'차단'}</text>
          </g>;
        })}
        <path d="M338 32 V211" stroke="var(--text)" strokeWidth={2}/>
      </svg>

      <Slider label="선택 c" min={0} max={1} step={1} value={request} onChange={setRequest} format={v=>v?'B 요구':'F 요구'}/>
      <Slider label="현재 붙은 접촉기" min={0} max={2} step={1} value={active} onChange={setActive} format={v=>['없음','F','B'][v]}/>
      <p className="fig-note">현재 접점으로 다음 명령의 허가 여부를 읽는다. 반대쪽이 아직 붙어 있으면 선택을 바꿔도 바로 넘어가지 못한다.</p>
    </div>}
  </FigFrame>;
}
