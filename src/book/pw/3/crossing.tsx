import { useMemo,useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { reach,type Mode } from './coupling.math';
const scene=()=>import('./crossing.scene');

/** 높이 차 때문에 옆으로 붙여도 거리가 다 줄지 않고, 통신선은 땅과 큰 고리를, 두 가닥끼리 좁은 고리를 만든다. */
export default function Crossing(){
  const [gap,set]=useState(7);
  const [mode,pick]=useState<Mode>('span');
  const params=useMemo(()=>({gap,mode}),[gap,mode]);
  const [near,next]=reach(gap);
  return <FigFrame title="송전선 옆을 나란히 가는 통신선">{big=><>
    <Stage scene={scene} params={params} big={big} label="땅 위 문형 지지물에 매단 세 상의 전선과 그 옆 낮은 전주에 걸린 통신선 두 가닥"/>
    <div className="fig-body">
      <Seg label="볼 것" value={mode} onChange={pick} options={[{label:'높이와 거리',value:'span'},{label:'땅과의 고리',value:'loop'}]}/>
      <Slider label="수평 간격 (m)" min={5} max={10} step={1} value={gap} onChange={set}/>
      <p className="fig-note">{mode==='span'
        ?`c상에서 통신선 1까지 ${near.toFixed(1)} m, 통신선 2까지 ${next.toFixed(1)} m다.`
        :'선 아래로 선 면이 땅까지의 고리, 누운 좁은 면이 두 가닥의 고리다. 실제 귀로는 땅속 깊이 퍼진다.'} 수평 간격은 b상과 통신선 1 사이이고, 높이와 간격은 가정한 값이다.</p>
    </div>
  </>}</FigFrame>;
}
