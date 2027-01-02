import {useState} from 'react';
import {Slider} from '../../../visuals/common/Slider';
import {FigFrame} from '../../FigFrame';
import {solar} from './renew.math';
/** 전압을 옮기면 전압과 전류의 곱을 나타낸 사각형이 커지다가 줄어든다. */
export default function PvPoint(){
 const [g,setG]=useState(100),[v,setV]=useState(55);
 const {now,peak,points}=solar(g/100,v/100);
 return <FigFrame title="태양전지의 전류와 전압">{()=> <div className="fig-body">
 <svg className="viz-svg" viewBox="0 0 360 247" role="img" aria-label="전류 전압 곡선 위 운전점과 최대 전력점">
 <g fontSize={13} fill="var(--text)">
 <text x={10} y={18}>전류 (A)</text>
 <text x={283} y={239}>전압 (V)</text>
 {[1,2,3,4,5].map(i=><g key={i}><text x={17} y={205-32*i}>{i}</text><path d={'M38 '+(200-32*i)+' H310'} stroke="var(--line)"/></g>)}
 {[0,6,12,18,24].map(i=><text key={i} textAnchor="middle" x={38+11*i} y={218}>{i}</text>)}
 <rect x={38} y={now.y} width={now.x-38} height={200-now.y} fill="var(--ph-b)" opacity={.28}/>
 <path d="M38 30 V200 H318" fill="none" stroke="var(--text)"/>
 <path d={points.map(({x,y},j)=>(j?'L':'M')+x+' '+y).join(' ')} fill="none" stroke="var(--ph-a)" strokeWidth={3}/>
 <circle cx={peak.x} cy={peak.y} r={9} fill="none" stroke="var(--ph-c)" strokeWidth={3}/>
 <circle cx={now.x} cy={now.y} r={5} fill="var(--ph-b)"/>
 </g></svg>
 <p className="fig-note">● 운전점 {now.v.toFixed(2)} V · {now.i.toFixed(2)} A · {now.p.toFixed(1)} W<br/>○ 최대 전력점 약 {peak.v.toFixed(2)} V · {peak.p.toFixed(1)} W</p>
 <Slider label="전압 비 (%)" min={0} max={100} step={1} value={v} onChange={setV}/>
 <Slider label="일사 강도 비 (%)" min={40} max={100} step={10} value={g} onChange={setG}/>
 <p className="fig-note">전압은 개방전압, 일사 강도는 기준값에 대한 비다. 온도가 일정한 이상 다이오드 모형이다. 최댓값은 전압을 200등분해 찾았다. 전력은 반올림 전에 구했다.</p>
 </div>}</FigFrame>;
}
