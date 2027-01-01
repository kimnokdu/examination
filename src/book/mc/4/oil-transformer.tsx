import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided, type GuideStep } from '../../Guide';
import type { OilParams } from './oil-transformer.scene';

const scene = () => import('./oil-transformer.scene');
const STEPS: (GuideStep & { p: OilParams; view: View })[] = [
  { title: '탱크 속', text: '규소강판 **철심**에 **권선**을 감아 **절연유**에 담근다. 권선의 끝은 **부싱**(자기로 감싼 단자)을 지나 밖으로 나온다.', p: { cool: 'ONAN', focus: 'inside' }, view: { az: 20, el: 18, dist: 12.4, target: [0, 0.35, 0] } },
  { title: '기름이 도는 길', text: '권선에서 데워진 기름은 가벼워져 **위로** 오른다. 방열기에서 식으면 무거워져 **아래로** 내려가 다시 권선 밑으로 들어간다.', p: { cool: 'ONAN', focus: 'oil' }, view: { az: 4, el: 10, dist: 12, target: [0, 0.3, 0] } },
  { title: '바깥에서 식히기', text: '방열기의 열은 공기가 가져간다. 팬을 달아 바람을 불면 같은 변압기가 더 많은 손실을 내보낸다. 아래 단추로 냉각방식을 바꿔 보자.', p: { cool: 'ONAF', focus: 'air' }, view: { az: 24, el: 12, dist: 12.2, target: [0, 0.2, 0] } },
  { title: '콘서베이터와 호흡기', text: '기름은 뜨거워지면 불어난다. 그 몫은 위의 **콘서베이터**가 받는다. 드나드는 공기는 **흡습 호흡기**의 실리카겔이 습기를 거른다.', p: { cool: 'ONAN', focus: 'cons' }, view: { az: 38, el: 22, dist: 12.6, target: [0.3, 0.6, 0] } },
  { title: '부흐홀츠 계전기', text: '탱크와 콘서베이터를 잇는 관에 있다. 속에서 고장이 나면 생긴 **가스**가 위로 오르다 여기에 모이고, 큰 고장에는 기름이 세게 밀려온다.', p: { cool: 'ONAN', focus: 'buch' }, view: { az: 10, el: 14, dist: 11, target: [0.4, 0.9, 0] } },
  { title: '압력과 온도', text: '**방압장치**는 큰 아크로 속의 압력이 갑자기 오르면 열려 탱크가 터지는 것을 막는다. **온도계**는 기름의 온도를 재어 경보를 낸다.', p: { cool: 'ONAN', focus: 'guard' }, view: { az: -20, el: 20, dist: 12.2, target: [-0.2, 0.5, 0] } },
];
const NOTE = {
  ONAN: '유입자냉식: 기름도 공기도 저절로 돈다.',
  ONAF: '유입풍냉식: 기름은 저절로 돌고 공기는 팬이 민다.',
  OFAF: '송유풍냉식: 기름은 펌프가, 공기는 팬이 민다.',
};

/** 유입변압기에서 열이 빠지는 길과 고장을 잡는 장치의 자리 */
export default function OilTransformer() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(20, host);
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="유입변압기와 보호장치" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.8} label="탱크 속의 철심과 권선, 방열기, 콘서베이터와 보호장치가 있는 유입변압기의 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 20)}초`} label="시간" />
            <Guide {...guide} />
            <Seg label="냉각방식" options={[{ value: 'ONAN', label: '자냉' }, { value: 'ONAF', label: '풍냉' }, { value: 'OFAF', label: '송유풍냉' }]} value={p.cool} onChange={(cool) => change({ cool, focus: 'air' })} />
            <p className="fig-note">{NOTE[p.cool]} 구슬의 빠르기는 견주어 보이려고 정한 것이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
