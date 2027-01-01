import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Nodes, Round, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { output, rn, voc, isc } from './resistive.math';

/** 부하를 떼거나 다시 달아도 두 등가 회로의 단자 전압과 전류가 같다. */
export default function TerminalPair(){
  const [norton,setNorton]=useState(false);
  const [r,setR]=useState(2);
  const s=output(Math.max(0,r));
  return <FigFrame title="같은 두 단자를 전압원과 전류원으로 보기">
    {()=><>
      <svg className="viz-svg" viewBox="0 0 360 206" role="img" aria-label="테브난 직렬 회로와 노턴 병렬 회로의 A B 단자">
        <Wire pts={[[40,65],[40,35]]}/>
        <Wire pts={[[40,119],[40,156],[287,156]]}/>
        {norton?<>
          <Wire pts={[[40,35],[287,35]]}/>
          <Wire pts={[[40,65],[40,78]]}/>
          <Round x={40} y={92} mark="↑" label={isc+' A'} color="var(--flow)"/>
          <Wire pts={[[40,106],[40,119]]}/>
          <Sym kind="R" x={146} y={35} rot={90} len={121} label={rn+' Ω'} color="var(--ph-a)"/>
          <Nodes at={[[146,35],[146,156]]}/>
        </>:<>
          <Sym kind="E" x={40} y={65} len={54} rot={90} label={voc+' V'}/>
          <Sym kind="R" x={40} y={35} len={140} label={rn+' Ω'} color="var(--ph-a)"/>
          <Wire pts={[[180,35],[287,35]]}/>
        </>}
        <Nodes at={[[287,35],[287,156]]}/>
        <Txt x={287} y={22}>A</Txt>
        <Txt x={305} y={161}>B</Txt>
        {r<0?<Txt x={287} y={100}>개방</Txt>:r===0?
          <><Wire pts={[[287,35],[287,156]]}/><Txt x={315} y={100}>단락</Txt></>:
          <Sym kind="R" x={287} y={35} rot={90} len={121} color="var(--ph-b)" label={r+' Ω'}/>}
        <Txt x={180} y={191}>{'B에서 본 A 전압 '+(r<0?voc:s.v)+' V · A → B '+(r<0?0:s.i)+' A'}</Txt>
      </svg>
      <div className="fig-body">
        <Seg label="등가 회로" value={norton} onChange={setNorton} options={[{value:false,label:'테브난'},{value:true,label:'노턴'}]}/>
        <Seg label="단자 사이" value={r} onChange={setR} options={[-1,0,2,4].map(value=>({value,label:value<0?'개방':value===0?'단락':value+' Ω'}))}/>
        <p className="fig-note">왼쪽은 등가 전원과 내부 저항, 오른쪽은 부하다. 원 안의 화살표는 전류원의 방향이다. 단락은 계산에서 두 점을 잇는 조건이다.</p>
      </div>
    </>}
  </FigFrame>;
}
