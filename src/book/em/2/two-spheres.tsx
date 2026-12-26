import { useRef } from 'react';
import { Stage } from '../../../stage/Stage';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { TwoSpheresParams } from './two-spheres.scene';

const scene = () => import('./two-spheres.scene');
const GAPS = [{ value: 1, label: '중심 사이 1 m' }, { value: 2, label: '중심 사이 2 m' }] as const;
const FRONT = { az: 0, el: 14, dist: 10.5 };
const SIDE = { az: 30, el: 24, dist: 10.5 };
const WIDE = { az: 0, el: 14, dist: 13 };

const STEPS: { title: string; text: string; p: TwoSpheresParams; view: typeof FRONT }[] = [
  { title: '①에만 1 nC', p: { q1: 1, q2: 0, d: 1 }, view: FRONT, text: '②는 전하가 0인데 전위가 올랐다. 겉면에는 가까운 쪽에 −, 먼 쪽에 +가 나뉘어 있다. 이 V₂를 기억하자.' },
  { title: '②에만 1 nC', p: { q1: 0, q2: 1, d: 1 }, view: FRONT, text: '이번에는 ①의 전위가 올랐다. 앞 장면의 V₂와 같은 값이다. 두 구의 크기가 달라도 P₁₂ = P₂₁이다.' },
  { title: '둘 다 1 nC', p: { q1: 1, q2: 1, d: 1 }, view: SIDE, text: '전위는 앞 두 장면의 값을 더한 것이다. 같은 부호라 마주 보는 곳의 전하가 옅어진다.' },
  { title: '+1 nC와 −1 nC', p: { q1: 1, q2: -1, d: 1 }, view: SIDE, text: '②의 몫은 빼는 셈이 된다. 전하가 마주 보는 쪽으로 몰리고, 선이 ①에서 ②로 건너간다.' },
  { title: '멀리 떼면', p: { q1: 1, q2: 0, d: 2 }, view: WIDE, text: '거리를 두 배로 하면 V₂가 절반쯤이 된다. 제 전위 V₁은 거의 그대로다.' },
];

/** 한 구에만 전하를 주어도 다른 구의 전위가 따라 오르고, 거꾸로 해도 같은 만큼 오른다 */
export default function TwoSpheres() {
  const host = useRef<HTMLElement>(null);
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="두 도체구의 전위" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.8} label="크기가 다른 두 도체구의 3D 그림. 겉면의 색은 전하밀도이고 전기력선과 두 구의 전위를 보인다" />
          <div className="fig-body">
            <Guide {...guide} />
            <details className="fig-more">
              <summary>직접 바꿔 보기</summary>
              <Slider label="①의 전하" min={-1} max={1} step={0.5} value={p.q1} onChange={(q1) => change({ q1 })} format={(v) => `${minus(v)} nC`} />
              <Slider label="②의 전하" min={-1} max={1} step={0.5} value={p.q2} onChange={(q2) => change({ q2 })} format={(v) => `${minus(v)} nC`} />
              <Seg label="거리" options={GAPS} value={p.d} onChange={(d) => change({ d })} />
            </details>
            <p className="legend-row"><span><i style={{ background: 'var(--pole-n)' }} />+전하</span><span><i style={{ background: 'var(--pole-s)' }} />−전하</span><span>색이 짙을수록 많이 몰렸다</span></p>
            <p className="fig-note">왼쪽의 큰 구가 ①(반지름 0.3 m), 오른쪽이 ②(0.2 m)다. 선 하나는 같은 양의 전속이고, 가닥 수는 반올림했다. 선은 일정한 거리에서 끊어 그렸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
