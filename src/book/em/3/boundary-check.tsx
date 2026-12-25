import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { BoundaryParams } from './boundary-check.scene';

const scene = () => import('./boundary-check.scene');
const FRONT: View = { az: 14, el: 12, dist: 11 };
const SLANT: View = { az: 30, el: 24, dist: 11 };
const STEPS: { title: string; text: string; view: View; p: BoundaryParams }[] = [
  { title: '전계가 꺾인다', view: FRONT, p: { show: 'field' },
    text: '1쪽의 전계가 경계를 지나며 법선에서 **더 멀어지고** 길이가 짧아졌다. 2쪽의 유전율이 3배다. 왜 이렇게 되는지 두 가지로 따져 본다.' },
  { title: '가는 고리를 한 바퀴', view: SLANT, p: { show: 'loop' },
    text: '경계를 가로지르는 네모 길을 따라 +1 C을 한 바퀴 옮긴다. 정전계에서는 제자리로 돌아오면 **일의 합이 0**이다.' },
  { title: '고리를 납작하게', view: FRONT, p: { show: 'tangent' },
    text: '옆변을 0으로 줄이면 위아래의 일만 남는다. 둘이 지워지려면 **접선 성분이 같아야** 한다. 경계 위아래의 두 화살표는 길이가 같다.' },
  { title: '납작한 통', view: SLANT, p: { show: 'box' },
    text: '이번에는 경계를 사이에 둔 통으로 전속을 센다. 경계에 진전하가 없으면 **들어간 만큼 나온다.** 화살표는 전속밀도다.' },
  { title: '통의 두 밑면', view: FRONT, p: { show: 'normal' },
    text: '통이 납작하면 옆으로 새는 전속이 없다. 윗면으로 드는 양과 아랫면으로 나는 양이 같으니 **법선 성분이 같다.** 두 화살표는 길이가 같다.' },
];

/** 고리에서는 접선의 E 가, 통에서는 법선의 D 가 경계를 그대로 지난다 */
export default function BoundaryCheck() {
  const { step, p, guide } = useGuided(STEPS);
  return (
    <FigFrame title="경계면에서 이어지는 것">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.8} label="두 유전체의 경계면을 가로지르는 고리와 통, 그 둘레의 전계와 전속밀도 3D 그림" />
          <div className="fig-body"><Guide {...guide} /></div>
        </>
      )}
    </FigFrame>
  );
}
