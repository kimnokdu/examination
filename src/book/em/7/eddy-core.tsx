import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import type { EddyCoreParams } from './eddy-core.scene';
import { CORE, eddyLoss } from './skin.math';

const scene = () => import('./eddy-core.scene');
const VIEW: View = { az: 52, el: 20, dist: 9.6 };
const COUNTS = [1, 2, 4, 8] as const;
const LOSS = COUNTS.map((n) => ({ n, share: eddyLoss(n) }));
const pct = (v: number) => `${v < 0.1 ? (v * 100).toFixed(1) : Math.round(v * 100)}%`;

/** 철심을 얇게 나누면 와전류의 길이 갇혀 손실이 장수의 제곱에 가깝게 준다 */
export default function EddyCore() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(CORE.period, host);
  const [sheets, setSheets] = useState<EddyCoreParams['sheets']>(1);
  const p = useMemo<EddyCoreParams>(() => ({ sheets }), [sheets]);
  return (
    <FigFrame title="덩어리 철심과 쌓은 철심의 와전류" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={VIEW} big={big} aspect={0.74} label="교류 자속이 지나는 철심의 자른 면에서 와전류가 도는 모습. 철심을 여러 장으로 나눌 수 있다" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="자속의 위상" />
            <Seg label="철심을 나눈 장수" options={[{ value: 1, label: '한 덩어리' }, { value: 2, label: '2장' }, { value: 4, label: '4장' }, { value: 8, label: '8장' }] as const} value={sheets} onChange={setSheets} />
            <svg className="viz-svg" viewBox="0 0 360 108" role="img" aria-label="나눈 장수에 따른 와전류손의 막대">
              {LOSS.map(({ n, share }, i) => (
                <g key={n} opacity={n === sheets ? 1 : 0.5}>
                  <text x={14} y={24 + i * 24} fontSize="13" fontWeight={n === sheets ? 700 : 400} fill="var(--text)">{n === 1 ? '한 덩어리' : `${n}장`}</text>
                  <rect x={86} y={13 + i * 24} width={214 * share} height={14} rx={2} fill="var(--accent)" />
                  <text x={92 + 214 * share} y={24 + i * 24} fontSize="13" fill="var(--text)">{pct(share)}</text>
                </g>
              ))}
            </svg>
            <p className="fig-note">막대는 자속과 철심의 크기가 같을 때 와전류손을 견준 것이다. 와전류가 자속을 바꾸지 않는다고 보았다. 자속은 철심 속을 지나며, 화살표는 보이도록 위에 그렸다. 구슬이 크게 오갈수록 전류밀도가 크다. 그린 고리의 개수와 장 사이의 틈은 크기를 뜻하지 않는다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
