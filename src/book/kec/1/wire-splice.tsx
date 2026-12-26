import { useRef } from 'react';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { SpliceParams } from './splice.scene';

const scene = () => import('./splice.scene');
const view = (az: number, el: number, dist: number): View => ({ az, el, dist, target: [0, 0, 0] });
const WHOLE = view(16, 20, 9);
const NEAR = view(24, 24, 7.5);
const STEPS: { title: string; text: string; p: SpliceParams; view: View }[] = [
  { title: '잇기 전', text: '회색 피복(L3)의 절연전선 두 가닥이다. 이은 자리는 저항이 늘지 않고, 튼튼하고, 절연되어야 한다.', p: { q: 0, inside: false }, view: WHOLE },
  { title: '피복 벗기기', text: '접속관이 물 만큼 피복을 벗긴다. 심선에 흠이 나면 그 자리가 끊어지기 쉽다.', p: { q: 1, inside: false }, view: WHOLE },
  { title: '접속관에 끼우기', text: '두 심선을 **접속관**의 양쪽에서 끼워 끝을 맞댄다. 관을 비치게 그렸다.', p: { q: 2, inside: true }, view: NEAR },
  { title: '눌러 붙이기', text: '관을 눌러 심선에 밀착시킨다. 닿는 면이 넓고 단단해야 **저항**이 늘지 않고, 당겨도 빠지지 않는다.', p: { q: 3, inside: true }, view: NEAR },
  { title: '절연하기', text: '원래 피복과 **동등 이상의 절연성능**이 있는 것으로 덮는다. 양쪽 피복에 겹치게 감는다.', p: { q: 4, inside: false }, view: WHOLE },
  { title: '조건이 지켜지는 자리', text: '저항과 세기는 안쪽의 눌러 붙인 자리에서, 절연은 겉의 덮개에서 지킨다.', p: { q: 4, inside: true }, view: NEAR },
];

/** 벗기고 끼우고 누르고 덮는 차례마다 접속의 조건 하나가 지켜진다 */
export default function WireSplice() {
  const host = useRef<HTMLElement>(null);
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="접속관으로 두 전선을 잇는다" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.7} label="두 절연전선의 피복을 벗겨 접속관에 끼우고, 눌러 붙인 뒤 절연 테이프로 덮는 3D 그림" />
          <div className="fig-body">
            <Guide {...guide} />
            <Seg label="겉과 속" options={[{ value: false, label: '겉모습' }, { value: true, label: '속 비쳐 보기' }]} value={p.inside} onChange={(inside) => change({ inside })} />
            <Slider label="작업" min={0} max={4} step={0.1} value={p.q} onChange={(q) => change({ q })} format={(q) => `${Math.round(q * 25)}%`} />
            <p className="fig-note">굵기를 키워 그렸다. 덮는 방법은 테이프 말고 절연 접속기를 써도 된다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
