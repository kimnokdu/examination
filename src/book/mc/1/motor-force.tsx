import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { netTorque, SPIN_TIME, turned } from './motor.math';
import type { MotorForceParams } from './motor-force.scene';

const scene = () => import('./motor-force.scene');
const TILT: View = { az: 24, el: 16, dist: 10.4, target: [0, 0, 0] };
const FRONT: View = { az: 0, el: 6, dist: 10, target: [0, 0, 0] };
type Step = { title: string; text: string; p: MotorForceParams; view: View };
const BASE: MotorForceParams = { supply: 1, field: 1, commutator: true, one: false };
const STEPS: Step[] = [
  { title: '도체는 둘레를 따라 밀린다', view: TILT, p: { ...BASE, one: true },
    text: '도체 끝의 점은 앞으로, 가위표는 뒤로 흐르는 전류다. 자극 밑에서 자속과 직각이므로 **왼손 법칙**의 힘이 둘레를 따라 생긴다. 마주 보는 두 도체만 보였다.' },
  { title: '모든 힘이 한쪽으로 돌린다', view: FRONT, p: BASE,
    text: 'N극 밑과 S극 밑은 자속도 전류도 서로 다르게 향한다. 그래서 힘은 **모두 같은 쪽**(시계 반대 방향)으로 돌리고, 더한 것이 토크가 된다.' },
  { title: '정류자가 전류를 바꿔 준다', view: FRONT, p: BASE,
    text: '도체가 중성축을 넘는 순간 전류가 뒤집힌다. 정류자와 브러시가 하는 일이다. 그래서 **자극 밑의 전류는 늘 같은 방향**이고 토크도 계속 같은 쪽이다.' },
  { title: '정류자가 없다면', view: FRONT, p: { ...BASE, commutator: false },
    text: '전류가 도체를 따라다닌다고 하고 손으로 돌려 본 것이다. 90°에서 토크가 0이 되고 180°에서는 **거꾸로** 된다. 혼자서는 계속 돌지 못한다.' },
];

/** 정류자 덕분에 자극 밑의 전류 방향이 늘 같아 토크가 한쪽으로 유지된다. 전류나 자속 하나만 뒤집으면 반대로 돈다 */
export default function MotorForce() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(SPIN_TIME, host);
  const { step, p, change, guide } = useGuided(STEPS);
  const now = useTime(clock);
  const T = Math.round(netTorque(turned(now, p), p) * 100) / 100;
  return (
    <FigFrame title="전기자가 받는 힘" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.74} label="N극과 S극 사이의 전기자 도체에 전류의 방향 표시와 힘 화살표를 그린 3D 그림" />
          <div className="fig-body">
            <p className="legend-row"><span><i style={{ background: 'var(--flow)' }} />전류</span><span><i style={{ background: 'var(--ph-b)' }} />자속</span><span><i style={{ background: 'var(--force)' }} />힘</span></p>
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="전기자가 돈 각" />
            <div className="chips" role="group" aria-label="전원과 계자 뒤집기">
              <button type="button" aria-pressed={p.supply < 0} onClick={() => change({ supply: p.supply > 0 ? -1 : 1 })}>전류 뒤집기</button>
              <button type="button" aria-pressed={p.field < 0} onClick={() => change({ field: p.field > 0 ? -1 : 1 })}>자속 뒤집기</button>
            </div>
            <p className="fig-note">합한 토크: {Math.abs(T) < 0.005 ? '0' : `${T > 0 ? '시계 반대' : '시계'} 방향 ${Math.abs(T).toFixed(2)}`} (처음 자리의 크기가 1)</p>
            <Guide {...guide} />
          </div>
        </>
      )}
    </FigFrame>
  );
}
