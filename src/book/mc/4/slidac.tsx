import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { TURNS } from './special.math';

const scene = () => import('./slidac.scene');

/** 권선 하나에서 브러시가 닿은 자리까지의 권선수가 2차 전압을 정한다 */
export default function Slidac() {
  const [volt, setVolt] = useState(140);
  const p = useMemo(() => ({ v: volt / 200 }), [volt]);
  const n = Math.round(p.v * TURNS);
  return (
    <FigFrame title="권선이 하나인 변압기">
      {(big) => (
        <>
          <Stage scene={scene} params={p} big={big} aspect={0.78} label="고리 철심에 감은 권선 하나와 그 위를 도는 브러시가 있는 단권변압기의 3D 그림" />
          <div className="fig-body">
            <Slider label="2차 전압" min={20} max={200} step={10} value={volt} onChange={setVolt} format={(v) => `${v} V`} />
            <p className="fig-note">권선 전체 {TURNS}회에 1차 200 V를 걸었다. 공통 단자에서 브러시까지 <strong>{n}회</strong>이므로 2차는 200 × {n}/{TURNS} = <strong>{volt} V</strong>다.</p>
            <p className="fig-note">{n === TURNS ? '브러시가 끝에 닿아 권선 전체가 공통 권선이다. 전압은 바뀌지 않는다.' : '공통 권선은 1차와 2차가 함께 쓰고, 직렬 권선은 1차만 쓴다.'} 권선수는 줄여 그렸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
