import { useMemo, useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Waves } from '../../../motion/Waves';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { brushEmf, coilEmf, TURN } from './dc-emf.math';
import type { LoopParams } from './loop-commutator.scene';

const scene = () => import('./loop-commutator.scene');
const NEAR: View = { az: 30, el: 22, dist: 8.9, target: [0.1, 0, 0.35] };
const TIP: View = { az: 14, el: 20, dist: 8.4, target: [0, -0.55, 1] };
type Step = { title: string; text: string; p: LoopParams; view: View };
const STEPS: Step[] = [
  { title: '도체가 자속을 자른다', view: NEAR, p: { kind: 'rings', show: { way: true, emf: true, load: false } },
    text: '코일이 돌면 두 도체는 서로 반대쪽으로 움직인다. 그래서 기전력도 한쪽은 앞으로, 다른 쪽은 뒤로 향해 **코일을 한 바퀴 도는 한 방향으로 더해진다.**' },
  { title: '슬립링으로 꺼내면 교류', view: TIP, p: { kind: 'rings', show: { way: false, emf: false, load: true } },
    text: '도체마다 고리를 하나씩 단다. N극 쪽 브러시는 늘 도체 1의 고리에 닿는다. 도체 1이 N극과 S극을 번갈아 지나므로 부하의 전류도 **반 바퀴마다 뒤집힌다.**' },
  { title: '정류자로 꺼내면 직류', view: TIP, p: { kind: 'commutator', show: { way: false, emf: false, load: true } },
    text: '고리를 둘로 쪼갠다. 도체가 맨 위와 맨 아래를 지나는 순간 브러시에 닿는 조각이 바뀐다. N극 쪽 브러시는 **늘 N극 앞의 도체**에 이어져 부하의 전류는 한쪽으로만 흐른다.' },
];

/** 정류자는 코일 속의 교류를 바꾸지 않고, 브러시가 닿는 도체를 바꾸어 바깥에서만 직류로 만든다 */
export default function LoopCommutator() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(TURN, host);
  const { step, p, change, guide } = useGuided(STEPS);
  const waves = useMemo(() => [
    { label: '코일의 기전력', color: 'var(--accent)', f: coilEmf, dash: true },
    { label: '브러시 사이의 전압', color: 'var(--text)', f: (wt: number) => brushEmf(wt, p.kind), off: !p.show.load },
  ], [p.kind, p.show.load]);
  return (
    <FigFrame title="코일 하나와 정류자" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.74} label="N극과 S극 사이에서 도는 코일, 그 끝의 정류자와 브러시, 바깥 회로를 보여 주는 3D 그림" />
          <div className="fig-body">
            <p className="legend-row"><span><i style={{ background: 'var(--m-copper)' }} />도체 1</span><span><i style={{ background: 'var(--m-iron)' }} />도체 2</span>
              {p.show.way && <span><i style={{ background: 'var(--ph-c)' }} />속도</span>}{p.show.emf && <span><i style={{ background: 'var(--flow)' }} />기전력</span>}
              {p.show.load && <span><i style={{ background: 'var(--flow)' }} />전류</span>}<span><i style={{ background: 'var(--ph-b)' }} />자계</span></p>
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="코일이 돈 각" />
            <Waves clock={clock} waves={waves} height={104} label="코일의 기전력과 브러시 사이의 전압" />
            <Guide {...guide} />
            {p.show.load && <Seg label="꺼내는 방법" options={[{ value: 'rings', label: '슬립링' }, { value: 'commutator', label: '정류자' }]} value={p.kind} onChange={(kind) => change({ kind })} />}
          </div>
        </>
      )}
    </FigFrame>
  );
}
