import { useState } from 'react';

import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { split } from './state.math';

/** 점선은 두 실선의 높이를 더한 값이다. 초깃값이 0이면 입력의 몫과 합이 겹친다. */
export default function StateSum() {
  
  const [a,setA] = useState(2);
  const colors = ['var(--ph-a)','var(--accent)','var(--text)'];
  return <FigFrame title="초기 상태와 단위계단의 몫" >
    {() => <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 240" role="img" aria-label="초기 상태와 단위계단의 몫" fontSize={14} fill="var(--text)">
        <path d="M36 40 V200 H340" fill="none" stroke="var(--muted)"/>
        {[0,1,2].map(i=><g key={i}>
          <text x={15} y={205-76*i}>{i}</text>
          <text x={42+i*105} y={22} fill={colors[i]}>{['초기 상태','입력','합'][i]}</text>
          <path d={'M'+Array.from({length:151},(_,k)=>[36+2*k,200-76*split(k/30,a)[i]].join(' ')).join(' L')} fill="none" stroke={colors[i]} strokeWidth={2.5} strokeDasharray={i===2?'6 4':undefined}/>
        </g>)}
        <text x={30} y={222}>0</text><text x={315} y={222}>5 s</text>
      </svg>
      
      <Slider label="초깃값" min={0} max={2} step={.25} value={a} onChange={setA}/>
      <p className="fig-note">점선은 두 실선의 높이를 더한 값이다. 초깃값이 0이면 입력의 몫과 합이 겹친다.</p>
    </div>}
  </FigFrame>;
}
