import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { FieldsParams } from './two-fields.scene';

const scene = () => import('./two-fields.scene');
const VIEW: View = { az: 20, el: 14, dist: 8.6 };
const FRONT: View = { az: 0, el: 0, dist: 8 };
type Step = { title: string; text: string; p: FieldsParams; view: View };
const STEPS: Step[] = [
  { title: '코일 하나의 자계', view: VIEW, p: { halves: false, rotor: false, n: 0 }, text: '점은 앞으로 나오는 전류, ×는 들어가는 전류다. 전류가 바뀌면 굵은 화살표가 **가로축 위에서만** 길어졌다 줄었다 하며 뒤집힌다. 교번자계다.' },
  { title: '반 크기 둘로 나눈다', view: FRONT, p: { halves: true, rotor: false, n: 0 }, text: '길이가 반인 두 화살표가 **서로 반대로** 돈다. 둘을 더하면 위아래 성분은 지워지고 가로 성분만 남는다. 그 합이 언제나 굵은 화살표와 같다.' },
  { title: '멈춘 회전자', view: FRONT, p: { halves: true, rotor: true, n: 0 }, text: '두 회전자계가 회전자를 서로 반대쪽으로 끈다. 위쪽에서 왼쪽으로 미는 힘과 오른쪽으로 미는 힘의 크기가 같다. 그래서 회전자는 **웅웅거리기만 하고 돌지 않는다.**' },
  { title: '손으로 밀어 주면', view: FRONT, p: { halves: true, rotor: true, n: 0.6 }, text: '시계 반대쪽으로 동기속도의 0.6배까지 돌려 놓았다. 같은 쪽으로 도는 자계의 힘이 커지고 반대쪽의 힘이 줄었다. 이제 **민 쪽으로 스스로** 더 빨라진다.' },
];

/** 교번자계는 서로 반대로 도는 반 크기의 두 회전자계와 같고, 멈춘 회전자에서는 두 힘이 비긴다 */
export default function TwoFields() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const { step, p, guide } = useGuided(STEPS);
  return (
    <FigFrame title="교번자계와 두 회전자계" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.78} label="단상 권선이 만드는 교번자계를 서로 반대로 도는 두 회전자계로 나누어 보인 3D 그림" />
          <div className="fig-body">
            <p className="legend-row"><span><i style={{ background: 'var(--text)' }} />굵은 것: 교번자계</span>{p.halves && <><span><i style={{ background: 'var(--ph-b)' }} />시계 반대로</span><span><i style={{ background: 'var(--ph-c)' }} />시계 방향으로(가는 것)</span></>}{p.rotor && <span><i style={{ background: 'var(--force)' }} />미는 힘</span>}</p>
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="전류의 위상 ωt" />
            <Guide {...guide} />
            <p className="fig-note">{p.halves && '0°와 180°에서는 길이가 같은 두 화살표가 겹친다. '}가운데의 화살표는 고정자 전류가 만드는 2극 자계다. 힘은 한 주기의 평균을 나타내고, 회전은 실제보다 약 360배 느리다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
