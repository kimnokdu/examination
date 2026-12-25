import { useState } from 'react';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import type { ShapeParams } from './l-shapes.scene';
import { coax, coaxOuter, INNER, pair, pairOuter, solenoid, type Shape } from './shape.math';

const scene = () => import('./l-shapes.scene');
const VIEW: View = { az: -28, el: 18, dist: 11.5, target: [0, -0.45, 0] };
const f = (v: number) => v.toFixed(2);

/** 인덕턴스는 전류 1 A 에 얽히는 자속이고, 모양마다 그 자속이 지나는 면이 다르다 */
export default function LShapes() {
  const [p, setP] = useState<ShapeParams>({ kind: 'solenoid', n: 200, coax: 4, pair: 15 });
  const set = (v: Partial<ShapeParams>) => setP((q) => ({ ...q, ...v }));
  const [outer, total] = p.kind === 'coax' ? [coaxOuter(p.coax), coax(p.coax)] : [pairOuter(p.pair), pair(p.pair)];
  return (
    <FigFrame title="자속이 얽히는 면">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={VIEW} big={big} aspect={0.76} label="솔레노이드, 동축선, 왕복 전선에서 자속을 세는 면" />
          <div className="fig-body">
            <p className="legend-row">
              <span><i style={{ background: 'var(--flow)' }} />전류</span>
              <span><i style={{ background: 'var(--ph-b)' }} />자력선과 자속을 세는 면</span>
            </p>
            <Seg label="모양" options={[{ value: 'solenoid', label: '솔레노이드' }, { value: 'coax', label: '동축선' }, { value: 'pair', label: '왕복 전선' }] as const} value={p.kind} onChange={(kind: Shape) => set({ kind })} />
            {p.kind === 'solenoid' && <Slider label="권수 N" min={100} max={400} step={50} value={p.n} onChange={(n) => set({ n })} format={(v) => `${v}회`} />}
            {p.kind === 'coax' && <Slider label="반지름의 비 b/a" min={2} max={6} step={0.5} value={p.coax} onChange={(v) => set({ coax: v })} />}
            {p.kind === 'pair' && <Slider label="간격 D/a" min={5} max={30} step={1} value={p.pair} onChange={(v) => set({ pair: v })} />}
            {p.kind === 'solenoid' ? (
              <p className="fig-note">길이 40 cm, 반지름 2 cm이면 <strong>L = {f(solenoid(p.n))} mH</strong>. 면 S를 지난 자속이 모든 바퀴와 얽힌다. 그림의 한 바퀴는 25회를 뭉친 것이고, 코일은 실제 비율보다 굵게 그렸다.</p>
            ) : (
              <p className="fig-note">1 m마다 <strong>{f(total)} μH</strong> = 면의 자속 몫 {f(outer)} + 도선 속의 몫 {f(p.kind === 'coax' ? INNER : 2 * INNER)}.{p.kind === 'coax' ? ' 바깥 도체는 얇다고 본다.' : ' 두 도선의 전류는 반대다.'}</p>
            )}
          </div>
        </>
      )}
    </FigFrame>
  );
}
