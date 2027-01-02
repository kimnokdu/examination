import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { gapState, strength, trv } from './interruption.math';

const x = (u: number) => 135 + 99*u;
const y = (v: number) => 235 - 50*v;
const line = (fn: (t:number)=>number, end:number) => Array.from({length:121},(_,i)=>{
  const t = i * end / 120;
  return (i?'L':'M') + x(t) + ' ' + y(fn(t));
}).join('');

/** 전류가 사라져도 틈의 절연이 늦게 회복되면 다시 아크가 붙는다. */
export default function ArcRecovery() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(9, host);
  useTime(clock);
  const [fast,set] = useState(true);
  const u = 3*clock.phase-1;
  const {arc, gap, failed, voltage} = gapState(u,fast);
  const end = fast ? 2 : 0.5;
  return <FigFrame host={host} title="전류 영점 뒤 접점 사이의 전압">
    {()=> <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 266" role="img" aria-label="고정 접점과 가동 접점 사이의 아크 및 절연내력과 재기전압의 비교">
        <g fontSize="14" textAnchor="middle">
          <text x="78" y="21" fill="var(--ph-a)">고정 접점</text>
          <text x="278" y="21" fill="var(--ph-c)">가동 접점</text>
          <text x="180" y="85" fill={arc?'var(--flow)':'var(--text)'}>{failed?'재발호':arc?'아크':gap===0?'접촉':'소호'}</text>
        </g>
        <path d="M35 40 H134 V31 H156 V65 H134 V56 H35 Z" fill="var(--ph-a)"/>
        <path d={'M'+(156+gap)+' 31 H'+(178+gap)+' V40 H325 V56 H'+(178+gap)+' V65 H'+(156+gap)+' Z'} fill="var(--ph-c)"/>
        {arc && <line x1="156" y1="48" x2={156+gap} y2="48" stroke="var(--flow)" strokeWidth="6"/>}
        {[0,1,2].map(v=><g key={v}>
          <path d={'M36 '+y(v)+' H333'} stroke="var(--line)"/>
          <text x="18" y={y(v)+4} fontSize="13" fill="var(--text)">{v}</text>
        </g>)}
        <path d="M135 105 V235" stroke="var(--muted)" strokeDasharray="2 3"/>
        <path d={line(t=>strength(t,fast),end)} stroke="var(--ok)" strokeDasharray="6 3" strokeWidth="2.5" fill="none"/>
        <path d={line(trv,2)} stroke="var(--muted)" strokeDasharray="2 4" fill="none"/>
        <path d={'M36 235 H135 '+line(trv,end)+(fast?'':' V235 H333')} stroke="var(--accent)" strokeWidth="2.5" fill="none"/>
        <circle cx={x(u)} cy={y(voltage)} r="5" fill="var(--text)"/>
        <g fontSize="13" textAnchor="middle" fill="var(--text)">
          <text x="36" y="258">개극</text><text x="135" y="258">영점</text>
          <text x="234" y="258">1</text><text x="333" y="258">2</text>
        </g>
      </svg>
      <p className="legend-row"><span style={{color:'var(--accent)'}}>실선 · 접점 전압</span><span style={{color:'var(--ok)'}}>긴 점선 · 절연내력</span></p>
      <TimeBar clock={clock} label="상대 시간" format={q=>(q*3-1).toFixed(2).replace('-','−')}/>
      <Seg label="절연 회복" value={fast} onChange={set} options={[{value:true,label:'빠른 회복'},{value:false,label:'느린 회복'}]}/>
      <p className="fig-note">전원 순간값과 예상 첫 봉우리까지의 시간을 각각 1로 놓았다. 영점 전은 시간을 압축했다. 느린 회복에서 가는 점선은 다시 붙지 않았다면 걸릴 전압이다. 아크 전압은 0으로 보았다.</p>
    </div>}
  </FigFrame>;
}
