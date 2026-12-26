import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { StrikeParams } from './strike.scene';

const scene = () => import('./strike.scene');
const WHOLE: View = { az: 52, el: 14, dist: 14, target: [0, 0.1, 0] };
const ARC: View = { az: 24, el: 8, dist: 13, target: [-0.3, 0.1, 0] };
const SOIL: View = { az: 56, el: 22, dist: 13.4, target: [0, -0.3, 0] };
const STEPS: { title: string; text: string; p: StrikeParams; view: View }[] = [
  { title: '철탑 위의 가공지선', view: WHOLE, p: { strike: false, buried: true }, text: '전선 세 가닥 위, 탑 꼭대기에 **가공지선**이 지나간다. 탑의 발에서는 **매설지선**이 땅속으로 뻗는다.' },
  { title: '벼락을 대신 맞는다', view: WHOLE, p: { strike: true, buried: true }, text: '벼락은 가장 높은 가공지선에 떨어진다. 뇌전류는 가공지선을 따라 양쪽으로, 그리고 **철탑을 타고 땅으로** 빠진다.' },
  { title: '접지저항이 크면 역섬락', view: ARC, p: { strike: true, buried: false }, text: '탑의 접지저항이 40 Ω일 때 탑으로 30 kA가 흐르면 탑 전위는 1,200 kV다. 애자련이 800 kV까지만 견디면 **탑에서 전선으로** 불꽃이 튄다.' },
  { title: '매설지선으로 낮춘다', view: SOIL, p: { strike: true, buried: true }, text: '매설지선으로 접지저항을 10 Ω으로 낮추면 탑 전위는 300 kV다. 800 kV를 넘지 않아 **불꽃이 튀지 않는다**.' },
];

/** 벼락은 가공지선이 맞고, 그 전류가 빠지는 길의 저항이 크면 탑에서 전선으로 거꾸로 불꽃이 튄다 */
export default function Strike() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="철탑에 떨어지는 벼락" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.75} label="철탑 위 가공지선에 벼락이 떨어져 뇌전류가 가공지선과 철탑, 땅속의 매설지선으로 흐르는 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * 6).toFixed(1)}초`} />
            <Guide {...guide} />
            <Seg label="매설지선" options={[{ value: true, label: '매설지선 있음' }, { value: false, label: '매설지선 없음' }] as const} value={p.buried} onChange={(buried) => change({ buried })} />
            <p className="fig-note">수는 예로 든 값이고, 탑과 옆 탑의 임피던스는 뺀 어림이다. 구슬은 흐르는 길만 보이며 실제 속도와 다르다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
