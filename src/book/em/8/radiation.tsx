import { useRef, useState } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { lines, lobe, upward } from './wave.math';

const [CX, CY, LAMBDA] = [180, 122, 88]; // 안테나의 자리와 한 파장의 픽셀
const [W, H] = [352, 236]; // 전기력선을 그리는 창
const K = LAMBDA / (2 * Math.PI); // ρ 1 의 픽셀
const LEVELS = [-0.85, -0.5, -0.2, 0.2, 0.5, 0.85];
const FAR = Math.hypot(W / 2, H / 2) / K + 0.5;
const SIDES = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

function Lines({ clock, deg }: { clock: Clock; deg: number }) {
  useTime(clock);
  const q = clock.phase;
  const runs = LEVELS.flatMap((v) => lines(v, q, 0.75, FAR, 260));
  // 방향은 가운데 선에만 단다. 이웃한 선도 같은 쪽이다
  const tips = LEVELS.filter((v) => Math.abs(v) === 0.5).flatMap((v) => lines(v, q, 0.75, FAR, 260)).flatMap((r) => [r[0], r[r.length - 1]]).filter(([rho, th]) => th > 1.5707 && rho * K < W / 2 - 8);
  const f = (deg * Math.PI) / 180;
  const reach = Math.min((W / 2 - 4) / Math.max(1e-6, Math.sin(f)), (H / 2 - 4) / Math.max(1e-6, Math.abs(Math.cos(f))));
  return (
    <svg className="viz-svg" viewBox="0 0 360 268" role="img" aria-label="짧은 안테나에서 떨어져 나와 퍼지는 전기력선">
      <defs><clipPath id="radiation-window"><rect x={4} y={4} width={W} height={H} /></clipPath></defs>
      <g clipPath="url(#radiation-window)">
        {runs.map((r, i) => <path key={i} d={SIDES.map(([a, b]) => r.map(([rho, th], n) => `${n ? 'L' : 'M'}${(CX + a * rho * K * Math.sin(th)).toFixed(1)} ${(CY - b * rho * K * Math.cos(th)).toFixed(1)}`).join('')).join('')} fill="none" stroke="var(--ph-a)" strokeWidth={1.4} />)}
      </g>
      {tips.flatMap(([rho], i) => [1, -1].map((a) => {
        const up = upward(rho, q) > 0 ? 1 : -1;
        const x = CX + a * rho * K;
        return <polygon key={`${i},${a}`} points={`${x},${CY - up * 5} ${x - 3.6},${CY + up * 4} ${x + 3.6},${CY + up * 4}`} fill="var(--ph-a)" stroke="none" />;
      }))}
      <path d={`M${CX} ${CY}L${CX + reach * Math.sin(f)} ${CY - reach * Math.cos(f)}`} fill="none" stroke="var(--ph-c)" strokeWidth={1.8} strokeDasharray="6 4" />
      <path d={`M${CX} ${CY - 8}V${CY + 8}`} stroke="var(--m-copper)" strokeWidth={5} fill="none" />
      <path d={`M14 ${H + 18}H${14 + LAMBDA}M14 ${H + 13}V${H + 23}M${14 + LAMBDA} ${H + 13}V${H + 23}`} stroke="var(--text)" strokeWidth={1.6} fill="none" />
      <text x={22 + LAMBDA} y={H + 22} fontSize="12" fill="var(--text)">한 파장</text>
    </svg>
  );
}

/** 흔들리는 전류에서 전기력선이 고리로 떨어져 나와 퍼지고, 안테나의 축 쪽으로는 나가지 않는다 */
export default function Radiation() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(3, host);
  const [deg, setDeg] = useState(60);
  return (
    <FigFrame title="안테나에서 떨어져 나오는 전계" host={host}>
      {() => (
        <div className="fig-body">
          <Lines clock={clock} deg={deg} />
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
          <p className="legend-row"><span style={{ color: 'var(--ph-a)' }}>■ 실선: 전기력선</span> <span style={{ color: 'var(--m-copper)' }}>■ 가운데: 안테나</span> <span style={{ color: 'var(--ph-c)' }}>■ 점선: 보는 쪽</span></p>
          <Slider label="각 θ" min={0} max={90} step={5} value={deg} onChange={setDeg} format={(v) => `${v}°`} />
          <p className="fig-note">θ는 안테나의 축에서 잰 각이다. 멀리서 같은 거리로 재면 이쪽의 전계는 옆쪽(90°)의 <strong>{Math.round(100 * lobe(deg))}%</strong>다. {deg === 0 ? '안테나의 축을 따라서는 방사가 없다.' : deg === 90 ? '안테나와 직각인 쪽으로 가장 세게 나간다.' : '축에 가까울수록 약하다.'} 안테나를 품은 단면이고, 안테나 바로 둘레의 선은 그리지 않았다.</p>
        </div>
      )}
    </FigFrame>
  );
}
