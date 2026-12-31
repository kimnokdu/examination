import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { D, field, potential, sheets, type Plates } from './poisson-solve.math';

const PERIOD = 7;
const CM = D * 100;
const [X0, X1] = [52, 322];
const se = makeScale({ x0: X0, x1: X1, y0: 74, y1: 150 }, [0, CM], [-6, 6]);
const sv = makeScale({ x0: X0, x1: X1, y0: 172, y1: 270 }, [0, CM], [-150, 200]);
/** 공간전하를 점으로. 개수는 |ρ| 에 비례한다 */
const SPOTS = Array.from({ length: 40 }, (_, i) => [X0 + 12 + ((i * 89) % 40) * ((X1 - X0 - 24) / 39), 22 + ((i * 17) % 40) * 0.82]);
const fix = (v: number, n = 1) => minus((Math.abs(v) < 0.5 * 10 ** -n ? 0 : v).toFixed(n));
const signed = (v: number) => (fix(v) === '0.0' ? '0.0' : `${v > 0 ? '+' : ''}${fix(v)}`);

function Board({ p, u }: { p: Plates; u: number }) {
  const x = u * D;
  const [a, b] = sheets(p);
  const tint = (v: number) => (Math.abs(v) < 0.05 ? 'var(--muted)' : v > 0 ? 'var(--pole-n)' : 'var(--pole-s)');
  const e = (cm: number) => field(p, cm / 100) / 1000;
  const v = (cm: number) => potential(p, cm / 100);
  const at = x * 100;
  return (
    <svg className="viz-svg" viewBox="0 0 360 326" role="img" aria-label="두 판 사이의 전하, 전계 그래프, 전위 그래프">
      <rect x={X0 - 8} y={18} width={8} height={38} fill={tint(a)} />
      <rect x={X1} y={18} width={8} height={38} fill={tint(b)} />
      {SPOTS.slice(0, Math.round(Math.abs(p.rho) * 50)).map(([cx, cy], i) => (
        <g key={i} stroke={tint(p.rho)} strokeWidth={1.4}>
          <path d={`M${cx - 3} ${cy}H${cx + 3}`} />
          {p.rho > 0 && <path d={`M${cx} ${cy - 3}V${cy + 3}`} />}
        </g>
      ))}
      <g fontSize="12">
        <text x={4} y={12} fill={tint(a)}>{`σ = ${signed(a)}`}</text>
        <text x={356} y={12} textAnchor="end" fill={tint(b)}>{`σ = ${signed(b)}`}</text>
        <text x={187} y={12} textAnchor="middle" fill="var(--muted)">σ의 단위 nC/m²</text>
        <text x={X0 - 12} y={42} textAnchor="end" fill="var(--text)">{`${p.v0} V`}</text>
        <text x={X1 + 12} y={42} fill="var(--text)">0 V</text>
      </g>
      <Axes s={se} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[-5, 0, 5]} yLabel="전계 E (kV/m, 오른쪽이 +)" fmtX={() => ''} />
      <Axes s={sv} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[-100, 0, 100, 200]} yLabel="전위 V (V)" xLabel="왼쪽 판에서 잰 거리 (cm)" />
      <path d={se.path(e)} fill="none" stroke="var(--ph-a)" strokeWidth={1.4} strokeOpacity={0.3} />
      <path d={sv.path(v)} fill="none" stroke="var(--accent)" strokeWidth={1.4} strokeOpacity={0.3} />
      {u > 0 && <path d={se.path(e, 0, at)} fill="none" stroke="var(--ph-a)" strokeWidth={2.8} />}
      {u > 0 && <path d={sv.path(v, 0, at)} fill="none" stroke="var(--accent)" strokeWidth={2.8} />}
      <path d={`M${se.x(at)} 74V150M${se.x(at)} 172V270`} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
      <circle cx={se.x(at)} cy={se.y(e(at))} r={4.5} fill="var(--ph-a)" />
      <circle cx={sv.x(at)} cy={sv.y(v(at))} r={4.5} fill="var(--accent)" />
      <circle cx={sv.x(0)} cy={sv.y(p.v0)} r={4} fill="none" stroke="var(--text)" strokeWidth={1.6} />
      <circle cx={sv.x(CM)} cy={sv.y(0)} r={4} fill="none" stroke="var(--text)" strokeWidth={1.6} />
      <g fontSize="13" fontWeight={700}>
        <text x={X0} y={320} fill="var(--ph-a)">{`E = ${fix(e(at), 2)} kV/m`}</text>
        <text x={X1} y={320} textAnchor="end" fill="var(--accent)">{`V = ${fix(v(at))} V`}</text>
      </g>
    </svg>
  );
}

/** 전계의 기울기는 ρ 가 정하고 전위의 기울기는 전계가 정한다. 두 판의 전위는 곡선의 양 끝을 붙잡는다 */
export default function PoissonSolve() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const t = useTime(clock);
  const [rho, setRho] = useState(0.4);
  const [v0, setV0] = useState(60);
  // 앞의 4/5 동안 그리고, 남은 때에는 다 그린 모습으로 멈춘다
  const u = Math.min(1, ((t / PERIOD) % 1) / 0.8);
  return (
    <FigFrame title="전하에서 전계와 전위 그리기" host={host}>
      {() => (
        <div className="fig-body">
          <Board p={{ rho, v0 }} u={u} />
          <TimeBar clock={clock} format={(q) => { const n = Math.min(1, q / 0.8) * CM; return `${n.toFixed(n >= 9.95 ? 0 : 1)} cm`; }} label="그려 간 자리" />
          <Slider label="전하밀도 ρ (μC/m³)" min={-0.8} max={0.8} step={0.1} value={rho} onChange={(v) => setRho(Math.round(v * 10) / 10)} format={(v) => fix(v)} />
          <Slider label="왼쪽 판의 전위" min={0} max={100} step={10} value={v0} onChange={setV0} format={(v) => `${v} V`} />
          <p className="legend-row">동그라미 두 개가 경계조건이다. 옅은 선은 다 그렸을 때의 모양이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
