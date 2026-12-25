import { useMemo, useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuide } from '../../Guide';
import type { LinesParams } from './field-lines.scene';

const scene = () => import('./field-lines.scene');
const NEAR: View = { az: 24, el: 16, dist: 11 };
const TWO: View = { az: 12, el: 14, dist: 12.4 };
const STEPS: { title: string; text: string; view: View; p: LinesParams }[] = [
  { title: '+전하 하나', view: NEAR, p: { q: [1, 0], shells: false },
    text: '전기력선은 +전하에서 **사방으로 고르게** 나간다. 구슬이 가는 쪽이 그 자리에 놓은 +1 C이 받는 힘의 방향, 곧 전계의 방향이다.' },
  { title: '멀어질수록 성기다', view: NEAR, p: { q: [1, 0], shells: true },
    text: '반지름이 두 배인 공의 겉넓이는 네 배다. 지나는 가닥 수는 같으므로 **밀도는 1/4**이 된다. 전계가 거리의 제곱에 반비례하는 까닭이 이것이다.' },
  { title: '−전하 하나', view: NEAR, p: { q: [-1, 0], shells: false },
    text: '모양은 같고 방향만 반대다. 전기력선은 −전하로 **들어가서 끝난다.**' },
  { title: '부호가 다른 두 전하', view: TWO, p: { q: [1, -1], shells: false },
    text: '+에서 나온 가닥이 −에서 끝난다. 그림 밖으로 나간 가닥도 멀리 돌아 −로 들어간다. 두 전하 사이가 촘촘하므로 전계가 세다. 돌려 보면 선들이 어디서도 **서로 만나지 않는다.**' },
  { title: '부호가 같은 두 전하', view: TWO, p: { q: [1, 1], shells: false },
    text: '두 전하의 선이 서로 밀어낸다. 한가운데에는 선이 지나지 않는 빈자리가 있다. 그 점에서는 두 전계가 지워져 **전계가 0**이다.' },
  { title: '크기가 다른 두 전하', view: TWO, p: { q: [2, -1], shells: false },
    text: '왼쪽은 +2Q, 오른쪽은 −Q다. 나온 가닥의 **절반만** −Q에서 끝나고 나머지는 멀리 나간다. 가닥 수가 전하량에 비례하기 때문이다.' },
];

/** 점전하와 두 전하의 전기력선 */
export default function FieldLines() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [at, go] = useGuide(STEPS.length);
  const p = useMemo(() => STEPS[at].p, [at]);
  return (
    <FigFrame title="전하가 만드는 전기력선" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={STEPS[at].view} big={big} aspect={0.82} label="전하에서 나오거나 들어가는 전기력선을 보여 주는 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * 8).toFixed(1)}초`} />
            <Guide steps={STEPS} at={at} onGo={go} />
          </div>
        </>
      )}
    </FigFrame>
  );
}
