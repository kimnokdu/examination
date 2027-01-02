import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { correction } from './regulator.math';

const mag = makeScale({x0:40,x1:335,y0:25,y1:104},[-2,2],[0,4]);
const angle = makeScale({x0:40,x1:335,y0:158,y1:244},[-2,2],[-45,45]);

/** 극점과 영점의 순서를 바꾸면 위상의 부호와 이득이 큰 대역이 바뀐다. */
export default function PhasePair() {
  const [lead,setLead] = useState(true);
  return <FigFrame title="같은 두 꺾임주파수로 만든 보상기">{()=> <div className="fig-body">
    <svg className="viz-svg" role="img" aria-label="진상과 지상의 이득과 위상, 각주파수는 로그 눈금" viewBox="0 0 360 280">
      {[mag,angle].map((s,i)=><g key={i}>
        <Axes s={s} xTicks={[-2,-1,0,1,2]} fmtX={v=>String(10**v)}
          yTicks={i ? [-40,0,40] : [0,1,2,3,4]} yLabel={i ? '위상 (°)' : '이득 (배)'} xLabel={i ? 'ω (rad/s)' : undefined}/>
        {[0.5,2].map(w=><line key={w} x1={s.x(Math.log10(w))} x2={s.x(Math.log10(w))} y1={s.box.y0} y2={s.box.y1} strokeDasharray="3 3" stroke="var(--muted)"/>)}
        <path d={s.path(v=>correction(10**v,lead)[i ? 'phase' : 'gain'])} fill="none" strokeWidth={2.6} stroke={i ? 'var(--ph-a)' : 'var(--accent)'}/>
      </g>)}
    </svg>
    <Seg label="보상" options={[{label:'진상',value:true},{label:'지상',value:false}]} value={lead} onChange={setLead}/>
    <p className="fig-note">점선은 왼쪽부터 {lead?'영점과 극점':'극점과 영점'}이다. 꼭대기의 위상은 약 {lead?'':'−'}{Math.abs(correction(1,lead).phase).toFixed(1)}°다. {lead?'직류 이득을 1로':'고주파 이득이 1이 되게 직류 이득을 4로'} 두었다.</p>
  </div>}</FigFrame>;
}
