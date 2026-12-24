import { useId, type ReactNode } from 'react';
import { Figure } from './common/Figure';
import { Slider } from './common/Slider';
import { Arrow } from './common/Arrow';
import { svgSub } from './common/sub';
import { useSyncedState } from './common/useSyncedState';
import { emph, f1, f2, minus } from './common/geom';
import { bodeFirstOrder, bodeIntegrator, bodeType1, gainCrossover, gainMarginDb, phaseCrossover, phaseMarginDeg } from './math/control';
import { isFocus, type VisualBaseProps } from './types';

type Props = VisualBaseProps & { model?: 'type1third' | 'firstOrder' | 'integrator' | string; K?: number; T1?: number; T2?: number; T?: number };

const VIEW = '0 0 360 312';
const [X0, X1] = [44, 340];
const [GY0, GY1] = [20, 140]; // 이득 그래프 위/아래
const [PY0, PY1] = [175, 275]; // 위상 그래프 위/아래

interface Layout { wMin: number; decades: number; dbMax: number; dbMin: number; phMin: number; phTicks: number[]; ticks: [number, string][] }

type Style = { color: string; width: number };

function Plots({ lay, tf, gain, phase, gainStyle, phaseStyle, clipId }: {
  lay: Layout; tf: string; gain: (w: number) => number; phase: (w: number) => number; gainStyle: Style; phaseStyle: Style; clipId: string;
}) {
  const xOf = (w: number) => X0 + ((Math.log10(w) - Math.log10(lay.wMin)) / lay.decades) * (X1 - X0);
  const yG = (db: number) => GY0 + ((lay.dbMax - db) / (lay.dbMax - lay.dbMin)) * (GY1 - GY0);
  const yP = (ph: number) => PY0 + (ph / lay.phMin) * (PY1 - PY0);
  const curve = (fn: (w: number) => number, yf: (v: number) => number) => {
    let d = '';
    const n = 240;
    for (let i = 0; i <= n; i++) {
      const w = lay.wMin * 10 ** ((i / n) * lay.decades);
      d += `${i === 0 ? 'M' : 'L'}${xOf(w).toFixed(1)} ${yf(fn(w)).toFixed(1)} `;
    }
    return d;
  };
  const dbStep = (lay.dbMax - lay.dbMin) / 6;
  const dbLines = Array.from({ length: 7 }, (_, i) => lay.dbMin + i * dbStep);
  return (
    <g>
      <defs>
        <clipPath id={`${clipId}g`}><rect x={X0} y={GY0} width={X1 - X0} height={GY1 - GY0} /></clipPath>
        <clipPath id={`${clipId}p`}><rect x={X0} y={PY0} width={X1 - X0} height={PY1 - PY0} /></clipPath>
      </defs>
      {lay.ticks.map(([w, label]) => (
        <g key={label}>
          <line x1={xOf(w)} y1={GY0} x2={xOf(w)} y2={GY1} stroke="var(--line)" strokeWidth={0.6} />
          <line x1={xOf(w)} y1={PY0} x2={xOf(w)} y2={PY1} stroke="var(--line)" strokeWidth={0.6} />
          <text x={xOf(w)} y={PY1 + 18} fontSize="11" textAnchor="middle" fill="var(--muted)">{label}</text>
        </g>
      ))}
      {dbLines.map((db) => (
        <g key={db}>
          <line x1={X0} y1={yG(db)} x2={X1} y2={yG(db)} stroke={Math.abs(db) < 1e-6 ? 'var(--text)' : 'var(--line)'} strokeWidth={Math.abs(db) < 1e-6 ? 1.2 : 0.6} />
          <text x={X0 - 4} y={yG(db) + 3} fontSize="11" textAnchor="end" fill="var(--muted)">{minus(Math.round(db))}</text>
        </g>
      ))}
      {lay.phTicks.map((ph) => (
        <g key={ph}>
          <line x1={X0} y1={yP(ph)} x2={X1} y2={yP(ph)} stroke={ph === -180 ? 'var(--text)' : 'var(--line)'} strokeWidth={ph === -180 ? 1.2 : 0.6} />
          <text x={X0 - 4} y={yP(ph) + 3} fontSize="11" textAnchor="end" fill="var(--muted)">{minus(ph)}</text>
        </g>
      ))}
      <rect x={X0} y={GY0} width={X1 - X0} height={GY1 - GY0} fill="none" stroke="var(--line)" />
      <rect x={X0} y={PY0} width={X1 - X0} height={PY1 - PY0} fill="none" stroke="var(--line)" />
      {/* 세 모델 모두 곡선이 오른쪽 아래로 내려가므로 오른쪽 위가 비어 있다 */}
      <text x={X1 - 4} y={GY0 + 11} fontSize="11" textAnchor="end" fill="var(--muted)">이득 (dB)</text>
      <text x={X1 - 4} y={PY0 + 11} fontSize="11" textAnchor="end" fill="var(--muted)">위상 (°)</text>
      <text x={X1} y={PY1 + 32} fontSize="11" textAnchor="end" fill="var(--muted)">ω (rad/s, 로그)</text>
      <text x={X0} y={PY1 + 32} fontSize="11">{tf}</text>
      <path d={curve(gain, yG)} clipPath={`url(#${clipId}g)`} fill="none" stroke={gainStyle.color} strokeWidth={gainStyle.width} />
      <path d={curve(phase, yP)} clipPath={`url(#${clipId}p)`} fill="none" stroke={phaseStyle.color} strokeWidth={phaseStyle.width} />
    </g>
  );
}

