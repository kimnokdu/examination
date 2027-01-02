import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { duty } from './interruption.math';

/** 고속도 재폐로 책무에서는 첫 차단 뒤 다음 투입까지의 여유가 짧다. */
export default function BreakerDuty() {
  const [high,set] = useState(true);
  const {rests,total} = duty(high);
  return <FigFrame title="열고 닫는 차례와 두 대기 시간">
    {()=> <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 190" role="img" aria-label="차단 한 번과 투입 직후 차단 두 번 사이의 대기 시간">
        <g fontSize="14" textAnchor="middle" fill="var(--text)">
          <text x="33" y="43">닫힘</text><text x="33" y="109">열림</text>
          <text x="88" y="21">O</text><text x="199" y="21">CO</text><text x="310" y="21">CO</text>
          <text x="180" y="176">대기 시간 합계 {total}초</text>
        </g>
        <path d="M61 38 H88 V104 H185 V38 H213 V104 H296 V38 H324 V104 H348" fill="none" strokeWidth="3" stroke="var(--accent)"/>
        {rests.map((r,i)=>{
          const a=i?213:88, b=i?296:185;
          return <g key={i}>
            <path d={'M'+a+' 116 V125 H'+b+' V116'} stroke="var(--muted)" fill="none"/>
            <text x={(a+b)/2} y="146" fontSize="14" textAnchor="middle" fill="var(--text)">{r}초</text>
          </g>;
        })}
      </svg>
      <Seg label="동작책무의 예" value={high} onChange={set} options={[{value:false,label:'일반용'},{value:true,label:'고속도용'}]}/>
      <p className="fig-note">가로는 동작 순서다. 대기 시간은 괄호 아래 숫자로 읽는다. 동작에 걸린 시간은 합계에서 뺐다.</p>
    </div>}
  </FigFrame>;
}
