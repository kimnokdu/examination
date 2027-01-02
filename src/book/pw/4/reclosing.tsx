import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { poleState } from './interruption.math';

const colors = ['var(--ph-a)','var(--ph-b)','var(--ph-c)'];

/** 단상 재폐로는 무전압 시간에도 두 건전상의 연결을 남긴다. */
export default function Reclosing() {
  const [single,setSingle] = useState(true);
  const [permanent,setPermanent] = useState(false);
  return <FigFrame title="a상 지락 뒤 한 번 다시 닫기">
    {()=> <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 241" role="img" aria-label="고장 직후부터 재폐로 결과까지 세 상의 개방과 연결 상태">
        {['고장 직후','차단 뒤','재폐로','결과'].map((s,i)=><text key={s} x={77+79*i} y="23" fontSize="14" textAnchor="middle" fill="var(--text)">{s}</text>)}
        {colors.map((color,p)=>{
          const y=57+62*p;
          return <g key={color}>
            <text x="8" y={y+5} fontSize="15" fill={color}>{'abc'[p]}상</text>
            {[0,1,2,3].map(i=>{
              const state=poleState(single,permanent,p,i);
              const x=77+79*i;
              const open=state==='개방';
              return <g key={i}>
                <path d={'M'+(x-31)+' '+y+' H'+(x-11)+' L'+(x+11)+' '+(open?y-17:y)+' M'+(x+11)+' '+y+' H'+(x+31)} strokeWidth="3" stroke={color} fill="none"/>
                {[-11,11].map(dx=><circle key={dx} cx={x+dx} cy={y} r="3.5" fill={color}/>)}
                <text x={x} y={y+24} textAnchor="middle" fontSize="13" fill={color}>{state}</text>
              </g>;
            })}
          </g>;
        })}
        <text x="180" y="232" fontSize="14" textAnchor="middle" fill={permanent?'var(--bad)':'var(--ok)'}>{permanent?'다시 차단 · 재폐로 금지':'세 상 송전 계속'}</text>
      </svg>
      <Seg label="재폐로 방식" value={single} onChange={setSingle} options={[{value:true,label:'단상'},{value:false,label:'3상'}]}/>
      <Seg label="고장" value={permanent} onChange={setPermanent} options={[{value:false,label:'일시 고장'},{value:true,label:'영구 고장'}]}/>
      <p className="fig-note">한쪽 차단기의 접점 상태를 왼쪽부터 읽는다. 양단이 함께 동작하고 재폐로 실패 때는 세 상을 모두 여는 예다. 칸 간격은 시간을 나타내지 않는다.</p>
    </div>}
  </FigFrame>;
}
