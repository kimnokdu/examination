import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { RoomParams } from './substation.scene';

const scene = () => import('./substation.scene');
const view = (az: number, el: number, dist: number, target: [number, number, number]): View => ({ az, el, dist, target });
const WHOLE = view(14, 22, 11.8, [0.25, -0.1, 0]);
const STEPS: { title: string; text: string; p: RoomParams; view: View }[] = [
  { title: '전기가 가는 길', text: '구슬을 따라가자. 왼쪽 위에서 들어온 고압이 여러 기기를 지나 변압기에서 저압이 되고, 저압반에서 나뉜다. 끌어서 돌려 보자.', p: { pick: 'all' }, view: WHOLE },
  { title: '인입, 단로기, 피뢰기', text: '**단로기**는 점검할 때 길을 끊어 놓는 칼날이다. **피뢰기**는 모선에서 땅으로 가는 곁길로, 높은 이상전압만 흘려 보낸다.', p: { pick: 'in' }, view: view(18, 20, 9, [-2.0, 0.1, 0]) },
  { title: '계량: 계기용 변압변류기', text: '거래에 쓰는 전력량을 재려고 큰 전압과 전류를 작게 바꾼다. 아래 함의 전력량계가 그 작은 값을 받는다.', p: { pick: 'meter' }, view: view(20, 16, 8.5, [-1.05, -0.2, 0]) },
  { title: '차단기와 변성기', text: '**차단기**는 고장 전류까지 끊는다. **변류기**와 **계기용 변압기**가 잰 값을 계전기가 보고 차단기에 명령한다. **영상변류기**는 지락을 잡는다.', p: { pick: 'cb' }, view: view(24, 22, 8.5, [0, 0.1, 0]) },
  { title: '변압기', text: '고압을 저압으로 낮춘다. 방열핀은 기름의 열을 식히는 판이다. 낮은 쪽은 전류가 커서 도체가 굵다.', p: { pick: 'tr' }, view: view(28, 20, 8.5, [1.4, -0.3, 0]) },
  { title: '전력용 콘덴서', text: '뒤쪽의 **콘덴서**는 역률을 올린다. 앞의 감긴 코일이 **직렬리액터**로, 제5고조파를 줄인다.', p: { pick: 'sc' }, view: view(158, 22, 8.5, [0.8, -0.4, -0.7]) },
  { title: '저압반과 분전반', text: '저압 차단기가 간선을 나누어 맡는다. 간선은 건물 곳곳의 **분전반**에 닿고, 거기서 다시 분기회로로 나뉜다.', p: { pick: 'lv' }, view: view(42, 20, 9, [2.7, -0.1, 0]) },
];

/** 수전설비에서 전기가 지나는 차례와 기기가 놓이는 자리를 알게 된다 */
export default function Substation() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  const { step, p, guide } = useGuided(STEPS);
  return (
    <FigFrame title="수변전실 둘러보기" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.8} label="인입, 단로기, 피뢰기, 계기용 변압변류기, 진공차단기, 변성기, 변압기, 콘덴서, 저압반이 늘어선 수변전실의 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * 10).toFixed(1)}초`} />
            <Guide {...guide} />
            <p className="fig-note">이해하기 좋게 한 줄로 늘어놓은 예다. 실제로는 큐비클(금속함) 안에 들어가며 기기의 종류와 차례는 설비마다 다르다. 간격과 크기는 키우거나 줄였고, 구슬의 빠르기는 전류의 크기가 아니다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
