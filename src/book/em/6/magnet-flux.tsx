import { useMemo } from 'react';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { minus } from '../../../visuals/common/geom';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { crossings, lines, type Kind } from './flux.math';
import type { FluxParams } from './magnet-flux.scene';

const scene = () => import('./magnet-flux.scene');
const FRONT: View = { az: 12, el: 8, dist: 12 };
const TURNED: View = { az: 34, el: 22, dist: 12.4 };
const KINDS = [{ value: 'B', label: '자속선(B)' }, { value: 'H', label: '자력선(H)' }] as const;
const R = 0.75;
const STEPS: { title: string; text: string; p: FluxParams; view: View }[] = [
  { title: '고리를 이루는 자속선', view: FRONT, p: { kind: 'B', yc: -1.9 }, text: '자속선은 N극에서 나와 밖을 돌아 S극으로 들어가고, **자석 속을 지나** 다시 N극으로 간다. 끊긴 곳이 없다.' },
  { title: 'N극을 감싸 보면', view: TURNED, p: { kind: 'B', yc: 1.2 }, text: 'N극 끝만 감싸도 위와 옆으로 나간 점(공)과 아래에서 들어온 점(네모)의 수가 같다. 속에서 들어온 만큼 밖으로 나간다.' },
  { title: '자력선은 다르다', view: FRONT, p: { kind: 'H', yc: 1.2 }, text: '자력선 H는 N극 면에서 **밖으로도 속으로도** 나온다. 같은 자리를 감싸면 나가기만 한다.' },
  { title: '속의 H는 거꾸로', view: FRONT, p: { kind: 'H', yc: 0 }, text: '자석 속의 H는 N에서 S로, 자화와 반대로 향한다. 극이 없는 가운데를 감싸면 드나드는 수가 같다.' },
];
const LINES: Record<Kind, ReturnType<typeof lines> | undefined> = { B: undefined, H: undefined };

/** 자속선은 어느 닫힌 면에서도 들어온 만큼 나가지만, 자력선은 극을 감싸면 그렇지 않다 */
export default function MagnetFlux() {
  const { step, p, change, guide } = useGuided(STEPS);
  const params = useMemo(() => ({ kind: p.kind, yc: p.yc }), [p.kind, p.yc]);
  const list = (LINES[p.kind] ??= lines(p.kind));
  const found = crossings(list, p.yc, R);
  const out = found.filter((c) => c.out).length;
  const back = found.length - out;
  return (
    <FigFrame title="자속은 시작도 끝도 없다">
      {(big) => (
        <>
          <Stage scene={scene} params={params} view={step.view} big={big} aspect={0.92} label="긴 막대자석의 단면과 자속선 또는 자력선, 그리고 선이 드나드는 둥근 닫힌 면의 3D 그림" />
          <div className="fig-body">
            <Seg label="선" options={KINDS} value={p.kind} onChange={(kind) => change({ kind })} />
            <Slider label="면의 높이" min={-1.9} max={1.9} step={0.1} value={p.yc} onChange={(yc) => change({ yc })} format={(v) => minus(Number(v.toFixed(1)))} />
            <p className="legend-row">
              <span><i style={{ background: 'var(--ph-a)', width: 11, height: 11, borderRadius: '50%' }} />나감(공) <output>{out}</output></span>
              <span><i style={{ background: 'var(--accent)', width: 11, height: 11, borderRadius: 0 }} />들어옴(네모) <output>{back}</output></span>
              <span>나감 − 들어옴 <output>{minus(out - back)}</output></span>
            </p>
            <Guide {...guide} />
            <p className="fig-note">지면 앞뒤로 긴 자석을 잘라 본 것이다. 둥근 면은 그 한 토막만 그렸고, 멀리 돌아오는 선은 잘라 냈다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