function Type1Third({ K: Kp = 1, T1 = 1, T2 = 0.5, focus }: Props) {
  const [K, setK] = useSyncedState(Kp);
  const id = useId().replace(/:/g, '');
  const lay: Layout = {
    wMin: 0.01, decades: 4, dbMax: 60, dbMin: -60, phMin: -270, phTicks: [0, -90, -180, -270],
    ticks: [[0.01, '0.01'], [0.1, '0.1'], [1, '1'], [10, '10'], [100, '100']],
  };
  const xOf = (w: number) => X0 + ((Math.log10(w) - Math.log10(lay.wMin)) / lay.decades) * (X1 - X0);
  const yG = (db: number) => GY0 + ((60 - db) / 120) * (GY1 - GY0);
  const yP = (ph: number) => PY0 + (ph / -270) * (PY1 - PY0);
  const clampW = (w: number) => Math.min(Math.max(w, lay.wMin), 100);
  const wpc = phaseCrossover(T1, T2);
  const wgc = gainCrossover(K, T1, T2);
  const gcLeft = wgc <= wpc; // 가까우면 겹치므로 왼쪽 글자는 왼쪽으로, 오른쪽 글자는 오른쪽으로 뻗는다
  const gm = Number(gainMarginDb(K, T1, T2).toFixed(1)) || 0; // || 0: −0 을 0 으로
  const pm = Math.round(phaseMarginDeg(K, T1, T2)) || 0;
  const state = Math.abs(gm) < 0.05 ? '임계안정' : gm > 0 ? '안정' : '불안정';
  const gmE = emph(focus, 'gm', 'var(--ok)');
  const pmE = emph(focus, 'pm', 'var(--ok)');
  const gainE = emph(focus, 'gain', 'var(--cc)', 2.4);
  const phaseE = emph(focus, 'phase', 'var(--pw)', 2.4);
  const gDot = bodeType1(K, T1, T2, clampW(wpc)).magDb;
  const pDot = bodeType1(K, T1, T2, clampW(wgc)).phaseDeg;
  return (
    <Figure
      viewBox={VIEW}
      title="보드선도 (적분 + 2차 지연)"
      caption={`GM = ${minus(f1(gm))} dB · PM = ${minus(pm)}° → ${state}`}
      controls={<Slider label="이득 K" min={0.1} max={10} step={0.1} value={K} onChange={setK} format={f1} />}
    >
      <Plots lay={lay} tf={`GH(s) = K / [s(1 + ${T1 === 1 ? '' : T1}s)(1 + ${T2 === 1 ? '' : T2}s)]`} clipId={id} gainStyle={gainE} phaseStyle={phaseE} gain={(w) => bodeType1(K, T1, T2, w).magDb} phase={(w) => bodeType1(K, T1, T2, w).phaseDeg} />
      <line x1={xOf(clampW(wgc))} y1={GY0} x2={xOf(clampW(wgc))} y2={PY1} stroke="var(--muted)" strokeDasharray="4 3" />
      <line x1={xOf(clampW(wpc))} y1={GY0} x2={xOf(clampW(wpc))} y2={PY1} stroke="var(--muted)" strokeDasharray="4 3" />
      <text x={xOf(clampW(wgc)) + (gcLeft ? -2 : 2)} y={GY0 - 6} fontSize="11" textAnchor={gcLeft ? 'end' : 'start'}>{svgSub('ω_{gc}')}</text>
      <text x={xOf(clampW(wpc)) + (gcLeft ? 2 : -2)} y={GY0 - 6} fontSize="11" textAnchor={gcLeft ? 'start' : 'end'}>{svgSub('ω_{pc}')}</text>
      <Arrow x1={xOf(clampW(wpc))} y1={yG(Math.min(Math.max(gDot, -60), 60))} x2={xOf(clampW(wpc))} y2={yG(0)} color={gmE.color} width={gmE.width} head={7} />
      {/* 두 교차 주파수 오른쪽의 0 dB 선 위, 왼쪽의 −180° 선 아래로는 곡선이 지나가지 않는다 */}
      <text x={xOf(clampW(Math.max(wgc, wpc))) + 6} y={yG(0) - 6} fontSize="11" fill={gmE.color}>GM {minus(f1(gm))} dB</text>
      <Arrow x1={xOf(clampW(wgc))} y1={yP(-180)} x2={xOf(clampW(wgc))} y2={yP(pDot)} color={pmE.color} width={pmE.width} head={7} />
      <text x={xOf(clampW(Math.min(wgc, wpc))) - 6} y={yP(-180) + 14} fontSize="11" textAnchor="end" fill={pmE.color}>PM {minus(pm)}°</text>
    </Figure>
  );
}

