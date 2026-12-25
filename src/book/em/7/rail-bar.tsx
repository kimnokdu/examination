import { useRef } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { endWithPlus, RAIL, railState, RAIL_TOP } from './motional.math';
import type { RailBarParams } from './rail-bar.scene';

const scene = () => import('./rail-bar.scene');
const VIEW: View = { az: -28, el: 32, dist: 10.4, target: [0, 0, 0] };
const STEPS: { title: string; text: string; p: RailBarParams }[] = [
  { title: '회로를 끊고 막대를 민다', p: { up: 1, closed: false, push: false }, text: '막대와 함께 움직이는 전하가 자계에서 힘을 받아 양 끝으로 갈린다. 저항 자리에서 멀어질 때는 **가 끝이 +**, 다가올 때는 **나 끝이 +**다. 건전지처럼 두 끝 사이에 전압이 생긴다.' },
  { title: '저항을 이어 전류를 흘린다', p: { up: 1, closed: true, push: false }, text: '막대가 전원이 되어 전류가 고리를 돈다. 저항에서 멀어질 때는 넓이와 함께 위쪽 자속이 늘어나므로, 전류는 **위에서 보아 시계 방향**으로 돌아 아래쪽 자속을 만든다.' },
  { title: '막대가 받는 힘을 본다', p: { up: 1, closed: true, push: true }, text: '전류가 흐르는 막대도 자계에서 힘을 받는다. 방향은 언제나 **속도의 반대**다. 막대를 계속 움직이려면 이 힘만큼 밀어 주어야 한다.' },
  { title: '자계를 뒤집는다', p: { up: -1, closed: true, push: true }, text: '자계가 아래를 향하면 전류가 반대로 돈다. 자계와 전류가 함께 뒤집혔으므로 힘은 그대로 속도의 반대다.' },
];

function Now({ clock, p }: { clock: Clock; p: RailBarParams }) {
  const s = railState(useTime(clock), p.up, p.closed);
  const share = Math.round((100 * Math.abs(s.emf)) / RAIL_TOP.i);
  if (share < 4) return <p className="fig-note"><strong>멈추는 순간</strong>: 자속이 변하지 않아 기전력도 0이다.</p>;
  // 막대의 전류가 가 끝을 향하면 위에서 보아 시계 방향
  return (
    <p className="fig-note">
      <strong>저항{p.closed ? '' : ' 자리'}{s.v > 0 ? '에서 멀어지는' : ' 쪽으로 다가오는'} 중</strong>: 기전력은 가장 클 때와 견주어 {share}%다. {p.closed ? `전류는 위에서 보아 ${s.i > 0 ? '시계' : '반시계'} 방향이다.` : `막대의 ${endWithPlus(s.emf)} 끝이 +다.`}
    </p>
  );
}

/** 막대의 속도가 기전력을 정하고, 흐른 전류는 언제나 막대를 막는 힘이 된다 */
export default function RailBar() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(RAIL.period, host);
  const { p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="레일 위를 움직이는 막대" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={VIEW} big={big} aspect={0.74} label="위로 향한 자계 속에서 두 레일 위의 막대가 오가고, 그때의 전류와 힘을 보이는 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => (q < 0.5 ? '멀어진다' : '다가온다')} label="저항에서 본 막대" />
            <Now clock={clock} p={p} />
            <Guide {...guide} />
            <details className="fig-more">
              <summary>직접 바꿔 보기</summary>
              <Seg label="자계의 방향" options={[{ value: 1, label: '자계 위로' }, { value: -1, label: '자계 아래로' }] as const} value={p.up} onChange={(up) => change({ up })} />
              <Seg label="회로" options={[{ value: true, label: '저항을 이음' }, { value: false, label: '끊음' }] as const} value={p.closed} onChange={(closed) => change({ closed })} />
            </details>
          </div>
        </>
      )}
    </FigFrame>
  );
}
