import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Nodes, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { divider } from './regulator.math';

const on = 'var(--flow)', off = 'var(--muted)', plain = 'var(--text)';

/** 콘덴서가 끊기거나 이어지면 분압비가 바뀐다. 진상 회로는 빠른 신호를, 지상 회로는 느린 신호를 온전히 보낸다. */
export default function RcPair() {
  const [lead,setLead] = useState(true);
  const [high,setHigh] = useState(false);
  const ratio = divider(lead,high);
  const r1 = lead ? (high ? off : on) : (high ? on : plain);
  const r2 = lead || high ? on : plain;
  const cap = high ? on : off;
  return <FigFrame title="콘덴서의 자리가 가르는 두 회로">{()=> <div className="fig-body">
    <svg className="viz-svg" viewBox="0 0 360 226" role="img" aria-label={lead?'저항 R1과 콘덴서가 나란히 앞에 놓이고 R2에서 출력을 얻는 회로':'저항 R1이 앞에 놓이고 직렬로 이은 R2와 콘덴서에서 출력을 얻는 회로'}>
      <g color="var(--text)">
        <Wire pts={[[40,62],[90,62]]}/><Wire pts={[[200,62],[310,62]]}/><Wire pts={[[40,162],[310,162]]}/>
        {lead ? <>
          <Wire pts={[[90,62],[90,82],[110,82]]} color={r1}/><Wire pts={[[180,82],[200,82],[200,62]]} color={r1}/>
          <Sym kind="R" x={110} y={82} len={70} color={r1} label="R_1" ly={106}/>
          <Wire pts={[[90,62],[90,40],[110,40]]} color={cap}/><Wire pts={[[180,40],[200,40],[200,62]]} color={cap}/>
          {high ? <Wire pts={[[110,40],[180,40]]} color={on} width={3}/> : <Sym kind="C" x={110} y={40} len={70} color={cap}/>}
          <Txt x={145} y={20} color={cap}>{'C_1 '+(high?'이어짐':'끊김')}</Txt>
          <Sym kind="R" x={240} y={62} rot={90} len={100} color={r2} label="R_2"/>
          <Nodes at={[[90,62],[200,62]]}/>
        </> : <>
          <Sym kind="R" x={90} y={62} len={110} color={r1} label="R_1" ly={42}/>
          <Sym kind="R" x={240} y={62} rot={90} len={55} color={r2} label="R_2" lx={228} ly={94} anchor="end"/>
          {high ? <Wire pts={[[240,117],[240,162]]} color={on} width={3}/> : <Sym kind="C" x={240} y={117} rot={90} len={45} color={cap}/>}
          <Txt x={222} y={144} anchor="end" color={cap}>{'C_1 '+(high?'이어짐':'끊김')}</Txt>
        </>}
        <Nodes at={[[240,62],[240,162],[40,62],[40,162],[310,62],[310,162]]}/>
        <Txt x={30} y={116}>입력</Txt><Txt x={322} y={116}>출력</Txt>
        <Txt x={50} y={195} anchor="end">입력</Txt><Txt x={50} y={217} anchor="end">출력</Txt>
        <rect x={60} y={185} width={240} height={12} fill="var(--muted)"/>
        <rect x={60} y={207} width={240*ratio} height={12} fill="var(--accent)"/>
      </g>
    </svg>
    <Seg label="회로" options={[{value:true,label:'진상 회로'},{value:false,label:'지상 회로'}]} value={lead} onChange={setLead}/>
    <Seg label="주파수" options={[{value:false,label:'아주 낮다'},{value:true,label:'아주 높다'}]} value={high} onChange={setHigh}/>
    <p className="fig-note">{ratio===1 ? (lead ? 'C₁이 R₁을 건너뛰게 해 입력이 그대로 나온다.' : '전류가 흐르지 않아 R₁에서 전압이 떨어지지 않는다.') : 'R₁과 R₂가 입력을 나누어 출력은 4분의 1이다.'} R₁은 R₂의 세 배로 두었다.</p>
  </div>}</FigFrame>;
}
