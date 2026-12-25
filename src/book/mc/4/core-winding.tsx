import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { EndSlider } from '../../EndSlider';
import { FigFrame } from '../../FigFrame';
import type { CoreParams } from './core-winding.scene';

const scene = () => import('./core-winding.scene');
const TOGETHER: View = { az: 24, el: 17, dist: 11.5, target: [0, 0, 0] };
const APART: View = { az: 64, el: 17, dist: 15, target: [0, 0, 1.8] };

/** 내철형과 외철형: 철심과 권선이 어떻게 끼워져 있는가 */
export default function CoreWinding() {
  const [type, setType] = useState<CoreParams['type']>('core');
  const [apart, setApart] = useState(0);
  const [flux, setFlux] = useState(false);
  const p = useMemo<CoreParams>(() => ({ type, apart, flux }), [type, apart, flux]);
  return (
    <FigFrame title="변압기의 철심과 권선">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={apart > 0.5 && !flux ? APART : TOGETHER} big={big} aspect={0.82} label="내철형과 외철형 변압기의 철심과 권선을 분해해 보는 3D 그림" />
          <div className="fig-body">
            <p className="legend-row">
              <span><i style={{ background: 'var(--m-steel)' }} />철심</span>
              {flux ? <span><i style={{ background: 'var(--ph-b)' }} />자속의 길</span> : (
                <>
                  <span><i style={{ background: 'var(--accent)' }} />저압(안쪽, 굵은 선)</span>
                  <span><i style={{ background: 'var(--muted)' }} />절연통</span>
                  <span><i style={{ background: 'var(--m-copper)' }} />고압(바깥, 가는 선)</span>
                </>
              )}
            </p>
            <EndSlider label="분해한 정도" from="조립" to="분해" value={apart} onChange={setApart} />
            <Seg label="철심의 꼴" options={[{ value: 'core', label: '내철형' }, { value: 'shell', label: '외철형' }]} value={type} onChange={setType} />
            <Seg label="보는 것" options={[{ value: false, label: '권선 보기' }, { value: true, label: '자속의 길 보기' }]} value={flux} onChange={setFlux} />
            <p className="fig-note">{flux
              ? (type === 'core' ? '자속의 길이 고리 하나다. 화살촉은 어느 한 순간의 방향이다.' : '가운데 다리의 자속이 양쪽으로 반씩 갈라진다. 그래서 바깥 다리는 폭이 절반이면 된다.')
              : (type === 'core' ? '두 다리마다 저압과 고압을 겹쳐 감았다. 권선이 철심을 감싸 밖에서 보인다.' : '가운데 다리 하나에 감았다. 철심이 권선을 둘러싼다.')}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
