import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { power } from './swing.math';

const x = (d: number) => 36 + d * 1.65;
const y = (v: number) => 236 - v * 82;
const curve = (k: number) => Array.from({length:181}, (_,d)=>(d?'L':'M')+x(d)+' '+y(power(d,k))).join('');

/** 직렬콘덴서는 같은 상차각에서 보내는 전력을 늘린다. */
export default function Compensation() {
  const [k, setK] = useState(25);
  const [d, setD] = useState(45);
  return <FigFrame title="상차각과 직렬 보상률">
    {()=> <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 267" role="img" aria-label="직렬로 이은 선로와 콘덴서 및 보상 전후의 전력각 곡선">
        <g fontSize="13" textAnchor="middle">
          <text x="37" y="25" fill="var(--text)">송전단</text>
          <text x="124" y="19" fill="var(--ph-a)">선로</text>
          <text x="233" y="19" fill="var(--ph-c)">콘덴서</text>
          <text x="319" y="25" fill="var(--text)">수전단</text>
        </g>
        <g strokeWidth="2.5" fill="none">
          <path d="M37 38 H92 M156 38 H228 M238 38 H319" stroke="var(--text)"/>
          <path d="M92 38 A8 8 0 0 1 108 38 A8 8 0 0 1 124 38 A8 8 0 0 1 140 38 A8 8 0 0 1 156 38" stroke="var(--ph-a)"/>
          <path d="M228 26 V50 M238 26 V50" stroke="var(--ph-c)"/>
        </g>
        {[0,1,2].map(v=><g key={v}>
          <path d={'M36 '+y(v)+' H333'} stroke="var(--line)"/>
          <text x="17" y={y(v)+4} fontSize="13" fill="var(--muted)">{v}</text>
        </g>)}
        {[0,45,90,135,180].map(v=><text key={v} x={x(v)} y="258" textAnchor="middle" fontSize="13" fill="var(--muted)">{v}°</text>)}
        <path d={curve(0)} fill="none" stroke="var(--ph-a)" strokeWidth="2" strokeDasharray="5 3"/>
        <path d={curve(k)} fill="none" stroke="var(--ph-c)" strokeWidth="2.5"/>
        <line x1={x(d)} x2={x(d)} y1={y(power(d,k))} y2={y(0)} stroke="var(--muted)"/>
        <circle cx={x(d)} cy={y(power(d,k))} r="5" fill="var(--ph-c)"/>
      </svg>
      <p className="legend-row"><span style={{color:'var(--ph-a)'}}>점선 · 보상 전 {power(d).toFixed(2)}</span><span style={{color:'var(--ph-c)'}}>실선 · 보상 뒤 {power(d,k).toFixed(2)}</span></p>
      <Slider label="상차각" min={0} max={180} step={5} value={d} onChange={setD} format={v=>v+'°'}/>
      <Slider label="보상률" min={5} max={50} step={5} value={k} onChange={setK} format={v=>v+'%'}/>
      <p className="fig-note">한 상의 등가회로다. 세로는 보상 전 최대 전력을 1로 놓은 전력이다. 선로 외의 리액턴스는 뺐다.</p>
    </div>}
  </FigFrame>;
}
