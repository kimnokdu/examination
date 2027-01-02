import {useRef} from 'react';
import {TimeBar} from '../../../motion/TimeBar';
import {useClock,useTime} from '../../../motion/useClock';
import {FigFrame} from '../../FigFrame';
import {carriers} from './renew.math';
/** 전자는 부하를, 수소 이온은 막을 거쳐 산소극에 닿는다. */
export default function CellPath(){
 const host=useRef<HTMLElement>(null),clock=useClock(6,host);
 const {x,y,ion}=carriers(useTime(clock));
 return <FigFrame title="고분자 전해질형의 두 길" host={host}>{()=> <div className="fig-body">
 <svg className="viz-svg" viewBox="0 0 360 255" role="img" aria-label="왼쪽 수소극에서 오른쪽 산소극으로 이동하는 전자와 수소 이온">
 <g fontSize={14} textAnchor="middle" fill="var(--text)">
 <path d="M90 166 V36 H270 V166" fill="none" stroke="var(--m-copper)" strokeWidth={4}/>
 <rect x={146} y={25} width={68} height={22} fill="var(--surface)" stroke="var(--text)" strokeWidth={2}/>
 <text x={180} y={18}>부하</text>
 <text x={180} y={73} fill="var(--flow)">전자</text>
 <rect x={76} y={102} width={28} height={124} fill="var(--pole-s)"/>
 <rect x={104} y={102} width={152} height={124} fill="var(--ph-b)" opacity={.18}/>
 <rect x={256} y={102} width={28} height={124} fill="var(--pole-n)"/>
 <text x={180} y={128} fill="var(--ph-b)">전해질 막</text>
 <text x={180} y={203} fill="var(--ph-c)">수소 이온</text>
 <text x={39} y={167}>수소</text><text x={322} y={145}>산소</text><text x={322} y={199}>물</text>
 <text x={90} y={247} fill="var(--pole-s)">− 수소극</text><text x={270} y={247} fill="var(--pole-n)">+ 산소극</text>
 <circle cx={x} cy={y} r={7} fill="var(--flow)"/>
 <circle cx={ion} cy={166} r={8} fill="var(--ph-c)"/>
 </g></svg>
 <TimeBar clock={clock} format={q=>Math.round(q*100)+'%'}/>
 <p className="fig-note">점은 이동 방향만 보인다. 실제 속도와 입자 수는 나타내지 않았다. 막을 두껍게 그리고 집전판과 기체 통로는 생략했다.</p>
 </div>}</FigFrame>;
}
