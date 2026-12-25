import { useRef } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { CapacitorShape } from './capacitance.math';

const scene = () => import('./capacitor-shapes.scene');
const SHAPES = [{ value: 'plates', label: '평행판' }, { value: 'spheres', label: '동심구' }, { value: 'coax', label: '동축' }, { value: 'wires', label: '두 전선' }] as const;
const SIDE = { az: 22, el: 18, dist: 11 };
const BALL = { az: 14, el: 14, dist: 10.5 };
const TUBE = { az: 34, el: 18, dist: 11.5 };
const PAIR = { az: 28, el: 24, dist: 12 };

const STEPS: { title: string; text: string; p: { shape: CapacitorShape }; view: typeof SIDE }[] = [
  { title: '평행판', p: { shape: 'plates' }, view: SIDE, text: '선이 나란하고 간격이 고르다. 전계가 어디서나 같아 전위차는 E × d 다.' },
  { title: '동심구', p: { shape: 'spheres' }, view: BALL, text: '선이 사방으로 벌어진다. 전계는 거리의 제곱에 반비례하고, 안구 가까이에서 전위가 가장 가파르게 떨어진다.' },
  { title: '동축 원통', p: { shape: 'coax' }, view: TUBE, text: '선이 단면 안에서만 벌어진다. 전계는 거리에 반비례하고, 전위차에는 자연로그가 나온다.' },
  { title: '평행 두 전선', p: { shape: 'wires' }, view: PAIR, text: '선이 +전선에서 −전선으로 휘어 건너간다. 두 전선을 잇는 선 위에서 두 전하의 전계를 더해 적분한다.' },
];

/** 전기력선이 퍼지는 꼴이 전위차의 식을 정하고, 그것이 정전용량의 식을 정한다 */
export default function CapacitorShapes() {
  const host = useRef<HTMLElement>(null);
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="네 가지 콘덴서" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.82} label="평행판, 동심구, 동축 원통, 평행 두 전선의 전극과 전기력선을 보이는 3D 그림" />
          <div className="fig-body">
            <Guide {...guide} />
            <Seg label="모양" options={SHAPES} value={p.shape} onChange={(shape) => change({ shape })} />
            <p className="legend-row"><span><i style={{ background: 'var(--pole-n)' }} />+전극</span><span><i style={{ background: 'var(--pole-s)' }} />−전극</span><span><i style={{ background: 'var(--ph-a)' }} />전기력선(화살표가 있는 선)</span></p>
            <p className="fig-note">{p.shape === 'plates' ? '판 가장자리에서 선이 밖으로 휘는 것은 빼고 그렸다.' : p.shape === 'wires' ? '단면 세 곳만 그렸다. 전선은 실제보다 훨씬 굵게, 간격은 좁게 그렸다.' : '바깥 전극은 뒤쪽 반만 남겼다.'}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
