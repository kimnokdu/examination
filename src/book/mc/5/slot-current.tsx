import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { SlotParams } from './slot-current.scene';
import { deepFactors, F1, innerShare, S_RATED, SLOT_NAME, type Slot } from './special-cage.math';

const scene = () => import('./slot-current.scene');
const VIEW: View = { az: -48, el: 14, dist: 8.6, target: [0, -1.4, 0.3] };
const NEAR: View = { az: -16, el: 8, dist: 8, target: [0, -1.4, 0.3] };
const SIDE: View = { az: -38, el: 10, dist: 8, target: [0, -1.4, 0.3] };
type Step = { title: string; text: string; p: SlotParams; view: View };
const STEPS: Step[] = [
  { title: '운전할 때: 고르게 흐른다', view: VIEW, p: { kind: 'deep', slip: S_RATED, flux: false }, text: '회전자의 깊은 홈 하나를 크게 키웠다. 슬립이 0.03이면 회전자의 주파수는 1.8 Hz다. 직류나 다름없어 전류가 막대 **전체에 고르게** 흐른다.' },
  { title: '기동할 때: 위로 몰린다', view: VIEW, p: { kind: 'deep', slip: 1, flux: false }, text: '멈춰 있으면 회전자도 60 Hz다. 같은 크기의 전류가 **위쪽의 얇은 층**으로 몰린다. 쓰는 단면이 줄어 저항이 커진다.' },
  { title: '아래쪽은 누설자속에 막힌다', view: NEAR, p: { kind: 'deep', slip: S_RATED, flux: true }, text: '가는 선은 막대의 전류가 만든, 홈을 건너는 누설자속이다. 바닥 쪽의 전류는 **모든 선**에 둘러싸이고 꼭대기 쪽은 거의 둘러싸이지 않는다. 주파수가 높으면 바닥 쪽이 크게 막힌다.' },
  { title: '2중 농형: 기동할 때', view: SIDE, p: { kind: 'double', slip: 1, flux: true }, text: '막대를 둘로 나누고 그 사이를 좁은 틈으로 이었다. 안쪽 막대는 누설자속에 많이 둘러싸여 기동할 때 막힌다. 저항이 큰 **바깥 농형**은 단면이 작아서 전류밀도가 안쪽의 약 3배다.' },
  { title: '2중 농형: 운전할 때', view: SIDE, p: { kind: 'double', slip: S_RATED, flux: true }, text: '슬립이 작으면 막는 힘이 거의 사라지고 저항만 남는다. 전류는 저항이 작고 굵은 **안쪽 농형**으로 옮겨 간다.' },
];

/** 회전자 주파수가 높을 때만 전류가 저항이 큰 위쪽으로 몰린다 */
export default function SlotCurrent() {
  const { step, p, change, guide } = useGuided(STEPS);
  const inner = Math.round(100 * innerShare(p.slip));
  const note = p.kind === 'plain' ? '얕은 막대는 슬립이 바뀌어도 거의 고르게 흐른다.'
    : p.kind === 'deep' ? `이 막대의 저항은 직류일 때의 ${deepFactors(p.slip).kr.toFixed(1)}배다.`
    : `두 농형이 나르는 전류의 비는 바깥 ${100 - inner} 대 안쪽 ${inner}이다.`;
  return (
    <FigFrame title="홈의 모양과 회전자의 전류">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.8} label="회전자의 홈 하나를 키워 막대의 높이마다 전류밀도를 화살표로 나타낸 3D 그림" />
          <div className="fig-body">
            <p className="fig-note" style={{ minHeight: 0 }} aria-live="polite">{`슬립 ${p.slip.toFixed(2)}, 회전자 주파수 ${(F1 * p.slip).toFixed(1)} Hz. ${note}`}</p>
            <Guide {...guide} />
            <details className="fig-more">
              <summary>직접 바꿔 보기</summary>
              <Seg label="홈의 모양" options={(['plain', 'deep', 'double'] as Slot[]).map((value) => ({ value, label: SLOT_NAME[value] }))} value={p.kind} onChange={(kind) => change({ kind })} />
              <Slider label="슬립 s" min={0.03} max={1} step={0.01} value={p.slip} onChange={(slip) => change({ slip })} format={(v) => v.toFixed(2)} />
              <Seg label="누설자속" options={[{ value: false, label: '전류만' }, { value: true, label: '누설자속도' }]} value={p.flux} onChange={(flux) => change({ flux })} />
            </details>
            <p className="fig-note">화살표의 길이는 그 높이의 전류밀도다. 홈 전체의 전류가 같다고 놓고 견주었다. 깊은 막대는 높이 34 mm의 구리로 셈했다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
