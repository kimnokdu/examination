import { useMemo } from 'react';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { MagShieldParams } from './mag-shield.scene';
import { percent, solve, type Shape } from './shield-shell.math';

const scene = () => import('./mag-shield.scene');
const ABOVE: View = { az: 0, el: 54, dist: 11.6 };
const TURNED: View = { az: 28, el: 38, dist: 11.8 };
const MUS = [1, 10, 100, 1000].map((v) => ({ value: v, label: `μs=${v}` }));
const SHAPES: { value: Shape; label: string }[] = [{ value: 'thin', label: '얇은 통' }, { value: 'thick', label: '두꺼운 통' }, { value: 'double', label: '두 겹' }];
const STEPS: { title: string; text: string; p: MagShieldParams; view: View }[] = [
  { title: '통이 없는 것과 같다', view: ABOVE, p: { mus: 1, shape: 'thick' }, text: '비투자율이 1이면 자속은 통을 모르고 곧게 지난다. 속의 자계는 바깥과 **같다**.' },
  { title: '자속이 돌아간다', view: ABOVE, p: { mus: 100, shape: 'thick' }, text: '비투자율이 100이면 자속이 철 속으로 몰려 **벽을 따라 돌아간다**. 속에는 조금만 남는다.' },
  { title: '얇으면 덜 막는다', view: TURNED, p: { mus: 100, shape: 'thin' }, text: '벽이 얇으면 자속이 지날 길이 좁아 속으로 더 샌다.' },
  { title: '나누어 두 겹', view: ABOVE, p: { mus: 1000, shape: 'double' }, text: '비투자율이 크면 얇은 두 겹이 두꺼운 한 겹보다 잘 막는다. 첫 겹이 남긴 것을 둘째 겹이 또 줄인다.' },
];

/** 투자율이 큰 통은 자속을 벽으로 돌려 속의 자계를 줄일 뿐, 0 으로 만들지는 못한다 */
export default function MagShield() {
  const { step, p, change, guide } = useGuided(STEPS);
  const params = useMemo(() => ({ mus: p.mus, shape: p.shape }), [p.mus, p.shape]);
  const { ratio } = solve(p.shape, p.mus);
  return (
    <FigFrame title="자기차폐 통">
      {(big) => (
        <>
          <Stage scene={scene} params={params} view={step.view} big={big} aspect={0.82} label="평등 자계 속에 세운 속이 빈 철 통의 3D 그림. 자속선이 벽을 따라 돌아 속을 비켜 간다" />
          <div className="fig-body">
            <Seg label="비투자율" options={MUS} value={p.mus} onChange={(mus) => change({ mus })} />
            <Seg label="통의 벽" options={SHAPES} value={p.shape} onChange={(shape) => change({ shape })} />
            <p className="legend-row"><span>속의 자계는 바깥의 <output>{percent(ratio)}</output></span></p>
            <Guide {...guide} />
            <p className="fig-note">아주 긴 원통의 한 토막이고, 선은 윗면 높이의 자속선이다. 바깥 반지름은 셋 다 같고, 두 겹의 철은 두꺼운 통의 절반이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
