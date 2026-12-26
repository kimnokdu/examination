import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { closed, opTime } from './relay.math';

const scene = () => import('./induction-relay.scene');
/** 시간 막대 한 바퀴(초). 막대의 시간이 계전기의 시간이다 */
const PERIOD = 10;
const FRONT: View = { az: 28, el: 36, dist: 10.2, target: [0, -0.15, 0.2] };
const GAP: View = { az: 20, el: 17, dist: 8, target: [0, 0, 0.7] };
const TOP: View = { az: 6, el: 56, dist: 10.2, target: [0, 0, 0.1] };
const STEPS = [
  { title: '평상시', text: '부하전류가 정정값보다 작다(탭 배수 0.8). 스프링이 버티므로 원판은 시작 자리에서 움직이지 않는다.', p: { m: 0.8, lever: 10, inside: false }, view: FRONT },
  { title: '코일에 고장전류', text: '전류 코일이 철심에 교류 자속을 만든다. 셰이딩 코일(구리 고리)을 두른 자극은 자속이 조금 늦게 바뀐다.', p: { m: 3, lever: 10, inside: true }, view: GAP },
  { title: '자계가 옮겨 간다', text: '두 자극의 화살표를 보자. 고리가 없는 쪽이 먼저, 고리가 있는 쪽이 뒤에 커진다. 자계가 그쪽으로 옮겨 가며 원판에 맴돌이전류를 만든다.', p: { m: 3, lever: 10, inside: true }, view: GAP },
  { title: '원판이 돈다', text: '원판은 옮겨 가는 자계를 따라 힘(원판 위에 누운 화살표)을 받는다. 스프링을 이기면 돌기 시작한다. 뒤의 제동자석이 빠르기를 고르게 잡는다.', p: { m: 3, lever: 10, inside: true, top: true }, view: TOP },
  { title: '접점이 닫힌다', text: '축의 팔이 고정 접점에 닿으면 차단기의 트립 회로가 이어진다. 탭 배수 3, 레버 10에서 3초다.', p: { m: 3, lever: 10, inside: false }, view: FRONT },
  { title: '레버를 줄이면', text: '레버를 5로 하면 팔이 접점 가까이에서 출발한다. 갈 길이 반이라 시간도 반인 1.5초다.', p: { m: 3, lever: 5, inside: false }, view: FRONT },
];
const num = (v: number) => String(Math.round(v * 100) / 100);

function State({ clock, m, lever }: { clock: Clock; m: number; lever: number }) {
  useTime(clock);
  const t = clock.phase * PERIOD;
  const total = opTime(m, lever);
  return (
    <p className="fig-note" style={{ minHeight: '3.2em' }} aria-live="off">
      {total === null
        ? <>탭 배수 {num(m)}. 1 이하라 동작하지 않는다.</>
        : <>탭 배수 {num(m)}, 동작 시간 <strong>{num(total)}초</strong>.<br />{closed(t, m, lever) ? '접점이 닫혔다.' : total > PERIOD ? '10초 안에는 닫히지 않는다.' : '원판이 접점을 향해 간다.'}</>}
    </p>
  );
}

/** 유도원판형 계전기는 옮겨 가는 자계가 원판을 돌려, 전류가 클수록 접점이 빨리 닫힌다 */
export default function InductionRelay() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="유도원판형 과전류 계전기" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.84} label="전자석과 제동자석 사이의 원판, 축의 접점과 스프링을 보이는 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * PERIOD).toFixed(1)}초`} />
            <State clock={clock} m={p.m} lever={p.lever} />
            <Guide {...guide} />
            <details className="fig-more">
              <summary>직접 바꿔 보기</summary>
              <Slider label="탭 배수" min={0.8} max={8} step={0.1} value={p.m} onChange={(m) => change({ m })} format={(v) => num(v)} />
              <Slider label="시간 레버" min={1} max={10} step={1} value={p.lever} onChange={(lever) => change({ lever })} />
            </details>
            <p className="fig-note">교류의 변화는 훨씬 느리게 보인다. 자극 사이의 두 화살표(자속)는 전류에, 원판 위에 누운 화살표(원판을 돌리려는 전자력)는 전류의 제곱에 비례하고, 탭 배수 5부터는 더 늘지 않는다. 탭 배수 1 이하에서는 힘이 아주 작아 화살표가 거의 보이지 않는다. 원판의 두 고리는 자속을 둘러싼 맴돌이전류의 자리다. 도는 방향은 교류에 따라 바뀐다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
