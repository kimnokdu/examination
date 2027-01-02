import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { htmlSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { dotEnd, fluxes, type End } from './wind.math';

const scene = () => import('./winding.scene');

/** 두 전류가 모두 점으로 들어가면 자속이 같은 쪽이고, 감은 방향이나 전류 하나만 뒤집으면 반대쪽이다. */
export default function Winding() {
  const [reverse, wind] = useState(false);
  const [enter, feed] = useState<End>('C');
  const params = useMemo(() => ({ reverse, enter }), [reverse, enter]);
  const f = fluxes(reverse, enter);
  const atDot = enter === dotEnd(reverse);
  return (
    <FigFrame title="두 코일의 전류와 자속">
      {(big) => (
        <>
          <Stage scene={scene} params={params} big={big} aspect={0.68} label="같은 축에 놓은 두 코일. 전류가 도는 방향과 축을 지나는 자속의 방향" />
          <div className="fig-body">
            <Seg
              label="오른쪽 코일의 감기"
              options={[{ value: false, label: '같게 감기' }, { value: true, label: '반대로 감기' }]}
              value={reverse}
              onChange={wind}
            />
            <Seg
              label="오른쪽 전류가 들어가는 끝"
              options={[{ value: 'C', label: 'i_2를 C로' }, { value: 'D', label: 'i_2를 D로' }]}
              value={enter}
              onChange={feed}
            />
            <p className="legend-row">
              <span><i style={{ background: 'var(--flow)' }} />전류</span>
              <span><i style={{ background: 'var(--ph-b)' }} />자속</span>
              <span><i style={{ background: 'var(--text)' }} />극성점</span>
            </p>
            <p className="fig-note">
              {htmlSub(`i_1은 점이 있는 A로, i_2는 점이 ${atDot ? '있는' : '없는'} ${enter}로 들어간다.`)}{' '}
              <strong>두 자속이 {f.left === f.right ? '같은 쪽' : '서로 반대쪽'}이다.</strong> 화살표는 방향만 나타낸다. 감은 길이 보이게 틈을 벌렸다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
