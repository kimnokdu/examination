import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { minus } from '../../../visuals/common/geom';
import { FigFrame } from '../../FigFrame';
import { reference } from './charge.math';

/** 전압과 전류 중 한 기준만 뒤집으면 흡수 전력 식에도 음수가 붙는다. */
export default function Polarity() {
  const [v, setV] = useState(false);
  const [i, setI] = useState(false);
  const r = reference(v,i);
  return <FigFrame title="같은 저항에 붙인 네 가지 기준">{() => <>
    <svg className="viz-svg" viewBox="0 0 360 176" role="img" aria-label="a에서 b로 흐르는 실제 전류와 선택한 기준">
      <g textAnchor="middle" fontSize="15" fill="var(--text)">
        <text x="180" y="21">실제 전류 2 A →</text>
        <text x="180" y="54" fill="var(--flow)">기준 {i ? '←' : '→'}　{minus(String(r.i))} A</text>
        <path d="M42 94 H135 M225 94 H318" stroke="var(--muted)" strokeWidth="2" />
        <rect x="135" y="81" width="90" height="26" fill="none" stroke="var(--ph-a)" strokeWidth="3" />
        <text x="180" y="99" fill="var(--ph-a)">3 Ω</text>
        {[42,318].map((x,k) => <g key={x}>
          <circle cx={x} cy="94" r="4" />
          <text x={x} y="75">{k ? 'b' : 'a'}</text>
          <text x={x} y="122">{k ? '0 V' : '6 V'}</text>
          <text x={k ? 247 : 113} y="82" fill={Boolean(k) === v ? 'var(--pole-n)' : 'var(--pole-s)'}>{Boolean(k) === v ? '+' : '−'}</text>
        </g>)}
        <text x="180" y="135">기준 전압 {minus(String(r.v))} V</text>
        <text x="180" y="163">흡수 전력 = {r.passive ? '' : '−'}VI = {r.power} W</text>
      </g>
    </svg>
    <div className="fig-body">
      <Seg label="전압 기준" options={[{value:false,label:'a가 +'}, {value:true,label:'b가 +'}]} value={v} onChange={setV} />
      <Seg label="전류 기준" options={[{value:false,label:'a에서 b'}, {value:true,label:'b에서 a'}]} value={i} onChange={setI} />
      <p className="fig-note">화살표는 방향만 나타낸다. 기준 화살표가 {r.passive ? '+' : '−'} 쪽으로 들어간다.</p>
    </div>
  </>}</FigFrame>;
}
