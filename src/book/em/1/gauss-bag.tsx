import { useMemo } from 'react';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { count, RAYS, type Shape } from './gauss-bag.math';
import type { BagParams } from './gauss-bag.scene';

const scene = () => import('./gauss-bag.scene');
const FRONT: View = { az: 8, el: 14, dist: 11.4 };
const CONE: View = { az: -12, el: 18, dist: 11.2 };
const SIDE: View = { az: 6, el: 28, dist: 11.3 };
const STEPS: { title: string; text: string; view: View; p: BagParams }[] = [
  { title: '공의 한가운데', view: FRONT, p: { shape: 'ball', s: 0, cone: false },
    text: '전하에서 전기력선 48가닥을 사방에 고르게 그렸다. 면에 찍힌 점은 가닥이 **뚫고 나간 곳**이다. 모두 한 번씩 나간다.' },
  { title: '가느다란 원뿔', view: CONE, p: { shape: 'ball', s: 0, cone: true },
    text: '원뿔이 잘라 낸 넓이는 거리가 두 배면 네 배다. 전계는 1/4이 되므로 **곱은 같다.** 이 원뿔이 벌어진 정도가 입체각이다.' },
  { title: '두꺼운 컵', view: SIDE, p: { shape: 'cup', s: 1.2, cone: false },
    text: '면을 컵 모양으로 바꾸고 전하를 벽 속에 두었다. 빈 곳을 건너간 가닥은 **다시 들어왔다가**(큰 점) 또 나간다. 빼면 한 번이다.' },
  { title: '전하를 밖으로', view: SIDE, p: { shape: 'cup', s: 2.2, cone: false },
    text: '전하가 밖에 있으면 면에 닿은 가닥은 들어온 만큼 다시 나간다. 빼면 **0**이다. 면 위에 전계가 있어도 전속의 합은 없다.' },
];

/** 면의 모양과 전하의 자리를 바꾸어도, 나간 가닥에서 들어온 가닥을 뺀 값은 안에 전하가 있는지만 따른다 */
export default function GaussBag() {
  const { step, p, change, guide } = useGuided(STEPS);
  const c = useMemo(() => count(p.shape, p.s), [p.shape, p.s]);
  return (
    <FigFrame title="닫힌 면을 지나는 전기력선 세기">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.82} label="점전하에서 나온 전기력선이 닫힌 면을 뚫고 지나가는 3D 그림" />
          <div className="fig-body">
            <p className="legend-row">
              <span><i style={{ background: 'var(--accent)' }} />나감<output>{c.out}</output></span>
              <span><i style={{ background: 'var(--ph-a)' }} />들어옴<output>{c.back}</output></span>
              <span>나감 − 들어옴<output>{c.net}</output></span>
            </p>
            <Guide {...guide} />
            <p className="fig-note">{c.inside ? `전하가 면 안에 있다. 면이 어떻게 생겼든 ${RAYS}가닥이 모두 빠져나간 셈이다.` : p.shape === 'cup' && p.s < 1 ? '컵의 빈 곳은 면의 밖이다. 들어온 가닥은 모두 다시 나가므로 합이 0이다.' : '전하가 면 밖에 있다. 들어온 가닥은 모두 다시 나가므로 합이 0이다.'}</p>
            <details className="fig-more">
              <summary>직접 바꿔 보기</summary>
              <Seg label="면의 모양" options={[{ value: 'ball', label: '공' }, { value: 'cup', label: '두꺼운 컵' }]} value={p.shape} onChange={(shape: Shape) => change({ shape })} />
              <Slider label="전하를 왼쪽으로" min={0} max={2.5} step={0.05} value={p.s} onChange={(s) => change({ s })} format={() => (c.inside ? '면 안' : '면 밖')} />
            </details>
          </div>
        </>
      )}
    </FigFrame>
  );
}
