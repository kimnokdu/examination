import { useRef, useState } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { insideE, insideH } from './wall.math';

const DEEP = 4;
const SPACE = makeScale({ x0: 40, x1: 344, y0: 24, y1: 150 }, [0, DEEP], [-1.1, 1.1]);
const TIME = makeScale({ x0: 40, x1: 344, y0: 24, y1: 104 }, [0, 360], [-1.1, 1.1]);
const H_LINE = { stroke: 'var(--ph-b)', strokeWidth: 2, strokeDasharray: '5 3' };
const E_LINE = { stroke: 'var(--ph-a)', strokeWidth: 2.4 };

function Plots({ clock, x }: { clock: Clock; x: number }) {
  useTime(clock);
  const deg = 360 * clock.phase;
  const wt = (deg * Math.PI) / 180;
  const size = Math.exp(-x);
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 184" role="img" aria-label="도체 속으로 들어갈수록 전계와 자계의 파가 작아지는 그래프">
        <Axes s={SPACE} xTicks={[0, 1, 2, 3, 4]} yTicks={[-1, 0, 1]} xLabel="겉에서의 깊이 x (δ의 배수)" />
        <path d={SPACE.path((u) => Math.exp(-u))} fill="none" stroke="var(--muted)" strokeWidth={1} strokeDasharray="2 3" />
        <path d={SPACE.path((u) => -Math.exp(-u))} fill="none" stroke="var(--muted)" strokeWidth={1} strokeDasharray="2 3" />
        <path d={SPACE.path((u) => insideH(u, wt))} fill="none" {...H_LINE} />
        <path d={SPACE.path((u) => insideE(u, wt))} fill="none" {...E_LINE} />
        <path d={`M${SPACE.x(x)} ${SPACE.box.y0}V${SPACE.box.y1}`} fill="none" stroke="var(--text)" strokeWidth={1.4} />
        <circle cx={SPACE.x(x)} cy={SPACE.y(insideE(x, wt))} r={4} fill="var(--ph-a)" />
        <circle cx={SPACE.x(x)} cy={SPACE.y(insideH(x, wt))} r={4} fill="var(--ph-b)" />
        <text x={40} y={14} fontSize="12" fill="var(--text)">자리에 따른 모양</text>
        <text x={344} y={14} fontSize="12" textAnchor="end" fill="var(--muted)">가는 점선: 줄어드는 크기</text>
      </svg>
      <svg className="viz-svg" viewBox="0 0 360 138" role="img" aria-label="고른 깊이에서 전계와 자계가 시간에 따라 변하는 그래프. 전계가 45도 앞선다">
        <Axes s={TIME} xTicks={[0, 90, 180, 270, 360]} yTicks={[-1, 0, 1]} fmtX={(v) => `${v}°`} />
        <path d={TIME.path((d) => insideH(x, (d * Math.PI) / 180))} fill="none" {...H_LINE} />
        <path d={TIME.path((d) => insideE(x, (d * Math.PI) / 180))} fill="none" {...E_LINE} />
        <path d={`M${TIME.x(deg)} ${TIME.box.y0}V${TIME.box.y1}`} fill="none" stroke="var(--text)" strokeWidth={1.2} />
        <circle cx={TIME.x(deg)} cy={TIME.y(insideE(x, wt))} r={4} fill="var(--ph-a)" />
        <circle cx={TIME.x(deg)} cy={TIME.y(insideH(x, wt))} r={4} fill="var(--ph-b)" />
        <text x={40} y={14} fontSize="12" fill="var(--text)">{`고른 깊이에서의 시간 변화: 크기 ${(100 * size).toFixed(1)}%`}</text>
      </svg>
    </>
  );
}

/** 좋은 도체 속에서는 δ 들어갈 때마다 크기가 약 37%가 되고 위상이 1 rad 늦으며, 어느 깊이에서나 E 가 H 보다 45° 앞선다 */
export default function DepthWaveFigure() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const [x, setX] = useState(1);
  return (
    <FigFrame title="도체 속에서 줄어드는 파" host={host}>
      {() => (
        <div className="fig-body">
          <Plots clock={clock} x={x} />
          <p className="legend-row"><span style={{ color: 'var(--ph-a)' }}>■ 실선: 전계 E</span> <span style={{ color: 'var(--ph-b)' }}>■ 점선: 자계 H</span></p>
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
          <Slider label="깊이 x/δ" min={0} max={DEEP} step={0.25} value={x} onChange={setX} format={(v) => `${v.toFixed(2)}`} />
          <p className="fig-note">E와 H는 단위가 다르므로 저마다 겉면의 최댓값을 1로 그렸다. 세로줄은 위에서는 고른 깊이, 아래에서는 지금의 때다. 깊은 곳은 너무 작아 두 선의 어긋남이 잘 보이지 않는다.</p>
        </div>
      )}
    </FigFrame>
  );
}
