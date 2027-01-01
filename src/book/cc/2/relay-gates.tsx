import { useState } from 'react';

import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { gates } from './relay.math';

/** 왼쪽 A와 B 뒤의 숫자가 입력이고 오른쪽 숫자가 출력이다. 끝에 작은 원을 붙이면 출력이 뒤집힌다. NOT은 A만 받는다. */
export default function RelayGates() {

  const [a,setA] = useState(1);
  const [b,setB] = useState(0);
  return <FigFrame title="같은 입력을 받은 일곱 게이트" >
    {() => <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 275" role="img" aria-label="같은 입력을 받은 일곱 게이트" fontSize={14} fill="var(--text)">
        {gates(a,b).map(([name,out],i)=>{
          const x=46+180*(i%2), y=26+68*Math.floor(i/2);
          const inv=i%2===1||i===6;
          const or=i>=2&&i<6;
          const shape=i===6?'M0 -20 L53 0 L0 20 Z':or?'M0 -20 Q38 -20 53 0 Q38 20 0 20 Q14 0 0 -20 Z':'M0 -20 H33 A20 20 0 0 1 33 20 H0 Z';
          return <g key={name}>
            {(i===6?[a]:[a,b]).map((v,j)=>{
              const h=y+(i===6?0:j?10:-10);
              const color=j?'var(--accent)':'var(--ph-a)';
              return <g key={j}>
                <text x={x-41} y={h+5} fill={color}>{j?'B':'A'}{v}</text>
                <path d={`M${x-19} ${h} H${x+(or?5:0)}`} stroke={color} strokeWidth={2}/>
              </g>;
            })}
            <g transform={`translate(${x} ${y}) rotate(0)`} fill="none" stroke="var(--text)" strokeWidth={1.8}>
              <path d={shape}/>
              {i>=4&&i<6&&<path d="M-6 -20 Q8 0 -6 20"/>}
              {inv&&<circle cx={57} cy={0} r={4}/>}
              <path d={inv?'M61 0 H77':'M53 0 H77'}/>
            </g>
            <text x={x+84} y={y+5} fill={out?'var(--ok)':'var(--muted)'}>{out}</text>
            <text x={x+24} y={y+39} textAnchor="middle">{name}</text>
          </g>;
        })}
      </svg>

      <Slider label="입력 A" min={0} max={1} step={1} value={a} onChange={setA}/>
      <Slider label="입력 B" min={0} max={1} step={1} value={b} onChange={setB}/>
      <p className="fig-note">왼쪽 A와 B 뒤의 숫자가 입력이고 오른쪽 숫자가 출력이다. 끝에 작은 원을 붙이면 출력이 뒤집힌다. NOT은 A만 받는다.</p>
    </div>}
  </FigFrame>;
}
