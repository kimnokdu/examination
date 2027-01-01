import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';

const scene = () => import('./suspension.scene');
/** 위는 철탑 쪽, 아래는 전선 쪽이다. 갓 사이의 연결 금구를 따라 돌려 보자. 보호 금구의 굵기와 간격은 설명을 위해 키웠다. */
export default function Structure() {
  const [mode, setMode] = useState(0);
  const p = useMemo(() => ({ mode }), [mode]);
  return (
    <FigFrame title="현수애자 세 장과 보호 금구">
      {(big) => (
        <>
          <Stage
            scene={scene}
            params={p}
            big={big}
            aspect={0.86}
            label="현수애자 세 장과 보호 금구"
          />
          <div className="fig-body">
            <Seg
              label="보기"
              options={['애자련', '소호각', '소호환'].map((label, value) => ({
                label,
                value,
              }))}
              value={mode}
              onChange={setMode}
            />
            <p className="fig-note">
              위는 철탑 쪽, 아래는 전선 쪽이다. 갓 사이의 연결 금구를 따라 돌려
              보자. 보호 금구의 굵기와 간격은 설명을 위해 키웠다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
