import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { arriving, leaving } from './branches.math';
import { Cross, pathOf, plane, PlaneAxes } from './parts/splane';

const p = plane({x0:8,x1:352,y0:6,y1:240},[-2.6,1.6],[-1.75,1.95]);
const steps = Array.from({length:121},(_,i)=>i/120);
const mirror = (z:{re:number;im:number}[]) => [z,z.map(({re,im})=>({re,im:-im}))];
const out = steps.map(q=>leaving(2.25*q));
const leave = [...mirror(out),out.map(z=>({re:z.real,im:0}))].map(z=>pathOf(p,z));
// 원점에서 영점까지 고르게 나아가도록 이득을 K = q/(1−q)로 키운다
const arrive = mirror(steps.map(q=>q<1 ? arriving(q/(1-q)) : {re:-1,im:1})).map(z=>pathOf(p,z));
const [ox,oy,zx,zy,wy] = [p.x(0),p.y(0),p.x(-1),p.y(1),p.y(-1)];
const arc = 22, d45 = Math.SQRT1_2;

/** 다른 점에서 그은 두 각이 정해지면 켤레점에서 나가거나 들어가는 각이 정해진다. */
export default function LeaveArrive() {
  const [going,setGoing] = useState(true);
  return <FigFrame title="켤레점 앞에서 잰 각">{()=> <div className="fig-body">
    <svg className="viz-svg" viewBox="0 0 360 246" role="img" aria-label={going?'극점 −1+j에서 −45도로 떠나는 궤적':'영점 −1+j에 오른쪽에서 들어가는 궤적'}>
      <PlaneAxes p={p} reName="σ" imName="jω"/>
      {(going?leave:arrive).map((d,i)=><path key={i} d={d} fill="none" stroke="var(--accent)" strokeWidth={4}/>)}
      <g fill="none" stroke="var(--ph-a)" strokeWidth={2}>
        <path d={`M${ox} ${oy}L${zx} ${zy}`}/>
        <path d={`M${ox+arc} ${oy}A${arc} ${arc} 0 0 0 ${ox-arc*d45} ${oy-arc*d45}`}/>
      </g>
      <g fill="none" stroke="var(--ph-b)" strokeWidth={2}>
        <path d={`M${zx} ${wy}V${zy}`}/>
        <path d={`M${zx+arc} ${wy}A${arc} ${arc} 0 0 0 ${zx} ${wy-arc}`}/>
        <path d={`M${zx} ${wy}H${zx+34}`} strokeDasharray="3 3"/>
      </g>
      <text x={ox+24} y={oy-16} fontSize={13} fill="var(--ph-a)">135°</text>
      <text x={zx-8} y={wy-14} fontSize={13} textAnchor="end" fill="var(--ph-b)">90°</text>
      {going ? <Cross x={ox} y={oy} r={7}/> : <><Cross x={ox-3} y={oy} r={7}/><Cross x={ox+3} y={oy} r={7}/></>}
      {[zy,wy].map(y=>going ? <Cross key={y} x={zx} y={y} r={7}/> : <circle key={y} cx={zx} cy={y} r={7} fill="var(--surface)" stroke="var(--text)" strokeWidth={2.4}/>)}
      <text x={zx-12} y={zy-10} fontSize={13} textAnchor="end" fill="var(--text)">−1+j</text>
      <text x={zx-14} y={wy+5} fontSize={13} textAnchor="end" fill="var(--text)">−1−j</text>
      <Arrow x1={zx+(going?5:8)} y1={zy+(going?5:0)} x2={zx+(going?44*d45:52)} y2={zy+(going?44*d45:0)} color="var(--ph-c)" width={3}/>
      <text x={zx-14} y={zy+9} fontSize={13} textAnchor="end" fill="var(--ph-c)">{going?'출발각 −45°':'도착각 0°'}</text>
    </svg>
    <Seg label="볼 각" options={[{value:true,label:'출발각'},{value:false,label:'도착각'}]} value={going} onChange={setGoing}/>
    <p className="legend-row"><span>× 극점</span><span>○ 영점</span><span style={{color:'var(--accent)'}}>굵은 선 궤적</span></p>
    <p className="fig-note">{going ? '180° − 135° − 90° = −45°. 켤레극점에서 오른쪽 아래로 떠난다.' : '원점에 극점이 둘이다. 180° + 2×135° − 90° = 360°, 곧 0°다. 근은 화살표를 거슬러 영점에 들어간다.'}</p>
  </div>}</FigFrame>;
}
