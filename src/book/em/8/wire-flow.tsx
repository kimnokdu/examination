import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { FlowParams } from './wire-flow.scene';

const scene = () => import('./wire-flow.scene');
const FRONT: View = { az: 50, el: 16, dist: 10.5 };
const SIDE: View = { az: 40, el: 20, dist: 10.5 };
const STEPS: { title: string; text: string; view: View; p: FlowParams }[] = [
  { title: '전계는 +선에서 −선으로', view: FRONT, p: { show: 'E', sign: 1, lossy: false }, text: '두 전선을 자른 **단면**에 전기력선을 그렸다. 위 전선이 +이므로 가운데 점의 E는 아래를 가리킨다.' },
  { title: '자계는 전선을 감는다', view: FRONT, p: { show: 'H', sign: 1, lossy: false }, text: '전류는 위 전선에서 부하로 가고 아래 전선으로 돌아온다. 사이에서는 두 자계가 같은 쪽이라 H가 **뒤를** 가리킨다.' },
  { title: 'E × H는 부하를 향한다', view: SIDE, p: { show: 'P', sign: 1, lossy: false }, text: 'E에서 H로 오른손을 감으면 엄지가 **부하 쪽**이다. 에너지는 전선 속이 아니라 전선 **사이와 둘레의 공간**으로 간다.' },
  { title: '저항이 있으면 전선으로 든다', view: SIDE, p: { show: 'P', sign: 1, lossy: true }, text: '전선을 따라가는 전계가 조금 생겨 P가 **전선 쪽으로 기운다**. 전선에 닿은 에너지가 그 전선의 줄열 I²R이다.' },
  { title: '전원을 뒤집어도 그대로', view: SIDE, p: { show: 'P', sign: -1, lossy: false }, text: 'E와 H가 **둘 다** 뒤집힌다. 외적은 그대로다. 그래서 **저항 부하라면** 교류에서도 에너지는 늘 부하 쪽으로 간다.' },
];

/** 두 전선의 전력은 전선 둘레의 공간으로 E × H 를 따라 부하로 가고, 저항이 있으면 일부가 전선 겉으로 들어간다 */
export default function WireFlowFigure() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(5, host);
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="전선 둘레로 흐르는 에너지" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.8} label="두 나란한 전선 둘레의 전계, 자계, 에너지 흐름을 보이는 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)}%`} label="구슬의 움직임" />
            <Guide {...guide} />
            <Seg label="전원의 극성" options={[{ value: 1, label: '위가 +' }, { value: -1, label: '아래가 +' }] as const} value={p.sign} onChange={(sign) => change({ sign })} />
            <Seg label="전선의 저항" options={[{ value: false, label: '저항 없음' }, { value: true, label: '저항 있음' }] as const} value={p.lossy} onChange={(lossy) => change({ lossy })} />
            <p className="legend-row"><span style={{ color: 'var(--ph-a)' }}>■ 전계 E</span> <span style={{ color: 'var(--ph-b)' }}>■ 자계 H</span> <span style={{ color: 'var(--ph-c)' }}>■ 에너지의 흐름 P</span> <span style={{ color: 'var(--flow)' }}>■ 전류 I</span></p>
            <p className="fig-note">점의 세 화살표는 방향만 나타낸다. 전선을 따라가는 전계를 크게 잡아 많은 길이 전선에서 끝나지만, 실제로는 거의 모두 부하에 닿는다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
