import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { WaveParams } from './plane-wave.scene';

const scene = () => import('./plane-wave.scene');
const SIDE: View = { az: 28, el: 22, dist: 11.9, target: [0, -0.8, 0] };
const FACE: View = { az: 52, el: 20, dist: 11.9, target: [0, -0.8, 0] };
const STEPS: { title: string; text: string; p: WaveParams; view: View }[] = [
  { title: '함께 커지고 함께 0이 된다', view: SIDE, p: { show: 'line', dir: 1 }, text: '한 축 위의 여러 점에서 E와 H를 그렸다. 둘은 서로 직각이고, 같은 자리에서 **같은 때에** 가장 크고 같은 때에 0이다.' },
  { title: '한 면에서는 모두 같다', view: FACE, p: { show: 'planes', dir: 1 }, text: '나아가는 쪽에 수직인 면을 세 장 세웠다. 한 면 위에서는 어느 점에서나 E와 H가 **똑같다**. 그래서 평면파라고 한다.' },
  { title: '거꾸로 나아가면', view: SIDE, p: { show: 'line', dir: -1 }, text: '−x 쪽으로 나아가는 파다. E가 +y 쪽인 자리에서 H는 **−z 쪽**이다. +x 쪽으로 갈 때는 +z 쪽이었다. E에서 H로 오른손을 감으면 엄지가 다시 나아가는 쪽이다.' },
];

/** E, H, 나아가는 쪽은 서로 직각이고, E와 H는 같은 위상으로 변하며 E×H가 늘 나아가는 쪽이다 */
export default function PlaneWaveFigure() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(5, host);
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="나아가는 E와 H" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.84} label="서로 직각인 전계와 자계의 화살표가 같은 위상으로 변하며 옆으로 나아가는 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
            <Guide {...guide} />
            <Seg label="보는 것" options={[{ value: 'line', label: '한 축 위에서' }, { value: 'planes', label: '세 면에서' }] as const} value={p.show} onChange={(show) => change({ show })} />
            <Seg label="나아가는 쪽" options={[{ value: 1, label: '+x 쪽으로' }, { value: -1, label: '−x 쪽으로' }] as const} value={p.dir} onChange={(dir) => change({ dir })} />
            <p className="legend-row"><span style={{ color: 'var(--ph-a)' }}>■ y 쪽: 전계 E</span> <span style={{ color: 'var(--ph-b)' }}>■ z 쪽: 자계 H</span> <span style={{ color: 'var(--ph-c)' }}>■ 축 끝의 화살표: 나아가는 쪽</span></p>
            <p className="fig-note">E와 H는 단위가 다르므로 저마다 가장 클 때를 같은 길이로 그렸다. 아래의 작은 축이 x, y, z의 방향이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
