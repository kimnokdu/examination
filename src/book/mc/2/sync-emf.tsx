import { useMemo, useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Waves, type Wave } from '../../../motion/Waves';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { SyncEmfParams } from './sync-emf.scene';
import { cycleTicks, phaseEmf } from './sync-machine.math';

const scene = () => import('./sync-emf.scene');
/** 정격 속도에서 한 바퀴 도는 시간(초). 시간 막대는 두 바퀴다 */
const TURN = 6;
const VIEW: View = { az: 22, el: 14, dist: 9 };
const BASE: SyncEmfParams = { phases: 'a', speed: 1, field: 1, turn: TURN };
const STEPS: { title: string; text: string; p: SyncEmfParams }[] = [
  { title: '코일 앞을 자극이 지난다', p: BASE, text: 'N극이 도체 a 앞을 지날 때 기전력이 가장 크다. S극이 지날 때는 방향이 뒤집힌다. 자극이 옆을 향하면 0이다.' },
  { title: '120° 간격으로 코일을 셋 놓는다', p: { ...BASE, phases: 'abc' }, text: 'N극이 도체 a, b, c 앞을 차례로 지난다. 크기가 같고 **120°씩 늦은** 세 기전력, 곧 **3상 기전력**이 생긴다.' },
  { title: '속도를 반으로 줄인다', p: { ...BASE, phases: 'abc', speed: 0.5 }, text: '자속을 천천히 자르므로 기전력이 반이 된다. 한 바퀴에 걸리는 시간이 두 배라 **주파수도 반**이다.' },
  { title: '계자전류를 반으로 줄인다', p: { ...BASE, phases: 'abc', field: 0.5 }, text: '자속이 반이 되어 기전력의 크기만 반이 된다. **주파수는 그대로다.** 전압은 이렇게 계자전류로 맞춘다.' },
];
/** 가로축: 정격 속도로 도는 바퀴 수 */
const TURNS = 2;

/** 자극이 지나가면 120°씩 어긋난 세 기전력이 생기고, 속도는 크기와 주파수를, 계자전류는 크기만 바꾼다 */
export default function SyncEmf() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(TURNS * TURN, host);
  const { p, change, guide } = useGuided(STEPS);
  const waves = useMemo<Wave[]>(() => (['a', 'b', 'c'] as const).map((ph) => ({
    label: `e_${ph}`, color: `var(--ph-${ph})`, off: ph !== 'a' && p.phases === 'a', f: (x) => p.speed * p.field * phaseEmf(x * p.speed)[ph],
  })), [p]);
  const ticks = useMemo(() => cycleTicks(TURNS, p.speed), [p.speed]);
  return (
    <FigFrame title="도는 자극과 3상 기전력" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={VIEW} big={big} aspect={0.6} label="고정자 코일 안에서 N극과 S극이 돌며 도체에 기전력이 생기는 3D 그림" />
          <div className="fig-body">
            <Waves clock={clock} waves={waves} turns={TURNS} height={92} ticks={ticks} label="세 상의 기전력 파형. 가로축은 시간이다" />
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360 * TURNS * p.speed)}°`} label="회전자가 돈 각" />
            <Guide {...guide} />
            <details className="fig-more">
              <summary>직접 바꿔 보기</summary>
              <Seg label="회전속도" options={[{ value: 1, label: '속도 100%' }, { value: 0.5, label: '속도 50%' }]} value={p.speed} onChange={(speed) => change({ speed })} />
              <Seg label="계자전류" options={[{ value: 1, label: '계자 100%' }, { value: 0.5, label: '계자 50%' }]} value={p.field} onChange={(field) => change({ field })} />
            </details>
          </div>
        </>
      )}
    </FigFrame>
  );
}
