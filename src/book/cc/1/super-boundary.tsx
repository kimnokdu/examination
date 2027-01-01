import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Nodes, Round, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { boundary } from './resistive.math';

/** 미지 전류를 포함한 두 마디를 묶거나 미지 전압이 있는 공통 가지를 건너뛴다. */
export default function SuperBoundary() {
  const [mesh, setMesh] = useState(false);
  const s = boundary();
  const edge = 'var(--accent)';
  return (
    <FigFrame title="두 마디를 묶는 선과 두 망을 도는 선">
      {() => <>
        <svg className="viz-svg" viewBox="0 0 360 231" role="img" aria-label="슈퍼 마디와 슈퍼 망의 점선 경계">
          <rect x={29} y={16} width={302} height={mesh ? 178 : 60} rx={16}
            stroke={edge} strokeWidth={2} strokeDasharray="6 4" fill="none"/>
          {[60,300].map((x,j) => <g key={x}>
            <Wire pts={[[x,46],[x,85]]}/>
            <Sym kind="R" x={x} y={85} rot={90} len={85} label={j?'4 Ω':'2 Ω'}
              color={j?'var(--ph-b)':'var(--ph-a)'} lx={j?280:80} anchor={j?'end':'start'}/>
          </g>)}
          <Wire pts={[[60,170],[300,170]]}/>
          {mesh ? <>
            <Wire pts={[[60,46],[300,46]]}/>
            <Wire pts={[[180,46],[180,94]]}/>
            <Round x={180} y={108} mark="↓" label="3 A" color="var(--flow)"/>
            <Wire pts={[[180,122],[180,170]]}/>
            <Nodes at={[[180,46],[180,170]]}/>
            <Txt x={116} y={83}>망 1 ↻</Txt>
            <Txt x={244} y={83}>망 2 ↻</Txt>
          </> : <>
            <Sym kind="E" x={60} y={46} len={240} label="6 V"/>
            <Nodes at={[[60,46],[300,46]]}/>
            <Txt x={60} y={36}>C</Txt>
            <Txt x={300} y={36}>D</Txt>
          </>}
          <Txt x={180} y={186}>0 V</Txt>
          <Txt x={180} y={218} color={edge}>{mesh ?
            '슈퍼 망   I_1 = '+s.first+' A,  I_2 = −'+(-s.second)+' A' :
            '슈퍼 마디   C = '+s.c+' V,  D = −'+(-s.d)+' V'}</Txt>
        </svg>
        <div className="fig-body">
          <Seg label="묶는 대상" value={mesh} onChange={setMesh} options={[
            {value:false,label:'슈퍼 마디'}, {value:true,label:'슈퍼 망'}
          ]}/>
          <p className="fig-note">{mesh ?
            '점선을 따라 바깥 두 저항만 지난다. 가운데 전류원이 두 망 전류의 차를 정한다.' :
            '점선을 넘는 두 전류의 합이 0이다. 긴 판 쪽 C가 D보다 6 V 높다.'}</p>
        </div>
      </>}
    </FigFrame>
  );
}
