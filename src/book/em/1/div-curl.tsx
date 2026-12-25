import { useRef, useState } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { curl, divergence, move, square, velocity, wheel, type Flow } from './div-curl.math';

const FLOWS = [{ value: 'source', label: '솟는 샘' }, { value: 'spin', label: '통째로 도는 물' }, { value: 'shear', label: '층진 강물' }, { value: 'vortex', label: '배수구 둘레' }] as const;
const NOTES: Record<Flow, string> = {
  source: '물감 조각이 커진다. 발산이 +다. 바람개비는 돌지 않는다.',
  spin: '조각은 크기 그대로 돌고, 바람개비도 시계 반대쪽으로 돈다. 회전이 +다.',
  shear: '물은 곧게만 흐른다. 그래도 위로 갈수록 오른쪽 속도가 커서 바람개비가 돈다. 회전이 있다.',
  vortex: '조각은 둥글게 돌며 찌그러지지만 바람개비는 방향이 그대로다. 중심을 뺀 곳의 회전은 0이다.',
};
/** 화살표 1 m/s 를 그리는 길이(픽셀). 흐름마다 눈금이 다르다 */
const PUSH: Record<Flow, number> = { source: 75, spin: 25, shear: 40, vortex: 50 };
const [OX, OY, U] = [180, 118, 80];
const px = (x: number) => OX + U * x;
const py = (y: number) => OY - U * y;
const GRID = [-1.75, -1.25, -0.75, -0.25, 0.25, 0.75, 1.25, 1.75].flatMap((x) => [-1.1, -0.55, 0, 0.55, 1.1].map((y): [number, number] => [x, y]));
const PERIOD = 4;
const HALF = 0.2;

const d = (p: [number, number][]) => `${p.map(([x, y], i) => `${i ? 'L' : 'M'}${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join('')}Z`;

function Patch({ clock, flow, x, y }: { clock: Clock; flow: Flow; x: number; y: number }) {
  useTime(clock);
  const t = clock.phase * PERIOD;
  const [cx, cy] = move(flow, x, y, t);
  const a = wheel(flow, t);
  return (
    <g>
      <path d={d(square(x, y, HALF, 24).map((p) => move(flow, ...p, t)))} fill="var(--flow)" fillOpacity={0.22} stroke="var(--flow)" strokeWidth={2} />
      {[0, 1, 2, 3].map((i) => {
        const [ex, ey] = [px(cx) + 15 * Math.cos(a + (i * Math.PI) / 2), py(cy) - 15 * Math.sin(a + (i * Math.PI) / 2)];
        // 첫 날개만 색과 끝을 달리해 돌았는지 알아본다
        return (
          <g key={i} stroke={i === 0 ? 'var(--force)' : 'var(--text)'}>
            <path d={`M${px(cx)} ${py(cy)}L${ex} ${ey}`} strokeWidth={3} />
            {i === 0 && <circle cx={ex} cy={ey} r={3.5} fill="var(--force)" />}
          </g>
        );
      })}
    </g>
  );
}

const num = (v: number) => (v === 0 ? '0' : minus(`${v > 0 ? '+' : ''}${Math.round(v * 100) / 100}`));

/** 발산은 물감 조각이 커지는 빠르기이고, 회전은 물에 띄운 바람개비가 도는 것이다 */
export default function DivCurl() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const [flow, setFlow] = useState<Flow>('source');
  const [x, setX] = useState(0.7);
  const [y, setY] = useState(0.2);
  return (
    <FigFrame title="물감 조각과 바람개비" host={host}>
      {() => (
        <div className="fig-body">
          <Seg label="흐름" options={FLOWS} value={flow} onChange={(f) => { setFlow(f); clock.seek(0); }} />
          <svg className="viz-svg" viewBox="0 0 360 236" role="img" aria-label="물의 흐름 화살표 위에서 떠내려가는 물감 조각과 바람개비">
            <defs><clipPath id="em-1-1-pool"><rect x={0} y={0} width={360} height={236} /></clipPath></defs>
            {GRID.filter(([a, b]) => Math.hypot(a, b) > 0.3).map(([a, b]) => {
              const [vx, vy] = velocity(flow, a, b);
              const [dx, dy] = [vx * PUSH[flow], -vy * PUSH[flow]];
              return Math.hypot(dx, dy) < 1 ? null : <Arrow key={`${a} ${b}`} x1={px(a) - dx / 2} y1={py(b) - dy / 2} x2={px(a) + dx / 2} y2={py(b) + dy / 2} color="var(--muted)" width={1.2} head={6} />;
            })}
            {flow === 'vortex' && <circle cx={OX} cy={OY} r={7} fill="var(--text)" />}
            <g clipPath="url(#em-1-1-pool)"><Patch clock={clock} flow={flow} x={x} y={y} /></g>
          </svg>
          <p className="legend-row"><span>발산 <strong>{num(divergence(flow))}</strong> /s</span><span>회전(z 성분) <strong>{num(curl(flow))}</strong> /s</span></p>
          <p className="fig-note">{NOTES[flow]} 화살표의 눈금은 흐름마다 달라, 길이는 한 흐름 안에서만 견준다.</p>
          <TimeBar clock={clock} format={(q) => `${(q * PERIOD).toFixed(1)}초`} />
          <Slider label="띄우는 자리 x" min={0.5} max={0.9} step={0.1} value={x} onChange={(v) => { setX(v); clock.seek(0); }} format={(v) => `${v.toFixed(1)} m`} />
          <Slider label="띄우는 자리 y" min={-0.4} max={0.4} step={0.2} value={y} onChange={(v) => { setY(v); clock.seek(0); }} format={(v) => `${minus(v.toFixed(1))} m`} />
        </div>
      )}
    </FigFrame>
  );
}