function FirstOrder({ K = 1, T: Tp = 0.1, focus }: Props) {
  const [T, setT] = useSyncedState(Tp);
  const id = useId().replace(/:/g, '');
  const lay: Layout = {
    wMin: 0.1 / Tp, decades: 3, dbMax: 20, dbMin: -40, phMin: -90, phTicks: [0, -45, -90],
    ticks: [0.1, 1, 10, 100].map((m) => [m / Tp, String(Number((m / Tp).toPrecision(3)))] as [number, string]),
  };
  const xOf = (w: number) => X0 + ((Math.log10(w) - Math.log10(lay.wMin)) / lay.decades) * (X1 - X0);
  const yG = (db: number) => GY0 + ((20 - db) / 60) * (GY1 - GY0);
  const yP = (ph: number) => PY0 + (ph / -90) * (PY1 - PY0);
  const wc = 1 / T;
  const corner = emph(focus, 'corner', 'var(--bad)', 1.2);
  const gainE = emph(focus, 'gain', 'var(--cc)', 2.4);
  const phaseE = emph(focus, 'phase', 'var(--pw)', 2.4);
  const at = bodeFirstOrder(K, T, wc);
  const inRange = wc >= lay.wMin && wc <= lay.wMin * 10 ** lay.decades;
  const wLabel = Math.min(5 / T, lay.wMin * 10 ** lay.decades * 0.6);
  return (
    <Figure
      viewBox={VIEW}
      title="보드선도 (1차 지연요소)"
      caption={`절점 ω = 1/T = ${f1(wc)} rad/s · 절점에서 −3 dB, −45° · 이후 −20 dB/dec`}
      controls={<Slider label="시정수 T" min={0.02} max={1} step={0.01} value={T} onChange={setT} format={f2} />}
    >
      <Plots lay={lay} tf={`G(s) = ${K} / (1 + Ts)`} clipId={id} gainStyle={gainE} phaseStyle={phaseE} gain={(w) => bodeFirstOrder(K, T, w).magDb} phase={(w) => bodeFirstOrder(K, T, w).phaseDeg} />
      {inRange && (
        <g>
          <line x1={xOf(wc)} y1={GY0} x2={xOf(wc)} y2={PY1} stroke={corner.color} strokeWidth={corner.width} strokeDasharray="4 3" />
          <circle cx={xOf(wc)} cy={yG(at.magDb)} r={4} fill={corner.color} />
          <circle cx={xOf(wc)} cy={yP(at.phaseDeg)} r={4} fill={corner.color} />
          <text x={xOf(wc) + 5} y={GY1 + 13} fontSize="11" fill={corner.color}>ω=1/T</text>
          <text x={xOf(wc) + 7} y={yG(20 * Math.log10(K)) - 5} fontSize="11" fill={corner.color}>−3 dB</text>
          <text x={xOf(wc) + 7} y={yP(at.phaseDeg) - 6} fontSize="11" fill={corner.color}>−45°</text>
        </g>
      )}
      <text x={xOf(wLabel)} y={yG(bodeFirstOrder(K, T, wLabel).magDb) - 8} fontSize="11">−20 dB/dec</text>
    </Figure>
  );
}

