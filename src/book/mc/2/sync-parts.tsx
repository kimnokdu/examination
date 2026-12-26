import { useMemo, useState } from 'react';
import { RichText } from '../../../components/RichText';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { EndSlider } from '../../EndSlider';
import { FigFrame } from '../../FigFrame';
import type { SyncPart, SyncPartsParams } from './sync-parts.scene';

const scene = () => import('./sync-parts.scene');
type Kind = SyncPartsParams['kind'];
const PARTS: { id: SyncPart; name: string; text: Record<Kind, string> }[] = [
  { id: 'core', name: '전기자 철심', text: { salient: '규소강판을 쌓고 안쪽에 홈을 냈다. 자극이 많아 지름이 크다. 바깥은 틀이다.', round: '규소강판을 쌓고 안쪽에 홈을 냈다. 지름이 작은 대신 축 방향으로 길다. 바깥은 틀이다.' } },
  { id: 'coil', name: '전기자 권선', text: { salient: '홈에 넣은 3상 권선이다. 여기에 기전력이 생기고, 서 있으므로 부하에 바로 잇는다.', round: '홈에 넣은 3상 권선이다. 자극이 둘뿐이라 코일의 두 변이 반대편까지 벌어진다.' } },
  { id: 'pole', name: '계자', text: { salient: '바퀴 둘레에 자극 여덟 개가 튀어나왔다. 자극마다 **계자권선**을 감아 N극과 S극이 번갈아 놓인다.', round: '둥근 강철 덩어리에 홈을 파고 **계자권선**을 넣었다. 홈이 없는 넓은 두 곳이 N극과 S극이다.' } },
  { id: 'ring', name: '슬립링', text: { salient: '브러시를 대어 도는 계자권선에 직류를 넣는다. 직류라서 고리는 둘이면 된다.', round: '브러시를 대어 도는 계자권선에 직류를 넣는다. 직류라서 고리는 둘이면 된다.' } },
];
const VIEWS: Record<Kind, [View, View]> = {
  salient: [{ az: 36, el: 16, dist: 11.5, target: [0, 0, 0.3] }, { az: 52, el: 16, dist: 15, target: [0, 0, 1.4] }],
  round: [{ az: 46, el: 16, dist: 10.5, target: [0, 0, 0.4] }, { az: 60, el: 16, dist: 15, target: [0, 0, 1.9] }],
};

/** 전기자는 서 있고 계자가 돈다. 느린 기계는 납작한 돌극형, 빠른 기계는 길쭉한 원통형이다 */
export default function SyncParts() {
  const [apart, setApart] = useState(0);
  const [kind, setKind] = useState<Kind>('salient');
  const [pick, setPick] = useState<SyncPart | null>(null);
  const p = useMemo<SyncPartsParams>(() => ({ apart, kind, pick }), [apart, kind, pick]);
  const chosen = PARTS.find((x) => x.id === pick);
  return (
    <FigFrame title="동기발전기의 구조">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={VIEWS[kind][apart > 0.5 ? 1 : 0]} big={big} aspect={0.8} label="동기발전기의 전기자와 회전계자를 떼어 보는 3D 그림" />
          <div className="fig-body">
            <Seg label="회전자 종류" options={[{ value: 'salient', label: '돌극형(8극)' }, { value: 'round', label: '원통형(2극)' }]} value={kind} onChange={setKind} />
            <EndSlider label="분해한 정도" from="조립" to="분해" value={apart} onChange={setApart} />
            <div className="chips" role="group" aria-label="부품 고르기">
              {PARTS.map((x) => <button key={x.id} type="button" aria-pressed={pick === x.id} onClick={() => setPick(pick === x.id ? null : x.id)}>{x.name}</button>)}
            </div>
            <p className="fig-note" aria-live="polite">{chosen ? <RichText text={chosen.text[kind]} /> : '부품 이름을 누르면 그 부품만 또렷하게 보인다. 두 기계의 크기는 같은 눈금이 아니다.'}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
