import { useRef } from 'react';
import { Stage } from '../../../stage/Stage';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { pulled } from './energy.math';
import type { PullParams } from './plate-pull.scene';

const scene = () => import('./plate-pull.scene');
const VIEW = { az: 20, el: 14, dist: 13.6, target: [0, -0.15, 0] as [number, number, number] };
const STEPS: { title: string; text: string; p: PullParams }[] = [
  { title: '서로 당긴다', p: { s: 1, k: 1 }, text: '+판과 −판은 서로 당긴다. 굵은 화살표 둘이 그 힘이다. 옅게 칠한 곳이 전계가 차 있는 곳이다.' },
  { title: '벌려 놓는다', p: { s: 1, k: 3 }, text: '전원을 뗀 채 간격을 3배로 벌렸다. 전계도 힘도 그대로인데 전계가 차 있는 부피가 3배다. 에너지가 3배가 되었다.' },
  { title: '전하를 2배로', p: { s: 2, k: 1 }, text: '전하를 2배로 하면 선도 2배다. 힘은 2배가 아니라 4배다. 전계가 2배이고, 끌리는 전하도 2배이기 때문이다. 에너지도 4배다.' },
  { title: '둘 다 바꾼다', p: { s: 2, k: 3 }, text: '전하 2배에 간격 3배다. 힘은 전하만 따라 4배 그대로다. 에너지는 빽빽함 4배에 부피 3배를 곱해 12배다.' },
];

/** 당기는 힘은 간격이 아니라 전하밀도의 제곱으로 정해지고, 벌리는 일은 새로 생긴 전계의 에너지가 된다 */
export default function PlatePull() {
  const host = useRef<HTMLElement>(null);
  const { p, change, guide } = useGuided(STEPS);
  const v = pulled(p.s, p.k);
  return (
    <FigFrame title="극판을 당기는 힘" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={VIEW} big={big} aspect={0.96} label="마주 선 두 판의 전하, 사이의 전기력선, 두 판이 서로 당기는 힘의 화살표" />
          <div className="fig-body">
            <Guide {...guide} />
            <Slider label="판의 전하" min={1} max={2} step={0.5} value={p.s} onChange={(s) => change({ s })} format={(x) => `${x}배`} />
            <Slider label="간격 d" min={1} max={3} step={0.5} value={p.k} onChange={(k) => change({ k })} format={(x) => `${x}배`} />
            <p className="legend-row"><span><i style={{ background: 'var(--pole-n)' }} />+전하</span><span><i style={{ background: 'var(--pole-s)' }} />−전하</span><span><i style={{ background: 'var(--force)' }} />힘</span></p>
            <p className="fig-note">전원은 뗀 상태다. 전기력선 {v.lines}가닥, 힘 {v.force}배, 저장 에너지 {v.energy}배(처음을 1배로). 간격은 크게 키워 그렸고 가장자리의 휘어짐은 뺐다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
