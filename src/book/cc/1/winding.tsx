import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
const scene = () => import('./winding.scene');
/** 감는 방향이 뒤집히면 같은 극성의 단자가 반대 끝으로 간다. */
export default function Winding() {
  const [mode, set] = useState('같게');
  const params = useMemo(() => ({ reverse: mode === '반대로' }), [mode]);
  return (
    <FigFrame title="두 코일의 감는 방향">
      {(big) => (
        <>
          <Stage
            scene={scene}
            params={params}
            big={big}
            aspect={0.68}
            label="왼쪽과 오른쪽 코일의 동극성 단자를 구로 표시한 모형"
          />
          <div className="fig-body">
            <Seg
              label="오른쪽 감기"
              options={['같게', '반대로'].map((value) => ({ value, label: value }))}
              value={mode}
              onChange={set}
            />
            <p className="legend-row">
              <span>
                <i style={{ background: 'var(--ph-a)' }} />
                왼쪽 코일
              </span>
              <span>
                <i style={{ background: 'var(--ph-c)' }} />
                오른쪽 코일
              </span>
            </p>
            <p className="fig-note">
              구가 점 단자다. 감은 길을 보이려고 틈을 벌렸다. 오른쪽 코일의 점은 처음 시점에서{' '}
              {params.reverse ? '오른쪽' : '왼쪽'} 끝에 있다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
