import { Figure } from './common/Figure';
import { Slider } from './common/Slider';
import { useSyncedState } from './common/useSyncedState';
import { emph, f1, f2 } from './common/geom';
import { dampingKind, firstOrderStep, overshoot, secondOrderStep } from './math/control';
import type { VisualBaseProps } from './types';

type Props = VisualBaseProps & { order?: 1 | 2 | number; tau?: number; zeta?: number; wn?: number };

const VIEW = '0 0 360 220';
const [PX0, PX1, PY0, PY1] = [40, 340, 190, 20]; // 값 0 → PY0, 값 2 → PY1
const yOf = (v: number) => PY0 + (Math.min(Math.max(v, 0), 2) / 2) * (PY1 - PY0);
const KO = { undamped: '무제동', under: '부족제동', critical: '임계제동', over: '과제동' } as const;

function Frame({ tMax, unit }: { tMax: number; unit: string }) {
  const xOf = (t: number) => PX0 + (t / tMax) * (PX1 - PX0);
  return (
    <g>
      <line x1={PX0} y1={PY0} x2={PX1} y2={PY0} stroke="var(--line)" strokeWidth={1.2} />
      <line x1={PX0} y1={PY0} x2={PX0} y2={PY1} stroke="var(--line)" strokeWidth={1.2} />
      {[0, 0.5, 1, 1.5, 2].map((v) => (
        <g key={v}>
          <line x1={PX0} y1={yOf(v)} x2={PX1} y2={yOf(v)} stroke="var(--line)" strokeWidth={0.5} />
          <text x={PX0 - 5} y={yOf(v) + 4} fontSize="10" textAnchor="end" fill="var(--muted)">{v}</text>
        </g>
      ))}
      {[0, 0.25, 0.5, 0.75, 1].map((k) => (
        <text key={k} x={xOf(k * tMax)} y={PY0 + 14} fontSize="10" textAnchor="middle" fill="var(--muted)">{f1(k * tMax)}</text>
      ))}
      <text x={PX1} y={PY0 + 28} fontSize="10" textAnchor="end" fill="var(--muted)">{unit}</text>
    </g>
  );
}

function path(fn: (t: number) => number, tMax: number, n = 300) {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * tMax;
    d += `${i === 0 ? 'M' : 'L'}${(PX0 + (t / tMax) * (PX1 - PX0)).toFixed(1)} ${yOf(fn(t)).toFixed(1)} `;
  }
  return d;
}

function First({ tau: tauProp = 1, focus }: Props) {
  const [tau, setTau] = useSyncedState(tauProp);
  const tMax = 5 * tauProp;
  const xOf = (t: number) => PX0 + (t / tMax) * (PX1 - PX0);
  const fin = emph(focus, 'final', 'var(--muted)');
  const tc = emph(focus, 'tau', 'var(--bad)');
  const v = firstOrderStep(tau, tau);
  return (
    <Figure
      viewBox={VIEW}
      title="1차계 계단응답"
      caption={`τ = ${f2(tau)} → t = τ 에서 ${f1(v * 100)}%, t = 5τ 에서 ${f1(firstOrderStep(5 * tau, tau) * 100)}%`}
      controls={<Slider label="시정수 τ" min={0.2} max={3} step={0.1} value={tau} onChange={setTau} format={f1} />}
    >
      <Frame tMax={tMax} unit="t" />
      <line x1={PX0} y1={yOf(1)} x2={PX1} y2={yOf(1)} stroke={fin.color} strokeWidth={fin.width === 2 ? 1.2 : fin.width} strokeDasharray="5 4" />
      <text x={PX1} y={yOf(1) - 4} fontSize="10" textAnchor="end" fill={fin.color === 'var(--muted)' ? 'currentColor' : fin.color}>최종값 1</text>
      <path d={path((t) => firstOrderStep(t, tau), tMax)} fill="none" stroke="var(--cc)" strokeWidth={2.6} />
      {tau <= tMax && (
        <g>
          <line x1={xOf(tau)} y1={PY0} x2={xOf(tau)} y2={yOf(v)} stroke={tc.color} strokeWidth={tc.width === 2 ? 1.4 : tc.width} strokeDasharray="4 3" />
          <line x1={PX0} y1={yOf(v)} x2={xOf(tau)} y2={yOf(v)} stroke={tc.color} strokeWidth={tc.width === 2 ? 1.4 : tc.width} strokeDasharray="4 3" />
          <circle cx={xOf(tau)} cy={yOf(v)} r={4} fill={tc.color} />
          <text x={xOf(tau) + 6} y={yOf(v) + 16} fontSize="11" fill={tc.color}>63.2%</text>
          <text x={xOf(tau)} y={PY0 - 4} fontSize="11" textAnchor="middle" fill={tc.color}>τ</text>
        </g>
      )}
    </Figure>
  );
}

function Second({ zeta: zetaProp = 0.5, wn: wnProp = 4, focus }: Props) {
  const [zeta, setZeta] = useSyncedState(zetaProp);
  const [wn, setWn] = useSyncedState(wnProp);
  const tMax = Math.min(12 / wnProp, Math.max(8 / (zetaProp * wnProp), 6 / wnProp));
  const xOf = (t: number) => PX0 + (t / tMax) * (PX1 - PX0);
  const kind = dampingKind(zeta);
  const mp = overshoot(zeta);
  const fin = emph(focus, 'final', 'var(--muted)');
  const pk = emph(focus, 'peak', 'var(--bad)');
  const os = emph(focus, 'overshoot', 'var(--bad)');
  const tp = zeta < 1 ? Math.PI / (wn * Math.sqrt(1 - zeta * zeta)) : Infinity;
  const showPeak = zeta < 1 && tp <= tMax;
  return (
    <Figure
      viewBox={VIEW}
      title="2차계 계단응답"
      caption={`${KO[kind]} · ζ = ${f2(zeta)} · ωn = ${f1(wn)} · Mp = ${f1(mp * 100)}%`}
      controls={
        <>
          <Slider label="감쇠비 ζ" min={0} max={2} step={0.05} value={zeta} onChange={setZeta} format={f2} />
          <Slider label="고유 ωn" min={1} max={10} step={0.5} value={wn} onChange={setWn} format={f1} />
        </>
      }
    >
      <Frame tMax={tMax} unit="t" />
      <line x1={PX0} y1={yOf(1)} x2={PX1} y2={yOf(1)} stroke={fin.color} strokeWidth={fin.width === 2 ? 1.2 : fin.width} strokeDasharray="5 4" />
      <text x={PX1} y={yOf(1) + 12} fontSize="10" textAnchor="end" fill={fin.color === 'var(--muted)' ? 'currentColor' : fin.color}>최종값 1</text>
      <path d={path((t) => secondOrderStep(t, zeta, wn), tMax)} fill="none" stroke="var(--cc)" strokeWidth={2.6} />
      {showPeak && (
        <g>
          <line x1={xOf(tp)} y1={yOf(1)} x2={xOf(tp)} y2={yOf(1 + mp)} stroke={os.color} strokeWidth={os.width === 2 ? 2.2 : os.width} />
          <circle cx={xOf(tp)} cy={yOf(1 + mp)} r={4} fill={pk.color} />
          <text x={Math.min(xOf(tp) + 8, PX1 - 70)} y={yOf(1 + mp) - 6} fontSize="11" fill={pk.color}>Mp = {f1(mp * 100)}%</text>
        </g>
      )}
    </Figure>
  );
}

export default function StepResponse(props: Props) {
  return props.order === 1 ? <First {...props} /> : <Second {...props} />;
}
