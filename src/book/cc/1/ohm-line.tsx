import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { ohmic } from './dc.math';

const s = makeScale({x0:42,x1:330,y0:32,y1:208},[-8,8],[-4,4]);

/** 전압을 가로축에 놓으면 저항이 클수록 직선이 눕는다. */
export default function OhmLine() {
  const [r,setR] = useState(4);
  const [v,setV] = useState(6);
  const {i,g} = ohmic(r,v);
  return <FigFrame title="전압과 전류를 짝지은 직선">{() => <>
    <svg className="viz-svg" viewBox="0 0 360 248" role="img" aria-label="원점을 지나는 전압 전류 직선과 현재 값">
      <Axes s={s} xTicks={[-8,-4,0,4,8]} yTicks={[-4,-2,0,2,4]} xLabel="V [V]" yLabel="I [A]" />
      <path d={s.path(x=>ohmic(r,x).i)} fill="none" stroke="var(--ph-a)" strokeWidth="3" />
      <path d={`M${s.x(v)} ${s.y(-4)} V${s.y(i)} H${s.x(-8)}`} stroke="var(--flow)" strokeDasharray="4 4" fill="none" />
      <circle cx={s.x(v)} cy={s.y(i)} r="5" fill="var(--flow)" />
    </svg>
    <div className="fig-body">
      <Seg label="저항" options={[2,4,8].map(value=>({value,label:value+' Ω'}))} value={r} onChange={setR} />
      <Slider label="전압" min={-8} max={8} step={1} value={v} onChange={setV} format={x=>minus(String(x))+' V'} />
      <p className="fig-note">점의 전류는 {minus(String(i))} A다. 직선의 기울기는 {g} S다.</p>
    </div>
  </>}</FigFrame>;
}
