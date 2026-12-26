import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { SliceParams } from './slice-pair.scene';

const scene = () => import('./slice-pair.scene');
const VIEWS = { main: { az: 38, el: 20, dist: 15 }, side: { az: 74, el: 14, dist: 15 }, end: { az: 0, el: 0, dist: 15 } } as const;
const STEPS: { title: string; text: string; p: SliceParams; view: { az: number; el: number; dist: number } }[] = [
  { title: '긴 두 도선', text: '+λ와 −λ를 띤 긴 도선 둘이다. 옅은 원통은 전위가 같은 면이다. 도선을 따라가면 어디서나 모양이 똑같다.', p: { shells: true }, view: VIEWS.main },
  { title: '잘라 가며 보기', text: '자른 면이 오가도 그 위의 무늬는 조금도 바뀌지 않는다. 전계에는 도선 방향의 성분이 없다.', p: { shells: false }, view: VIEWS.side },
  { title: '끝에서 보기', text: '도선의 끝에서 바라보면 어느 자리의 단면이든 같은 무늬다. 가까이 온 면이 커 보이는 것은 원근 때문이다. 그래서 평면 그림 한 장이면 된다.', p: { shells: false }, view: VIEWS.end },
];
const SHELLS = [{ value: true, label: '등전위 원통 보기' }, { value: false, label: '감추기' }] as const;

/** 긴 도체의 전계는 어느 자리에서 잘라도 같은 평면 무늬다 */
export default function SlicePair() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="어느 단면이나 같다" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.78} label="긴 두 선전하를 따라 단면이 움직이며 같은 전기력선과 등전위선을 보이는 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * 8).toFixed(1)}초`} />
            <Guide {...guide} />
            <Seg label="등전위 원통" options={SHELLS} value={p.shells} onChange={(shells) => change({ shells })} />
            <p className="legend-row"><span><i style={{ background: 'var(--accent)' }} />단면의 등전위선</span><span><i style={{ background: 'var(--text)' }} />전기력선</span></p>
            <p className="fig-note">도선은 끝없이 긴 것의 한 토막이다. 끝에서의 휘어짐은 그리지 않았다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
