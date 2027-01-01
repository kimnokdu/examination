import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';

const scene = () => import('./buried.scene');
const PLACE = [{ value: 'heavy', label: '중량물 압력 우려' }, { value: 'light', label: '압력 우려 없음' }] as const;

/** 직접 매설식과 관로식은 중량물의 압력을 받는 곳에서 더 깊이 묻고, 암거식은 깊이 대신 튼튼한 구조를 요구한다 */
export default function Buried() {
  const [place, setPlace] = useState<'heavy' | 'light'>('heavy');
  const params = useMemo(() => ({ heavy: place === 'heavy' }), [place]);
  return (
    <FigFrame title="땅을 잘라 본 세 가지 방식">
      {(big) => (
        <>
          <Stage scene={scene} params={params} big={big} aspect={0.85} label="땅을 잘라 직접 매설식의 트로프, 관로식의 관로, 암거식의 통로와 케이블, 매설 깊이 치수를 보이는 3D 그림" />
          <div className="fig-body">
            <Seg label="장소" options={PLACE} value={place} onChange={setPlace} />
            <p className="fig-note">
              1.0 m와 0.6 m의 비율대로 그렸고, 깊이는 지표에서 보호물의 윗면까지로 잡았다(그림의 선택이다). 관로식은 깊이를 못 채우면 중량물에 견디는 것을 쓴다.
              암거는 깊이 값이 없고 위치는 그림의 선택이다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
