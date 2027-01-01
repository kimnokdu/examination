import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Nodes, Round, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { balance } from './measure.math';

const a = 'var(--ph-a)';
const b = 'var(--ph-b)';
const c = 'var(--ph-c)';

/** 오른쪽 아래 저항을 키우면 B의 전위가 올라가 검류계 전류가 뒤집힌다. */
export default function NullBridge() {

  const [x,setX] = useState(10);
  const s = balance(x);
  return (
    <FigFrame title="두 중점의 전위와 검류계 G">
      {() => (<>
        <svg className="viz-svg" viewBox="0 0 360 252" role="img" aria-label="두 중점의 전위와 검류계 G">
          <Wire pts={[[27,72],[27,26],[270,26]]}/>
          <Sym kind="E" x={27} y={72} rot={90} len={70} label="12 V"/>
          <Wire pts={[[27,142],[27,188],[270,188]]}/>
          {[100,270].map((u,j)=><g key={j}>
            <Sym kind="R" x={u} y={26} rot={90} len={81} color={j?b:a} label={j?'R_3  8 Ω':'R_1  4 Ω'}/>
            <Sym kind="R" x={u} y={107} rot={90} len={81} color={j?b:a} label={j?'X  '+x+' Ω':'R_2  6 Ω'}/>
            <Txt x={u-20} y={94} color={j?b:a}>{j?'B':'A'}</Txt>
            <Nodes at={[[u,107]]}/>
          </g>)}
          <Wire pts={[[100,107],[171,107]]}/>
          <Round x={185} y={107} mark="G" color={c}/>
          <Wire pts={[[199,107],[270,107]]}/>
          <Txt x={99} y={214} color={a}>{'개방 A '+s.left.toFixed(2)+' V'}</Txt>
          <Txt x={267} y={214} color={b}>{'개방 B '+s.right.toFixed(2)+' V'}</Txt>
          <Txt x={180} y={242} color={c}>{s.delta===0?'평형 · 0 A':s.delta>0?'G 전류  A → B':'G 전류  B → A'}</Txt>
        </svg>
        <div className="fig-body">

          <Slider label="저항 X (Ω)" min={4} max={20} step={1} value={x} onChange={setX}/>
          <p className="fig-note">왼쪽과 오른쪽의 전위는 G를 떼고 아래 도선을 기준으로 잰 값이다. 전류 방향은 G를 연결했을 때다.</p>
        </div>
      </>)}
    </FigFrame>
  );
}
