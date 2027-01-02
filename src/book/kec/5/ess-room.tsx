import { useMemo } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { Place } from './ess.math';

const scene = () => import('./ess-room.scene');
const PLACES = [{ value: 'own', label: '전용건물' }, { value: 'annex', label: '건물의 부속공간' }] as const;
type P = { place: Place; part: 'all' | 'gap' | 'air' | 'base' };
const STEPS: { title: string; text: string; p: P; view: { az: number; el: number; dist: number; target: [number, number, number] } }[] = [
  { title: '전지만 따로 둔 방', text: '이차전지는 **이차전지실**에, 전력변환장치는 벽 너머에 둔다.', p: { place: 'own', part: 'all' }, view: { az: -24, el: 32, dist: 14, target: [0.3, 0.9, 0] } },
  { title: '벽과의 간격', text: '전용건물에서는 이차전지를 벽면에서 **1 m 이상** 띄운다. 위에서 내려다보며 사방을 보자.', p: { place: 'own', part: 'gap' }, view: { az: -8, el: 66, dist: 13.5, target: [0.1, 0.4, 0] } },
  { title: '가스를 빼고 지켜본다', text: '제조사 기준 이상의 가스·압력에 의한 폭발을 막는 **급속공기배출장치**를 둔다. CCTV는 안팎에, 수동 비상정지는 빨리 닿는 곳에 둔다.', p: { place: 'own', part: 'air' }, view: { az: 22, el: 26, dist: 14, target: [0.3, 1.1, 0] } },
  { title: '바닥을 높인다', text: '지상에서는 전지, 전력변환장치, 배전반을 지표면에서 **0.3 m 이상**(염전·간척지 등 **0.6 m 이상**) 높인다.', p: { place: 'own', part: 'base' }, view: { az: -12, el: 8, dist: 14.5, target: [-0.3, 1.0, 0] } },
];

/** 전지는 다른 설비와 갈라 놓은 방에 두고 벽과 랙 사이를 띄우며, 가스를 빼는 길과 감시 장치를 갖춘다 */
export default function EssRoom() {
  const { step, p, change, guide } = useGuided(STEPS);
  const params = useMemo(() => ({ place: p.place, part: p.part }), [p.place, p.part]);
  return (
    <FigFrame title="이차전지실">
      {(big) => (
        <>
          <Stage scene={scene} params={params} view={guide.own ? STEPS[1].view : step.view} big={big} aspect={0.82} label="벽과 바닥, 천장으로 둘러싼 이차전지실에 이차전지 랙 두 개가 벽에서 떨어져 서 있고, 오른쪽 벽 너머에 전력변환장치가 있는 3D 그림" />
          <div className="fig-body">
            <Guide {...guide} />
            <Seg label="시설장소" options={PLACES} value={p.place} onChange={(place) => change({ place, part: 'gap' })} />
            <p className="fig-note" style={{ minHeight: '8.5em' }}>
              {p.place === 'own' ? '전용건물: 이차전지와 벽 1 m 이상(512.1.5). 랙 사이의 값은 따로 없다.' : '부속공간: 랙 사이 1 m, 벽은 앞 1 m, 옆·뒤 0.8 m 이상(512.1.6). 옥상에는 둘 수 없다.'}
              {' '}20 kWh 초과 리튬·나트륨의 규정이다. 랙의 크기와 방의 모양, 장치의 자리는 그림의 보기이고 벽은 속이 비치게 그렸다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
