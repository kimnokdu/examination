import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { controlled } from './charge.math';

/** 원과 마름모 안의 표시가 출력의 종류를 정하고 제어량은 마름모의 출력값을 바꾼다. */
export default function SourceTypes() {
  const [a,setA] = useState(false);
  const [b,setB] = useState(false);
  const [x,setX] = useState(2);
  const {gain,output} = controlled(a,b,x);
  const unit = b ? ' A' : ' V';
  return <FigFrame title="독립 전원과 종속 전원의 기호">{() => <>
    <svg className="viz-svg" viewBox="0 0 360 194" role="img" aria-label="같은 출력 종류의 독립 전원과 종속 전원">
      {[88,272].map((cx,k) => <g key={cx} textAnchor="middle" fontSize="15" fill={k ? 'var(--ph-b)' : 'var(--ph-a)'}>
        <text x={cx} y="21">{k ? '종속' : '독립'} {b ? '전류원' : '전압원'}</text>
        <g stroke={k ? 'var(--ph-b)' : 'var(--ph-a)'} fill="none" strokeWidth="2">
          <path d={`M${cx} 34 V55 M${cx} 123 V144`} />
          {k ? <path d="M272 55 L306 89 L272 123 L238 89 Z" /> : <circle cx={cx} cy="89" r="34" />}
        </g>
        {b ? <path d={`M${cx} 107 V71 M${cx-7} 80 L${cx} 71 L${cx+7} 80`} fill="none" stroke="var(--flow)" strokeWidth="3" /> :
          <><text x={cx} y="82" fill="var(--pole-n)">+</text><text x={cx} y="108" fill="var(--pole-s)">−</text></>}
        <text x={cx} y="164">{k ? output : 2}{unit}</text>
        <text x={cx} y="187">{k ? '계수 '+gain+(a === b ? '배' : a ? ' Ω' : ' S') : '고정값'}</text>
      </g>)}
    </svg>
    <div className="fig-body">
      <Seg label="출력" options={[{value:false,label:'전압원'},{value:true,label:'전류원'}]} value={b} onChange={setB} />
      <Seg label="제어" options={[{value:false,label:'전압 제어'},{value:true,label:'전류 제어'}]} value={a} onChange={setA} />
      <Slider label="제어량" min={0} max={4} step={1} value={x} onChange={setX} format={n => n+(a ? ' A' : ' V')} />
      <p className="fig-note">화살표는 양의 방향만 나타낸다. 단자에 부하를 연결한다고 보고 전원 기호만 그렸다.</p>
    </div>
  </>}</FigFrame>;
}
