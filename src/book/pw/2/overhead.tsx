import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';

const scene = () => import('./overhead.scene');
/** 탑 꼭대기의 가공지선 아래로 세 상이 지난다. 왼쪽 두 높이와 오른쪽 한 높이에 애자를 달았다. 경간을 줄이고 굵기를 키웠다. */
export default function Structure() {
  const [mode, setMode] = useState(0);
  const p = useMemo(() => ({ mode }), [mode]);
  return (
    <FigFrame title="철탑에서 전선까지">
      {(big) => (
        <>
          <Stage
            scene={scene}
            params={p}
            big={big}
            aspect={0.86}
            label="철탑에서 전선까지"
          />
          <div className="fig-body">
            <Seg
              label="보기"
              options={['전체', '가공지선 제외'].map((label, value) => ({
                label,
                value,
              }))}
              value={mode}
              onChange={setMode}
            />
            <p className="fig-note">
              탑 꼭대기의 가공지선 아래로 세 상이 지난다. 왼쪽 두 높이와 오른쪽
              한 높이에 애자를 달았다. 경간을 줄이고 굵기를 키웠다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
