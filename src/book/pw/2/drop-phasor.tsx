import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { minus } from '../../../visuals/common/geom';
import { Arrow } from '../../../visuals/common/Arrow';
import { Round, Sym, Wire } from '../../../visuals/common/symbols';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { ER, growth, ORIGIN, points, R, X } from './drop-phasor.math';

/** 0.75 까지 차례로 그리고, 남은 때는 다 그린 모습을 둔다 */
const PERIOD = 9;
const kv = (v: number) => (v / 1000).toFixed(2);

/** 화면 좌표의 화살표를 from 에서 to 까지 k(0~1)만큼만 그린다 */
function Grow({ from, to, k, color, width = 2.4 }: { from: readonly [number, number]; to: readonly [number, number]; k: number; color: string; width?: number }) {
  const end = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
  return Math.hypot(end[0] - from[0], end[1] - from[1]) < 0.5 ? null : <Arrow x1={from[0]} y1={from[1]} x2={end[0]} y2={end[1]} color={color} width={width} head={8} />;
}

function Diagram({ clock, I, theta }: { clock: ReturnType<typeof useClock>; I: number; theta: number }) {
  useTime(clock);
  const g = growth(clock.phase);
  const p = points(I, theta);
  const [ox, oy] = ORIGIN;
  const t = (theta * Math.PI) / 180;
  const cur = [ox + I * 0.6 * Math.cos(t), oy + I * 0.6 * Math.sin(t)] as const;
  return (
    <svg className="viz-svg" viewBox="0 0 360 166" role="img" aria-label="수전단 전압에 저항과 리액턴스의 강하를 더해 송전단 전압을 만드는 벡터도">
      <Grow from={ORIGIN} to={p.er} k={g[0]} color="var(--text)" />
      <Grow from={ORIGIN} to={cur} k={g[1]} color="var(--flow)" />
      <Grow from={p.er} to={p.ir} k={g[2]} color="var(--ph-a)" />
      <Grow from={p.ir} to={p.es} k={g[3]} color="var(--ph-c)" />
      <Grow from={ORIGIN} to={p.es} k={g[4]} color="var(--text)" width={1.8} />
      {g[0] >= 1 && <text x={ox + 0.8 * (p.er[0] - ox)} y={oy + 17} fontSize="13" textAnchor="middle">{svgSub('E_r')}</text>}
      {g[4] >= 1 && <text x={ox + 0.6 * (p.es[0] - ox)} y={oy + 0.6 * (p.es[1] - oy) - 9} fontSize="13" textAnchor="middle">{svgSub('E_s')}</text>}
      {g[4] >= 1 && <path d={`M${p.es[0]} ${p.es[1]} V156`} fill="none" stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 3" />}
      {g[0] >= 1 && <path d={`M${p.er[0]} ${oy} V156`} fill="none" stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 3" />}
      {g[4] >= 1 && <path d={`M${p.er[0]} 150 H${p.es[0]}`} fill="none" stroke="var(--ok)" strokeWidth={3} />}
      {g[4] >= 1 && <text x={Math.min(p.er[0], p.es[0]) - 8} y={154} fontSize="12" textAnchor="end" fill="var(--ok)">{p.along >= 0 ? '어림한 강하' : '어림한 강하(음)'}</text>}
    </svg>
  );
}

/** 전압강하는 전류와 나란한 IR, 직각인 IX 를 이어 붙여 생기고, 역률에 따라 크기와 부호가 바뀐다 */
export default function DropPhasor() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const [I, setI] = useState(100);
  const [theta, setTheta] = useState(37);
  const p = points(I, theta);
  const approx = p.along;
  return (
    <FigFrame title="단거리 선로의 전압강하" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 66" role="img" aria-label="저항과 리액턴스가 직렬인 한 상의 등가회로">
            <Wire pts={[[36, 22], [64, 22]]} />
            <Sym kind="R" x={64} y={22} len={80} label="R" />
            <Wire pts={[[144, 22], [176, 22]]} />
            <Sym kind="L" x={176} y={22} len={80} label="jX" />
            <Wire pts={[[256, 22], [310, 22]]} />
            <Sym kind="Z" x={310} y={22} rot={90} len={36} />
            <Wire pts={[[36, 58], [310, 58]]} />
            <Wire pts={[[36, 22], [36, 28]]} />
            <Wire pts={[[36, 52], [36, 58]]} />
            <Round x={36} y={40} r={12} mark="~" />
            <text x={56} y={46} fontSize="13">{svgSub('E_s')}</text>
            <text x={294} y={46} fontSize="13" textAnchor="end">{svgSub('E_r (부하)')}</text>
            <Arrow x1={270} y1={22} x2={296} y2={22} color="var(--flow)" width={1.6} head={7} />
            <text x={282} y={14} fontSize="13" textAnchor="middle" fill="var(--flow)">I</text>
          </svg>
          <Diagram clock={clock} I={I} theta={theta} />
          <div className="fig-body">
            <TimeBar clock={clock} label="그리는 차례" format={(q) => ['수전단', '전류', 'IR', 'jIX', '송전단'][Math.min(4, Math.floor(q / 0.15))]} />
            <p className="legend-row">
              <span><i style={{ background: 'var(--flow)' }} />전류 I</span>
              <span><i style={{ background: 'var(--ph-a)' }} />IR</span>
              <span><i style={{ background: 'var(--ph-c)' }} />jIX</span>
            </p>
            <p className="legend-row">
              <span><b style={{ fontWeight: 400 }}>{htmlSub(`E_r ${kv(ER)} kV, E_s ${kv(p.Es)} kV`)}</b></span>
              <span>{`차 ${minus(p.exact.toFixed(0))} V`}</span>
              <span>{`어림 I(R cosθ + X sinθ) ${minus(approx.toFixed(0))} V`}</span>
            </p>
            {p.along < 0 && p.exact > 0 && <p className="fig-note">{htmlSub(`부호가 갈린다. 실제로는 E_s 가 E_r 보다 ${p.exact.toFixed(0)} V 길다. 가로 몫이 0에 가까워 어림에서 버린 직각 몫이 더 크게 듣기 때문이다.`)}</p>}
            <Slider label="부하전류 I" min={0} max={150} step={10} value={I} onChange={setI} format={(v) => `${v} A`} />
            <Slider label="역률각 θ" min={-60} max={60} step={1} value={theta} onChange={setTheta} format={(v) => (v === 0 ? '0° (역률 1)' : v > 0 ? `${v}° 지상` : `${-v}° 진상`)} />
            <p className="fig-note">{`R = ${R} Ω, X = ${X} Ω, 상전압 기준이다. 전압 화살표는 실제 비율로, 전류의 길이는 따로 정한 눈금으로 그렸다.`}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
