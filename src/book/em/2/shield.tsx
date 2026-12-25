import { useRef } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { minus } from '../../../visuals/common/geom';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { Setup } from './shield.math';

const scene = () => import('./shield.scene');
const WHERE = [{ value: 'in', label: '빈 곳 안에 +Q' }, { value: 'out', label: '밖에 +Q' }] as const;
const EARTH = [{ value: false, label: '껍질을 띄움' }, { value: true, label: '껍질을 접지' }] as const;
const FRONT = { az: 8, el: 8, dist: 12.6 };
const TURNED = { az: 34, el: 22, dist: 12.6 };

const STEPS: { title: string; text: string; p: Setup; view: typeof FRONT }[] = [
  { title: '빈 곳에 +Q', p: { where: 'in', grounded: false, off: 0.5 }, view: FRONT,
    text: '선은 모두 안쪽 면에서 끝난다. 안쪽 면에는 −Q가 모이고, 그만큼 바깥 면에 +Q가 남아 밖으로 선을 낸다.' },
  { title: '밖의 선은 고르다', p: { where: 'in', grounded: false, off: -0.6 }, view: FRONT,
    text: '+Q를 반대쪽으로 옮겼다. 안의 선과 안쪽 면의 전하는 쏠리지만 바깥 면의 전하와 밖의 선은 그대로다.' },
  { title: '접지하면', p: { where: 'in', grounded: true, off: -0.6 }, view: TURNED,
    text: '바깥 면의 +Q가 땅으로 빠진다(땅에서 전자가 올라와 지운다). 밖의 전계가 0이 된다.' },
  { title: '밖에 +Q', p: { where: 'out', grounded: false, off: 0 }, view: FRONT,
    text: '가까운 쪽에 −, 먼 쪽에 +가 유도된다. 선은 도체 속을 지나지 못해 빈 곳의 전계는 0이다. 접지하지 않아도 그렇다.' },
  { title: '밖의 전하와 접지', p: { where: 'out', grounded: true, off: 0 }, view: TURNED,
    text: '먼 쪽의 +가 땅으로 빠지고 −만 남는다. 빈 곳은 여전히 0이다.' },
];

/** 속이 빈 도체는 밖의 전계가 안으로 못 들어오게 하고, 접지까지 하면 안의 전하도 밖에 알리지 못한다 */
export default function Shield() {
  const host = useRef<HTMLElement>(null);
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="속이 빈 도체와 접지" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.86} label="속이 빈 도체 공을 반으로 자른 3D 그림. 전하의 전기력선과 겉면에 유도된 전하" />
          <div className="fig-body">
            <Guide {...guide} />
            <details className="fig-more">
              <summary>직접 바꿔 보기</summary>
              <Seg label="전하의 자리" options={WHERE} value={p.where} onChange={(where) => change({ where })} />
              <Seg label="접지" options={EARTH} value={p.grounded} onChange={(grounded) => change({ grounded })} />
              {p.where === 'in' && <Slider label="안 전하의 자리" min={-0.7} max={0.7} step={0.1} value={p.off} onChange={(off) => change({ off })} format={(v) => minus(Number(v.toFixed(1)))} />}
            </details>
            <p className="legend-row"><span><i style={{ background: 'var(--pole-n)' }} />+전하</span><span><i style={{ background: 'var(--pole-s)' }} />−전하</span><span><i style={{ background: 'var(--ph-a)' }} />전기력선(화살표가 있는 선)</span></p>
            <p className="fig-note">껍질은 뒤쪽 반만 남겼다. 선 하나는 같은 양의 전속을 뜻하고, 가닥 수는 반올림했다. 접지선이 전계를 조금 흩트리는 것은 빼고 그렸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
