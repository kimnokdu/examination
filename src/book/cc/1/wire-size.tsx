import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { conductor } from './dc.math';

/** 같은 도체를 늘이거나 굵게 할 때와 온도만 올릴 때의 저항을 견준다. */
export default function WireSize() {
  const [l,setL] = useState(100);
  const [a,setA] = useState(2);
  const [t,setT] = useState(45);
  const {width,radius,r,base} = conductor(l,a,t);
  return <FigFrame title="도선의 치수와 온도에 따른 저항">{() => <>
    <svg className="viz-svg" viewBox="0 0 360 200" role="img" aria-label="도선의 옆면과 단면, 기준 온도와 선택한 온도의 저항">
      <g textAnchor="middle" fontSize="14" fill="var(--text)">
        <rect x="16" y={48-radius} width={width} height={2*radius} fill="var(--m-copper)" />
        <circle cx="306" cy="48" r={radius} fill="var(--m-copper)" />
        <text x={16+width/2} y="95" fill="var(--m-copper)">{l} m</text>
        <text x="306" y="95" fill="var(--m-copper)">{a} mm²</text>
      </g>
      {[base,r].map((value,k) => <g key={k} fontSize="14" fill={k ? 'var(--ph-a)' : 'var(--ph-c)'}>
        <text x="12" y={135+40*k}>{k ? t : 20} °C</text>
        <rect x="65" y={121+40*k} width={44*value} height="16" />
        <text x={74+44*value} y={135+40*k}>{Number(value.toFixed(3))} Ω</text>
      </g>)}
    </svg>
    <div className="fig-body">
      <Seg label="단면적" options={[1,2,4].map(value => ({value,label:value+' mm²'}))} value={a} onChange={setA} />
      <Slider label="길이" min={50} max={200} step={50} value={l} onChange={setL} format={x=>x+' m'} />
      <Slider label="온도" min={20} max={70} step={5} value={t} onChange={setT} format={x=>x+' °C'} />
      <p className="fig-note">왼쪽은 옆면, 오른쪽은 단면이다. 길이에 비해 굵기를 크게 그렸다. 위 막대는 20 °C에서의 저항이다.</p>
    </div>
  </>}</FigFrame>;
}
