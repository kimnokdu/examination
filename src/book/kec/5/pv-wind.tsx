import { useMemo, useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';

const scene = () => import('./pv-wind.scene');
type Part = 'all' | 'array' | 'path' | 'turbine' | 'bolt';
const STEPS: { title: string; text: string; p: { part: Part }; view: { az: number; el: number; dist: number; target: [number, number, number] } }[] = [
  { title: '두 설비', text: '왼쪽은 **태양광 어레이**(모듈을 이어 지지물에 얹은 묶음), 오른쪽은 **풍력터빈**이다.', p: { part: 'all' }, view: { az: 14, el: 14, dist: 13.5, target: [0.1, 1.2, 0] } },
  { title: '모듈과 지지물', text: '모듈은 지지물에 단단히 고정하고, 모듈의 프레임은 지지물과 전기적으로 완전하게 잇는다.', p: { part: 'array' }, view: { az: 30, el: 24, dist: 8, target: [-1.9, 0.7, 0] } },
  { title: '전기의 길', text: '어레이에서 전력변환장치(인버터)로 가는 전로의 접속점 가까이에 **어레이 출력 개폐기**를 둔다.', p: { part: 'path' }, view: { az: -10, el: 22, dist: 8.5, target: [-1.5, 0.5, 0.4] } },
  { title: '풍력터빈의 부분', text: '바람이 **날개**를 돌리고 **나셀** 안의 발전기가 전기를 만든다. 타워 기저부에는 개폐장치를 둔다.', p: { part: 'turbine' }, view: { az: -28, el: 10, dist: 12, target: [1.9, 1.8, 0] } },
  { title: '벼락의 길', text: '날개 끝과 가장자리의 **수뢰부**와 나셀 위의 **피뢰침**이 벼락을 받아 **인하도선**으로 기초의 접지에 보낸다.', p: { part: 'bolt' }, view: { az: 24, el: 14, dist: 12, target: [1.9, 1.8, 0] } },
];

/** 태양광은 모듈에서 개폐기와 인버터로 이어지는 직류의 길이, 풍력은 높은 곳의 회전체와 그 안팎의 전기·피뢰 설비가 규정의 대상이다 */
export default function PvWind() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const { step, p, guide } = useGuided(STEPS);
  const params = useMemo(() => ({ part: p.part }), [p.part]);
  return (
    <FigFrame title="태양광 어레이와 풍력터빈" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={params} clock={clock} view={step.view} big={big} aspect={0.82} label="기울어진 지지대에 얹은 태양전지 모듈과 접속함, 개폐기, 인버터, 그리고 타워 위에서 날개가 도는 풍력터빈의 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)}%`} label="회전" />
            <Guide {...guide} />
            <p className="fig-note">크기의 비율과 장치의 자리는 보기다. 풍력터빈은 실제보다 태양광 어레이에 비해 훨씬 작게 그렸고 날개는 느리게 돌린다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
