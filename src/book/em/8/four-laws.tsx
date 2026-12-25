import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { LawParams } from './four-laws.scene';

const scene = () => import('./four-laws.scene');
const VIEW: View = { az: 24, el: 24, dist: 9 };
const STEPS: { title: string; text: string; p: LawParams }[] = [
  { title: '전하에서 전속이 나온다', p: { law: 'D', k: 1 }, text: '전하를 닫힌 면으로 감쌌다. 어느 쪽으로든 전속이 면을 **뚫고 나간다**. 나간 전속을 모두 더하면 안의 전하다.' },
  { title: '자극은 따로 떼지 못한다', p: { law: 'B', k: 1 }, text: 'N극만 닫힌 면으로 감쌌다. 바깥으로 나간 자속만큼 **자석 속을 지나 들어온다**. 더하면 늘 0이다.' },
  { title: '변하는 자속이 전계를 만든다', p: { law: 'E', k: 1 }, text: '위로 향한 B가 늘어난다. 둘레에 도는 전계 E가 생긴다. 도는 쪽은 오른손을 감은 쪽의 **반대**다.' },
  { title: '전류가 자계를 만든다', p: { law: 'J', k: 1 }, text: '전류를 자계 H가 돌며 감싼다. 오른손 엄지가 전류, 감은 손가락이 자계다.' },
  { title: '변하는 전속도 자계를 만든다', p: { law: 'H', k: 1 }, text: '위로 향한 D가 늘어난다. 전류가 위로 흐르는 것과 똑같이 자계가 돈다. 도는 쪽은 **오른손을 감은 쪽**이다.' },
];
const PICK: Record<LawParams['law'], [string, string, string]> = {
  D: ['전하의 부호', '+ 전하', '− 전하'], B: ['감싼 자극', 'N극을 감싼다', 'S극을 감싼다'], E: ['B의 변화', 'B가 늘어난다', 'B가 줄어든다'], J: ['전류의 방향', '위로 흐른다', '아래로 흐른다'], H: ['D의 변화', 'D가 늘어난다', 'D가 줄어든다'],
};

/** 전하는 솟는 전계를, 전류와 변하는 장은 도는 장을 만들고, 자속은 어디서도 솟지 않는다 */
export default function FourLaws() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(4, host);
  const { p, change, guide } = useGuided(STEPS);
  const [name, plus, minus] = PICK[p.law];
  const moving = p.law === 'E' || p.law === 'H';
  return (
    <FigFrame title="맥스웰 방정식 네 줄" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={moving ? clock : undefined} view={VIEW} big={big} aspect={0.8} label="닫힌 면을 지나는 전속과 자속, 변하는 자속과 전류와 변하는 전속 둘레를 도는 장의 3D 그림" />
          <div className="fig-body">
            {moving && <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)}%`} label="흐른 시간" />}
            <Guide {...guide} />
            <Seg label={name} options={[{ value: 1, label: plus }, { value: -1, label: minus }] as const} value={p.k} onChange={(k) => change({ k })} />
            <p className="legend-row">
              {(p.law === 'D' || moving) && <span style={{ color: 'var(--ph-a)' }}>■ {p.law === 'E' ? '도는 화살표: 전계 E' : p.law === 'H' ? '곧은 화살표: 전속밀도 D' : '전속밀도 D'}</span>}
              {p.law === 'J' && <span style={{ color: 'var(--flow)' }}>■ 전류</span>}
              {p.law !== 'D' && <span style={{ color: 'var(--ph-b)' }}>■ {p.law === 'E' ? '곧은 화살표: 자속밀도 B' : p.law === 'B' ? '자속밀도 B의 선' : '도는 화살표: 자계 H'}</span>}
            </p>
            {(p.law === 'D' || p.law === 'B') && <p className="fig-note">비치는 공이 닫힌 면이다. {p.law === 'B' ? '자석의 위쪽(붉은색)이 N극, 아래쪽(푸른색)이 S극이다. 어느 쪽을 감싸도 나간 자속과 들어온 자속이 같다. 그림 끝에서 잘린 선은 밖에서 돌아와 이어진다.' : `화살표가 모두 ${p.k > 0 ? '밖을 향해 면을 나간다' : '안을 향해 면으로 들어온다'}.`}</p>}
            {moving && <p className="fig-note">화살표가 끝까지 {p.k > 0 ? '자라면' : '줄면'} 처음으로 되돌려 다시 보인다. 고르게 변하므로 도는 화살표의 길이는 그대로다.</p>}
          </div>
        </>
      )}
    </FigFrame>
  );
}
