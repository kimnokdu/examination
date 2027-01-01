import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { share } from './load-sharing.math';

/** 부하가 작을 때는 낮은 기전력 쪽으로 전류가 들어간다. */
export default function LoadSharing() {
  const [load,setLoad] = useState(60);
  const [e,setE] = useState(112);
  const { i1,i2,v } = share(load,e);
  return <FigFrame title="두 발전기가 나누어 내는 전류">{()=><div className="fig-body">
    <Seg label="1호기 기전력" options={[108,110,112].map(value=>({value,label:value+' V'}))} value={e} onChange={setE}/>
    <svg className="viz-svg" viewBox="0 0 360 210" role="img" aria-label="영점 오른쪽은 발전기가 내는 전류, 왼쪽은 받아들이는 전류">
      <g fontSize={14} fill="var(--text)" textAnchor="middle">
        <text x={180} y={22}>모선 전압 {v} V</text>
        <text x={83} y={53}>받음</text><text x={212} y={53}>내보냄</text>
        <path d="M108 60 V170" stroke="var(--muted)"/>
        {[i1,i2].map((i,j)=><g key={j}>
          <text x={30} y={93+j*55}>{j+1}호기</text>
          <rect x={108+Math.min(0,i)*3.6} y={75+j*55} width={Math.abs(i)*3.6} height={26} fill="var(--flow)"/>
          <text x={325} y={93+j*55} fill="var(--flow)">{Math.round(i).toString().replace('-','−')} A</text>
        </g>)}
        <text x={108} y={189}>0</text>
      </g>
    </svg>
    <Slider label="부하전류 I" min={0} max={80} step={10} value={load} onChange={setLoad} format={i=>i+' A'}/>
    <p className="fig-note">위 단추는 1호기 기전력이다. 2호기는 110 V, 내부저항은 각각 0.1 Ω이다. {i1<0?'1호기가 전류를 받는다.':i2<0?'2호기가 전류를 받는다.':'두 전류의 합이 부하전류다.'}</p>
  </div>}</FigFrame>;
}
