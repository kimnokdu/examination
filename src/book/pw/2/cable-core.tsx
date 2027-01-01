import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { VIEWS } from './cable.math';

const scene = () => import('./cable-core.scene');
/** 도체를 감싼 층의 차례와, 두 반도전층이 절연체의 안팎 면에 붙어 있는 것을 안다 */
export default function CableCore() {
  const [mode, setMode] = useState(0);
  const p = useMemo(() => ({ mode }), [mode]);
  return (
    <FigFrame title="단심 케이블을 한 겹씩 벗기면">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={VIEWS[mode]} big={big} aspect={0.86} label="도체부터 방식층까지 여섯 층으로 된 단심 케이블" />
          <div className="fig-body">
            <Seg label="보기" options={['벗긴 모습', '단면'].map((label, value) => ({ label, value }))} value={mode} onChange={setMode} />
            <p className="fig-note">
              {mode ? '자른 면을 위에서 내려다본 모습이다. 두 반도전층이 절연체의 안쪽 면과 바깥쪽 면에 빈틈없이 붙어 있다.' : '가운데는 가는 소선을 꼬아 만든 도체다. 바깥 층일수록 더 많이 벗겼다.'}
              {' 얇은 층은 두껍게 그렸다.'}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
