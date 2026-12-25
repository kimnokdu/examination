import { useRef } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { magnetTrip, TRIP } from './induction.math';
import type { MagnetCoilParams } from './magnet-coil.scene';

const scene = () => import('./magnet-coil.scene');
const VIEW: View = { az: -24, el: 16, dist: 9.8, target: [-0.1, 0, 0] };
const STEPS: { title: string; text: string; p: MagnetCoilParams }[] = [
  { title: 'N극을 넣었다 뺀다', p: { pole: 1, closed: true, why: false }, text: '자석이 **움직이는 동안에만** 전류가 흐르고 전구가 켜진다. 코일 속에 멈추어 있으면 자속이 많아도 전류는 0이다. 넣을 때와 뺄 때 전류는 반대로 흐른다.' },
  { title: '코일의 자계와 힘을 본다', p: { pole: 1, closed: true, why: true }, text: '넣을 때 코일의 자계는 자석 쪽을 향해 **밀어내고**, 뺄 때는 뒤집혀 **끌어당긴다.** 두 번 모두 자석의 움직임을 막는다.' },
  { title: 'S극을 넣었다 뺀다', p: { pole: -1, closed: true, why: true }, text: '자속의 방향이 반대라 전류도 반대가 된다. 그래도 힘은 똑같다. 넣을 때 밀고 뺄 때 끈다.' },
  { title: '코일을 끊는다', p: { pole: 1, closed: false, why: true }, text: '길이 없으니 전류가 0이고 힘도 0이다. 그러나 두 끝 사이의 **기전력은 그대로 생긴다.**' },
];
const DOING = { in: '넣는 중', deep: '코일 속에 멈춤', out: '빼는 중', far: '밖에 멈춤' };
const SHORT = { in: '넣는다', deep: '멈춤', out: '뺀다', far: '멈춤' };

/** 지금 자석과 자속, 전류를 말로 적는다 */
function Now({ clock, p }: { clock: Clock; p: MagnetCoilParams }) {
  const { phase } = magnetTrip(useTime(clock));
  const moving = phase === 'in' || phase === 'out';
  // 넣는 N극의 전류는 자석 쪽에서 보아 반시계 방향이다
  const turn = (phase === 'in') === (p.pole > 0) ? '반시계' : '시계';
  return (
    <p className="fig-note">
      <strong>{DOING[phase]}</strong>: 자속이 {moving ? (phase === 'in' ? '늘어난다' : '줄어든다') : '변하지 않는다'}. {!moving ? '기전력도 전류도 0이다.' : p.closed ? `전류는 자석 쪽에서 보아 ${turn} 방향이다.` : '기전력은 있지만 전류는 0이다.'}
    </p>
  );
}

/** 자속이 변하는 동안에만 전류가 흐르고, 그 전류는 언제나 자석의 움직임을 막는다 */
export default function MagnetCoil() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(TRIP.period, host);
  const { p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="코일에 자석을 넣고 빼기" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={VIEW} big={big} aspect={0.74} label="막대자석이 전구를 이은 코일 속으로 드나들고, 그때 코일에 흐르는 전류와 자석이 받는 힘을 보이는 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => SHORT[magnetTrip(q * TRIP.period).phase]} label="자석의 자리" />
            <Now clock={clock} p={p} />
            <Guide {...guide} />
            <p className="fig-note">코일에는 저항만 있다고 보고, 자석은 두 끝에 자극이 모인 것으로 그렸다.</p>
            <details className="fig-more">
              <summary>직접 바꿔 보기</summary>
              <Seg label="코일을 마주 보는 극" options={[{ value: 1, label: 'N극이 앞' }, { value: -1, label: 'S극이 앞' }] as const} value={p.pole} onChange={(pole) => change({ pole })} />
              <Seg label="코일" options={[{ value: true, label: '코일을 이음' }, { value: false, label: '코일을 끊음' }] as const} value={p.closed} onChange={(closed) => change({ closed })} />
            </details>
          </div>
        </>
      )}
    </FigFrame>
  );
}
