import { useMemo,useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
const scene=()=>import('./crossing.scene');

/** 위에서 본 수평 이격과 끝에서 본 실제 거리는 다르다. */
export default function Crossing(){
  const [gap,set]=useState(4);
  const params=useMemo(()=>({gap}),[gap]);
  return <FigFrame title="평행 구간의 세 상과 통신선 한 쌍">{big=><>
    <Stage scene={scene} params={params} big={big} label="높은 세 상과 낮은 통신선 두 가닥"/>
    <div className="fig-body">
      <Slider label="b상과 통신선 1의 수평 간격 (상대값)" min={3} max={6} step={1} value={gap} onChange={set}/>
      <p className="fig-note">위에서 내려다본 뒤 선 끝에서 본다. 전선 굵기와 통신선 사이 틈을 키웠다.</p>
    </div>
  </>}</FigFrame>;
}
