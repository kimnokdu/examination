import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { Method } from './wiring.math';

const scene = () => import('./wiring-sections.scene');
const VIEW: View = { az: 28, el: 18, dist: 12, target: [0.35, 0, 0] };
const END: View = { az: 62, el: 16, dist: 12, target: [0.9, 0, 0] };

const STEPS: { title: string; p: { method: Method }; view: View; text: string }[] = [
  { title: '합성수지관', p: { method: 'pvc' }, view: VIEW, text: '새들 사이는 **1.5 m 이하**다. 관 안에는 접속점을 두지 않는다. 관의 두께는 원칙으로 **2 mm 이상**이다.' },
  { title: '금속관', p: { method: 'metal' }, view: END, text: '관의 두께는 콘크리트에 묻으면 **1.2 mm 이상**, 그 밖은 **1 mm 이상**이 원칙이다. KEC는 지지점 거리를 수치로 정하지 않았다.' },
  { title: '합성수지몰드', p: { method: 'mold' }, view: END, text: '홈에 전선을 넣고 뚜껑을 덮는다. 홈의 폭과 깊이는 **35 mm 이하**, 두께는 **2 mm 이상**이 원칙이다. 지지점 거리는 KEC에 수치가 없다.' },
  { title: '금속덕트', p: { method: 'duct' }, view: END, text: '지지점 사이는 **3 m 이하**(조건을 갖춘 수직 부분은 6 m)다. 전선 단면적의 합은 안쪽 단면적의 **20 %** 이하다.' },
  { title: '케이블', p: { method: 'cable' }, view: VIEW, text: '조영재의 아랫면이나 옆면에 붙이면 **2 m 이하**(캡타이어케이블 1 m)마다 지지한다. 외장이 전선을 지킨다.' },
  { title: '애자', p: { method: 'insulator' }, view: VIEW, text: '전선을 드러낸 채 애자로 띄운다. 전선끼리 **0.06 m 이상**, 윗면이나 옆면을 따라가면 **2 m 이하**마다 지지한다.' },
  { title: '케이블트레이', p: { method: 'tray' }, view: END, text: '사다리 같은 받침에 케이블을 **한 층**으로 놓는다. 트레이의 안전율은 **1.5 이상**이다.' },
];

/** 공사 방법마다 전선을 무엇이 감싸고 얼마마다 붙드는지를 같은 길이 위에서 견준다 */
export default function WiringSections() {
  const { step, p, guide } = useGuided(STEPS);
  return (
    <FigFrame title="공사 방법별 속과 지지">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.8} label={`${step.title} 공사의 속과 지지점`} />
          <div className="fig-body">
            <Guide {...guide} />
            <p className="fig-note">수치가 있는 공사는 지지점 사이의 길이가 같은 비율이고, 수치가 없는 공사의 지지점은 보기로 놓았다. 관과 덕트의 굵기는 키웠고, 속이 보이게 비치게 그렸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