function Integrator({ K: Kp = 10, focus }: Props) {
  const [K, setK] = useSyncedState(Kp);
  const id = useId().replace(/:/g, '');
  const lay: Layout = {
    wMin: 0.1, decades: 4, dbMax: 60, dbMin: -60, phMin: -180, phTicks: [0, -90, -180],
    ticks: [[0.1, '0.1'], [1, '1'], [10, '10'], [100, '100'], [1000, '1000']],
  };
  const xOf = (w: number) => X0 + ((Math.log10(w) - Math.log10(lay.wMin)) / lay.decades) * (X1 - X0);
  const yG = (db: number) => GY0 + ((60 - db) / 120) * (GY1 - GY0);
  const g1 = bodeIntegrator(K, 1).magDb;
  const g10 = bodeIntegrator(K, 10).magDb;
  const gainE = emph(focus, 'gain', 'var(--cc)', 2.4);
  const phaseE = emph(focus, 'phase', 'var(--pw)', 2.4);
  const slope = emph(focus, 'slope', 'var(--warn)', 1.6);
  const cross = emph(focus, 'crossover', 'var(--ok)', 1.6);
  const one = emph(focus, 'w1', 'var(--bad)', 1.6);
  const r = (key: string) => (isFocus(focus, key) ? 6.5 : 4);
  return (
    <Figure
      viewBox={VIEW}
      title="보드선도 (적분요소)"
      caption={`이득 = 20log(K/ω) · ω = ${K} 에서 0 dB · 위상은 항상 −90°`}
      controls={<Slider label="이득 K" min={1} max={50} step={1} value={K} onChange={setK} />}
    >
      <Plots lay={lay} tf="G(s) = K / s" clipId={id} gainStyle={gainE} phaseStyle={phaseE} gain={(w) => bodeIntegrator(K, w).magDb} phase={(w) => bodeIntegrator(K, w).phaseDeg} />
      <path d={`M${xOf(1)} ${yG(g1)} H${xOf(10)} V${yG(g10)}`} fill="none" stroke={slope.color} strokeWidth={slope.width} strokeDasharray="4 3" />
      {/* K 가 작으면 0 dB 선에 걸리므로 선 위로 올린다 */}
      <text x={xOf(10) + 6} y={K > 1 ? Math.min(yG(g1) + 10, yG(0) - 5) : yG(0) + 13} fontSize="11" fill={slope.color}>−20 dB/dec</text>
      <circle cx={xOf(1)} cy={yG(g1)} r={r('w1')} fill={one.color} />
      <text x={xOf(1) + 10} y={yG(g1) - 6} fontSize="11" fill={one.color}>{`ω = 1: ${Number(g1.toFixed(1))} dB`}</text>
      <circle cx={xOf(K)} cy={yG(0)} r={r('crossover')} fill={cross.color} />
      <text x={Math.max(xOf(K) - 4, X0 + 88)} y={yG(0) + 16} fontSize="11" textAnchor="end" fill={cross.color}>ω = K 에서 0 dB</text>
    </Figure>
  );
}

export default function Bode(props: Props) {
  if (props.model === 'integrator') return <Integrator {...props} />;
  return props.model === 'firstOrder' ? <FirstOrder {...props} /> : <Type1Third {...props} />;
}
