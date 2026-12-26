import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { BoilerParams } from './boiler.scene';

const scene = () => import('./boiler.scene');
const view = (az: number, el: number, dist: number, target: [number, number, number]): View => ({ az, el, dist, target });
const WHOLE = view(8, 12, 12, [0.3, 0.25, 0]);
const STEPS: { title: string; text: string; p: BoilerParams; view: View }[] = [
  { title: '연소가스의 길', text: '화살촉을 따라가자. 연소가스는 화로에서 올라가 위에서 옆으로 꺾이고, 내려간 뒤 처리 장치를 지나 굴뚝으로 나간다.', p: { pick: 'all' }, view: WHOLE },
  { title: '화로와 버너', text: '송풍기가 보낸 공기(회색 구슬)는 공기예열기에서 데워져 버너로 간다. 여기서 연료가 타며 가장 뜨거운 가스가 된다.', p: { pick: 'furnace' }, view: view(20, 12, 11.5, [-0.3, -0.45, 0]) },
  { title: '드럼과 수냉벽', text: '드럼의 물은 화로 밖의 강수관으로 내려가고, 화로 벽의 수냉벽 관을 오르며 끓는다. 물과 증기는 드럼에서 갈라진다.', p: { pick: 'drum' }, view: view(32, 14, 11, [-1.6, 0.1, 0]) },
  { title: '과열기', text: '드럼에서 나온 포화증기를 뜨거운 가스로 더 데워 과열증기로 만든다. 여기서 터빈으로 간다.', p: { pick: 'super' }, view: view(28, 18, 10.5, [-0.4, 1.0, 0]) },
  { title: '재열기', text: '고압터빈을 지나 온도가 내려간 증기를 다시 데워 저압터빈으로 보낸다. 과열기 다음에 있다.', p: { pick: 'reheat' }, view: view(20, 20, 11, [0.3, 1.1, 0]) },
  { title: '절탄기와 공기예열기', text: '남은 열로 절탄기는 급수를, 공기예열기는 연소용 공기를 데운다. 가스는 이 차례로 지나며 식는다.', p: { pick: 'eco' }, view: view(24, 12, 9.5, [0.8, -0.3, 0]) },
  { title: '굴뚝 앞의 처리', text: '촉매층에서 질소산화물을 줄이고(탈질), 집진장치에서 재를 잡고, 흡수탑에서 황산화물을 없앤(탈황) 뒤 굴뚝으로 보낸다.', p: { pick: 'clean' }, view: view(10, 14, 10.5, [1.9, -0.3, 0]) },
];

/** 연소가스가 지나는 차례대로 화로, 과열기, 재열기, 절탄기, 공기예열기가 놓이고, 물과 공기는 가스와 거꾸로 데워지며 화로로 간다 */
export default function Boiler() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  const { step, p, guide } = useGuided(STEPS);
  return (
    <FigFrame title="보일러를 옆에서 열어 본 모습" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.82} label="화로, 드럼, 수냉벽, 과열기, 재열기, 절탄기, 공기예열기, 집진장치, 탈황 흡수탑, 굴뚝을 옆에서 본 3D 그림" />
          <div className="fig-body">
            <p className="legend-row">
              <span><i style={{ background: 'var(--ph-a)' }} />연소가스</span><span><i style={{ background: 'var(--pole-s)' }} />물</span>
              <span><i style={{ background: 'var(--ph-c)' }} />증기</span><span><i style={{ background: 'var(--muted)' }} />공기</span>
            </p>
            <TimeBar clock={clock} format={(q) => `${(q * 12).toFixed(1)}초`} />
            <Guide {...guide} />
            <p className="fig-note">크기와 자리는 줄여 그렸고, 굴뚝 앞의 유인 송풍기와 석탄 분쇄기는 뺐다. 실제 과열기와 재열기는 여러 단으로 나뉘어 섞여 놓이기도 한다. 바로 옆에서 보면 장치가 앞뒤로 겹치니, 이름은 앞이나 비스듬한 쪽에서 보자.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
