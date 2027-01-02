import { useRef } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { BreakerParams } from './breaker.scene';
import { mccb, type MccbMode } from './protect.math';

const scene = () => import('./breaker.scene');
const PERIOD = 7;
const at = (mode: MccbMode): BreakerParams => ({ mode, period: PERIOD });
const STEPS: { title: string; text: string; p: BreakerParams }[] = [
  { title: '켜져 있다', text: '전류가 접점을 지나 바이메탈과 전자석이 있는 자리로 흐른다. 이 전류의 열이 바이메탈로 간다. 가동접점은 스프링이 벌리려 하지만 걸쇠가 꼬리를 붙들고 있다.', p: at('on') },
  { title: '과부하', text: '정격을 넘는 전류가 이어지면 바이메탈이 천천히 데워져 왼쪽으로 휜다. 끝이 걸쇠를 밀면 접점이 벌어진다. 전류가 클수록 빨리 휜다.', p: at('over') },
  { title: '단락', text: '아주 큰 전류가 흐르면 바이메탈이 휠 틈도 없이 전자석이 철편을 당긴다. 철편의 위쪽이 걸쇠를 쳐서 바로 연다. 아크는 왼쪽의 소호실로 밀려가고, 철판이 나누어 끈다.', p: at('short') },
  { title: '다시 켜기', text: '트립하면 손잡이가 가운데에 선다. 먼저 꺼짐 쪽으로 끝까지 내려 걸쇠를 건 뒤에 켜짐 쪽으로 올린다.', p: at('reset') },
];
const amount = (i: number) => (i === 0 ? '0' : i === 1 ? '정격' : i === 2 ? '정격의 2배' : '정격의 20배');

function State({ clock, p }: { clock: Clock; p: BreakerParams }) {
  useTime(clock);
  const s = mccb(p.mode, clock.phase);
  return (
    <p className="legend-row">
      <span>전류 <output>{amount(s.current)}</output></span>
      <span>접점 <output>{s.gap === 0 ? '닫힘' : s.arc ? '벌어지는 중' : '열림'}</output></span>
      <span>손잡이 <output>{s.handle > 0.5 ? '켜짐' : s.handle < -0.5 ? '꺼짐' : '가운데'}</output></span>
    </p>
  );
}

/** 같은 걸쇠를 과부하 때는 바이메탈이 천천히, 단락 때는 전자석이 바로 푼다 */
export default function Breaker() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const { p, guide } = useGuided(STEPS);
  return (
    <FigFrame title="배선용차단기의 속" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} big={big} aspect={0.8} label="배선용차단기 한 극을 갈라 접점, 소호실, 바이메탈, 전자석, 걸쇠를 보인 3D 그림" />
          <div className="fig-body">
            <State clock={clock} p={p} />
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)}%`} />
            <Guide {...guide} />
            <p className="fig-note">세 극 가운데 하나만 그렸고 스프링은 뺐다. 시간은 실제와 다르다. 과부하는 수십 초에서 몇 분, 단락은 100분의 몇 초쯤이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
