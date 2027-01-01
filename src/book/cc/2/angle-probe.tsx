import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { minus } from '../../../visuals/common/geom';
import { FigFrame } from '../../FigFrame';
import { Cross, plane, PlaneAxes } from './parts/splane';
import { probe } from './branches.math';

const p = plane({x0:10,x1:350,y0:10,y1:185},[-5,1],[-0.65,2.65]);
const colors = ['var(--ph-a)', 'var(--accent)'];

/** 두 각의 합을 맞춘 뒤에야 길이의 곱이 이득이 된다. */
export default function AngleProbe() {
  const [x,setX] = useState(-2);
  const {angles,gain} = probe(x);
  const [a,b] = angles.map(Math.round);
  return <FigFrame title="두 극점에서 같은 점까지">{() => <div className="fig-body">
    <svg className="viz-svg" viewBox="0 0 360 190" role="img" aria-label="높이 j2인 점까지 두 선과 실수축이 이루는 각">
      <PlaneAxes p={p} reName="σ" imName="jω"/>
      {[-4,0].map((v,i) => {
        const r = angles[i]*Math.PI/180;
        return <g key={v} stroke={colors[i]} fill="none">
          <line x1={p.x(v)} y1={p.y(0)} x2={p.x(x)} y2={p.y(2)} strokeWidth={2.5}/>
          <path d={`M${p.x(v)+24} ${p.y(0)}A24 24 0 0 0 ${p.x(v)+24*Math.cos(r)} ${p.y(0)-24*Math.sin(r)}`}/>
          <Cross x={p.x(v)} y={p.y(0)} color={colors[i]}/>
          <text x={p.x(v)+(i ? 12 : 0)} y={p.y(0)+20} fontSize={13} textAnchor="middle" stroke="none" fill={colors[i]}>{minus(v)}</text>
        </g>;
      })}
      <circle cx={p.x(x)} cy={p.y(2)} r={5} fill="var(--text)"/>
    </svg>
    <p className="legend-row">{[a,b].map((n,i)=><span key={i} style={{color:colors[i]}}>{i?'원점':'−4'}에서 {n}°</span>)}</p>
    <Slider label="실수부 σ" min={-4} max={0} step={0.5} value={x} onChange={setX} format={minus}/>
    <p className="fig-note">각의 합은 {a+b}°다. {x===-2 ? `이 점에서 K는 ${Math.round(gain)}이다.` : '양의 이득으로는 이 점을 지날 수 없다.'}</p>
  </div>}</FigFrame>;
}
