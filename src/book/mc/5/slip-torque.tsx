import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { SM, torqueRatio } from './rotating-field.math';
import type { FieldParams } from './rotating-field.scene';

const scene = () => import('./rotating-field.scene');
const VIEW: View = { az: 14, el: 11, dist: 8 };
const [X0, X1, Y0, Y1] = [62, 344, 128, 22];
const xOf = (s: number) => X1 - s * (X1 - X0); // 오른쪽 끝이 동기속도(s = 0)
const yOf = (r: number) => Y0 - r * (Y0 - Y1);
const CURVE = Array.from({ length: 121 }, (_, i) => { const s = i / 120; return `${i ? 'L' : 'M'}${xOf(s).toFixed(1)} ${yOf(torqueRatio(s)).toFixed(1)}`; }).join('');
/** 2차 전류. 기동할 때를 1로 */
const current = (s: number) => (s / Math.hypot(s, SM)) * Math.hypot(1, SM);
const CUR = Array.from({ length: 121 }, (_, i) => { const s = i / 120; return `${i ? 'L' : 'M'}${xOf(s).toFixed(1)} ${yOf(current(s)).toFixed(1)}`; }).join('');

/** 슬립에 따라 회전자 전류와 힘이 어떻게 바뀌는가 */
export default function SlipTorque() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const [slip, setSlip] = useState(0.2);
  const p = useMemo<FieldParams>(() => ({ on: { a: true, b: true, c: true }, poles: 2, seq: 1, show: { each: false, sum: false, flux: false, poles: true }, cage: true, slip }), [slip]);
  const n = Math.round(3600 * (1 - slip));
  return (
    <FigFrame title="슬립과 회전자 도체의 힘" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={VIEW} big={big} aspect={0.76} label="회전하는 자극 안에서 농형 회전자 도체의 전류와 힘을 보여 주는 3D 그림" />
          <div className="fig-body">
            <p className="legend-row"><span><i style={{ background: 'var(--m-copper)' }} />전류(점은 앞으로, ×는 뒤로)</span><span><i style={{ background: 'var(--force)' }} />힘</span></p>
            <Slider label="슬립 s" min={0} max={1} step={0.01} value={slip} onChange={setSlip} format={(v) => v.toFixed(2)} />
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="전류의 위상 ωt" />
            <svg className="viz-svg" viewBox="0 0 360 168" role="img" aria-label="회전속도에 따른 토크와 2차 전류">
              <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--line)" strokeWidth={1.2} />
              <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 6} stroke="var(--line)" strokeWidth={1.2} />
              <path d={CUR} fill="none" stroke="var(--m-copper)" strokeWidth={2} strokeDasharray="6 4" />
              <path d={CURVE} fill="none" stroke="var(--force)" strokeWidth={2.4} />
              <line x1={xOf(SM)} y1={yOf(1)} x2={xOf(SM)} y2={Y0} stroke="var(--line)" strokeDasharray="4 3" />
              <line x1={xOf(slip)} y1={Y1 - 6} x2={xOf(slip)} y2={Y0} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
              <circle cx={xOf(slip)} cy={yOf(current(slip))} r={4.5} fill="var(--m-copper)" stroke="var(--bg)" strokeWidth={1.5} />
              <circle cx={xOf(slip)} cy={yOf(torqueRatio(slip))} r={5} fill="var(--force)" stroke="var(--bg)" strokeWidth={1.5} />
              <text x={X0 - 6} y={yOf(1) + 4} fontSize="12" textAnchor="end" fill="var(--m-copper)">2차 전류</text>
              <text x={X0 - 6} y={yOf(torqueRatio(1)) + 4} fontSize="12" textAnchor="end" fill="var(--force)">토크</text>
              <text x={X0} y={Y0 + 16} fontSize="12" fill="var(--muted)">기동 (s = 1)</text>
              <text x={xOf(SM)} y={Y0 + 16} fontSize="12" textAnchor="middle" fill="var(--muted)">최대 토크</text>
              <text x={X1} y={Y0 + 33} fontSize="12" textAnchor="end" fill="var(--muted)">동기속도 (s = 0)</text>
            </svg>
            <p className="fig-note">{slip === 0 ? '회전자가 자계와 같이 돈다. 도체가 자속을 자르지 않으니 전류도 힘도 없다.' : slip === 1 ? '회전자가 멈춰 있다. 회전자 전류의 주파수는 전원과 같은 60 Hz다.' : `60 Hz 2극이면 회전자는 1분에 ${n.toLocaleString('ko-KR')}바퀴, 회전자 전류의 주파수는 ${(60 * slip).toFixed(1)} Hz다.`} 곡선은 토크와 전류를 저마다 가장 클 때와 견준 것이다. 그림은 약 360배 느리게 돌린다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
