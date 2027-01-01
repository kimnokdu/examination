import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';

const scene = () => import('./cable-core.scene');
/** 위에서 내려다보면 도체를 감싼 순서를 알 수 있다. 얇은 층을 두껍게 그렸다. 안에서부터 구리색 도체, 푸른색 내부 반도전층, 녹색 절연체, 분홍색 외부 반도전층, 은색 금속 차폐층, 붉은 방식층이다. */
export default function Structure() {
  const [mode, setMode] = useState(0);
  const p = useMemo(() => ({ mode }), [mode]);
  return (
    <FigFrame title="단심 케이블을 한 겹씩 벗기면">
      {(big) => (
        <>
          <Stage
            scene={scene}
            params={p}
            big={big}
            aspect={0.86}
            label="단심 케이블을 한 겹씩 벗기면"
          />
          <div className="fig-body">
            <Seg
              label="보기"
              options={['벗긴 모습', '단면'].map((label, value) => ({
                label,
                value,
              }))}
              value={mode}
              onChange={setMode}
            />
            <p className="fig-note">
              위에서 내려다보면 도체를 감싼 순서를 알 수 있다. 얇은 층을 두껍게
              그렸다. 안에서부터 구리색 도체, 푸른색 내부 반도전층, 녹색 절연체,
              분홍색 외부 반도전층, 은색 금속 차폐층, 붉은 방식층이다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
