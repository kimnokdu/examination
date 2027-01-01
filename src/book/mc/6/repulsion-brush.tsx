import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { minus } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { rotorCurrent, torqueI } from './repulsion.math';

const scene = () => import('./repulsion-brush.scene');
const VIEW: View = { az: 14, el: 10, dist: 9.8, target: [0, 0, 0.4] };
const STEPS = [
  { title: '축이 나란하면 단락변압기', view: VIEW, p: { a: 0 }, text: '브러시 축이 고정자 권선의 축(점선)과 나란하다. 회전자 전류는 가장 크지만 같은 극끼리 **정면으로** 밀어 돌리는 힘이 없다.' },
  { title: '직각이면 전류가 없다', view: VIEW, p: { a: 90 }, text: '고정자의 자속이 브러시 사이의 권선과 쇄교하지 않는다. 회전자 전류가 0이라 극도 토크도 없다.' },
  { title: '비스듬하면 밀려 돈다', view: VIEW, p: { a: 30 }, text: '회전자의 극이 고정자의 **같은 극에서 비켜** 섰다. 반발력이 둘레를 따라 밀어 브러시를 옮긴 쪽으로 돈다.' },
  { title: '반대로 옮기면 거꾸로 돈다', view: VIEW, p: { a: -30 }, text: '브러시를 반대쪽으로 옮겼다. 힘의 방향도 뒤집힌다. 전원의 선을 바꿀 필요가 없다.' },
];
const s = makeScale({ x0: 34, x1: 346, y0: 22, y1: 96 }, [-90, 90], [-1, 1]);

/** 토크는 브러시 축이 고정자 축에서 비켜 선 각으로 정해진다: 0°와 90°에서 0, 옮긴 쪽으로 돈다 */
export default function RepulsionBrush() {
  const { step, p, change, guide } = useGuided(STEPS);
  const T = torqueI(p.a);
  return (
    <FigFrame title="브러시 각과 반발 토크">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.64} label="고정자 권선의 축과 단락한 브러시의 축, 고정자와 회전자의 극을 그린 3D 그림" />
          <div className="fig-body">
            <p className="legend-row"><span><i style={{ background: 'var(--force)' }} />토크<output>{minus(T.toFixed(2).replace('-0.00', '0.00'))}</output></span><span><i className="dash" style={{ background: 'var(--flow)' }} />회전자 전류<output>{rotorCurrent(p.a).toFixed(2)}</output></span></p>
            <svg className="viz-svg" viewBox="0 0 360 128" role="img" aria-label="브러시 각에 따른 토크와 회전자 전류">
              <Axes s={s} xTicks={[-90, -45, 0, 45, 90]} yTicks={[-1, 0, 1]} xLabel="브러시 각 α(°)" yLabel="최댓값 = 1" />
              <path d={s.path(rotorCurrent)} fill="none" stroke="var(--flow)" strokeWidth={1.8} strokeDasharray="5 4" />
              <path d={s.path(torqueI)} fill="none" stroke="var(--force)" strokeWidth={2.4} />
              <circle cx={s.x(p.a)} cy={s.y(rotorCurrent(p.a))} r={4} fill="var(--flow)" stroke="var(--surface)" strokeWidth={1.5} />
              <circle cx={s.x(p.a)} cy={s.y(T)} r={4.5} fill="var(--force)" stroke="var(--surface)" strokeWidth={1.5} />
            </svg>
            <Slider label="브러시 각 α" min={-90} max={90} step={5} value={p.a} onChange={(a) => change({ a })} format={(v) => `${minus(v)}°`} />
            <Guide {...guide} />
          </div>
        </>
      )}
    </FigFrame>
  );
}
