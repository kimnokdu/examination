import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { split } from './dc.math';

/** 저항의 합을 고정하면 직렬의 분압비와 병렬의 분류비가 반대로 바뀐다. */
export default function Divider() {
  const [p,setP] = useState(false);
  const [a,setA] = useState(4);
  const {b,total,first,second,common} = split(a,p);
  const unit = p ? ' A' : ' V';
  return <FigFrame title="두 저항이 나누어 갖는 몫">{() => <>
    <svg className="viz-svg" viewBox="0 0 360 258" role="img" aria-label="직렬과 병렬 회로에서 각 저항의 몫과 전체에 대한 비율">
      <g textAnchor="middle" fontSize="14" fill="var(--text)">
        <text x="180" y="21">{p ? '전체 전류' : '양단 전압'} 12{unit} · {p ? '공통 전압' : '공통 전류'} {common}{p ? ' V' : ' A'}</text>
        <path d={p ? 'M24 100 H65 V60 H295 V140 H65 V100 M295 100 H336' : 'M24 100 H336'} stroke="var(--muted)" fill="none" strokeWidth="2" />
        <circle cx="24" cy="100" r="4" /><circle cx="336" cy="100" r="4" />
        <text x="24" y="83" fill="var(--pole-n)">+</text><text x="336" y="83" fill="var(--pole-s)">−</text>
        {[first,second].map((v,k) => {
          const x = p ? 180 : 110+140*k;
          const y = p ? 60+80*k : 100;
          return <g key={k} fill={k ? 'var(--ph-c)' : 'var(--ph-a)'}>
            <rect x={x-29} y={y-8} width="58" height="16" />
            <text x={x} y={y-15}>{k ? '둘째' : '첫째'} {k ? b : a} Ω</text>
            <text x={x} y={y+29}>{v}{unit}</text>
            <rect x={30+25*(k ? first : 0)} y="191" width={25*v} height="18" />
          </g>;
        })}
        <text x="180" y="239">합성 저항 {Number(total.toFixed(3)) === total ? '' : '≈ '}{Number(total.toFixed(3))} Ω</text>
      </g>
    </svg>
    <div className="fig-body">
      <Seg label="접속" options={[{value:false,label:'직렬'},{value:true,label:'병렬'}]} value={p} onChange={setP} />
      <Slider label="첫째 저항" min={1} max={11} step={1} value={a} onChange={setA} format={x=>x+' Ω'} />
      <p className="fig-note">저항 두 값의 합은 12 Ω이다. 막대 왼쪽은 첫째, 오른쪽은 둘째의 {p ? '전류다' : '전압이다'}. 전원은 생략했다.</p>
    </div>
  </>}</FigFrame>;
}
