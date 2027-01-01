import { useState } from 'react';

import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { delays } from './relay.math';

/** 높은 쪽이 1이다. 한시동작은 올라가는 변만, 한시복귀는 내려가는 변만 오른쪽으로 밀린다. */
export default function RelayDelay() {

  const [d,setD] = useState(2);
  const colors = ['var(--text)','var(--ph-a)','var(--accent)'];
  return <FigFrame title="타이머가 늦추는 변" >
    {() => <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 240" role="img" aria-label="타이머가 늦추는 변" fontSize={14} fill="var(--text)">
        {delays(d).map(([on,off],i)=>{
          const y=56+65*i;
          return <g key={i} fill={colors[i]}>
            <text x={5} y={y-12}>{['입력','한시동작','한시복귀'][i]}</text>
            <path d={`M75 ${y} H${75+29*on} V${y-36} H${75+29*off} V${y} H336`} stroke={colors[i]} strokeWidth={2.5} fill="none"/>
          </g>;
        })}
        {Array.from({length:10},(_,k)=><g key={k}>
          <path d={`M${75+k*29} 12 V196`} stroke="var(--muted)" opacity={.4} strokeDasharray="3 4"/>
          <text x={71+k*29} y={219}>{k}</text>
        </g>)}
        <text x={9} y={219}>초</text>
      </svg>

      <Slider label="지연 시간" min={1} max={3} step={1} value={d} onChange={setD} format={v=>v+' s'}/>
      <p className="fig-note">높은 쪽이 1이다. 한시동작은 올라가는 변만, 한시복귀는 내려가는 변만 오른쪽으로 밀린다.</p>
    </div>}
  </FigFrame>;
}
