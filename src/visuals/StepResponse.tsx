import { Figure } from './common/Figure';
import { Slider } from './common/Slider';
import { svgSub } from './common/sub';
import { spotPicker, type Segment, type Spot } from './common/spots';
import { useSyncedState } from './common/useSyncedState';
import { emph, f1, f2 } from './common/geom';
import { dampingKind, firstOrderStep, overshoot, secondOrderStep } from './math/control';
import { isFocus, type VisualBaseProps } from './types';

type Props = VisualBaseProps & { order?: 1 | 2 | number; tau?: number; gain?: number; zeta?: number; wn?: number };

const VIEW = '0 0 360 220';
const [PX0, PX1, PY0, PY1] = [40, 340, 190, 20]; // 값 0 → PY0, 값 2 → PY1
/** 세로축은 0 ~ max (2차계는 2, 1차계는 1.2·gain) */
const yOf = (v: number, max = 2) => PY0 + Math.min(Math.max(v / max, 0), 1) * (PY1 - PY0);
const tick = (v: number) => Number(v.toFixed(2));
const KO = { undamped: '무제동', under: '부족제동', critical: '임계제동', over: '과제동' } as const;

const quarters = (tMax: number) => [0, 0.25, 0.5, 0.75, 1].map((k) => [k * tMax, String(tick(k * tMax))] as const);

function Frame({ tMax, unit, yMax = 2, yTicks = [0, 0.5, 1, 1.5, 2], tTicks = quarters(tMax) }: {
  tMax: number; unit: string; yMax?: number; yTicks?: number[]; tTicks?: readonly (readonly [number, string])[];
}) {
  const xOf = (t: number) => PX0 + (t / tMax) * (PX1 - PX0);
  return (
    <g>
      <line x1={PX0} y1={PY0} x2={PX1} y2={PY0} stroke="var(--line)" strokeWidth={1.2} />
      <line x1={PX0} y1={PY0} x2={PX0} y2={PY1} stroke="var(--line)" strokeWidth={1.2} />
      {yTicks.map((v) => (
        <g key={v}>
          <line x1={PX0} y1={yOf(v, yMax)} x2={PX1} y2={yOf(v, yMax)} stroke="var(--line)" strokeWidth={0.5} />
          <text x={PX0 - 5} y={yOf(v, yMax) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{v}</text>
        </g>
      ))}
      {tTicks.map(([t, label]) => (
        <text key={t} x={xOf(t)} y={PY0 + 14} fontSize="11" textAnchor="middle" fill="var(--muted)">{label}</text>
      ))}
      <text x={PX1} y={PY0 + 28} fontSize="11" textAnchor="end" fill="var(--muted)">{unit}</text>
    </g>
  );
}

const points = (fn: (t: number) => number, tMax: number, max = 2, n = 300): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => [PX0 + (i / n) * (PX1 - PX0), yOf(fn((i / n) * tMax), max)]);
const path = (pts: [number, number][]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;

function First({ tau: tauProp = 1, gain = 1, focus }: Props) {
  const [tau, setTau] = useSyncedState(tauProp);
  const tMax = 5 * tauProp;
  const xOf = (t: number) => PX0 + (t / tMax) * (PX1 - PX0);
  const fin = emph(focus, 'final', 'var(--muted)', 1.2);
  const tc = emph(focus, 'tau', 'var(--bad)', 1.4);
  const v = firstOrderStep(tau, tau);
  const room = xOf(tau) < 320; // 오른쪽 끝에 가까우면 "63.2%" 를 점의 왼쪽 아래에 쓴다
  const yMax = 1.2 * gain;
  const y = (val: number) => yOf(val * gain, yMax); // val: 최종값을 1 로 한 값
  const yTicks = [0, 1, 2, 3, 4, 5, 6].map((i) => tick((i * gain) / 5));
  const tTicks = [0, 1, 2, 3, 4, 5].map((i) => [i * tauProp, String(tick(i * tauProp))] as const);
  const line = emph(focus, 'curve', 'var(--cc)', 2.6);
  const init = emph(focus, 'initial', 'var(--cc)', 2);
  return (
    <Figure
      viewBox={VIEW}
      title="1차계 계단응답"
      caption={gain === 1
        ? `τ = ${f2(tau)} → t = τ 에서 ${f1(v * 100)}%, t = 5τ 에서 ${f1(firstOrderStep(5 * tau, tau) * 100)}%`
        : `f(t) = ${gain}(1 − e^(−t/${f2(tau)})) → t = ∞ 에서 ${gain}`}
      controls={<Slider label="시정수 τ" min={0.2} max={3} step={0.1} value={tau} onChange={setTau} format={f1} />}
    >
      <Frame tMax={tMax} unit="t" yMax={yMax} yTicks={yTicks} tTicks={tTicks} />
      <line x1={PX0} y1={y(1)} x2={PX1} y2={y(1)} stroke={fin.color} strokeWidth={fin.width} strokeDasharray="5 4" />
      <text x={PX1} y={y(1) - 4} fontSize="11" textAnchor="end" fill={isFocus(focus, 'final') ? fin.color : 'currentColor'}>{`최종값 ${gain}`}</text>
      <path d={path(points((t) => gain * firstOrderStep(t, tau), tMax, yMax))} fill="none" stroke={line.color} strokeWidth={line.width} />
      {(gain !== 1 || isFocus(focus, 'initial')) && (
        <g>
          <circle cx={PX0} cy={PY0} r={3.5} fill={init.color} />
          <text x={PX0 - 10} y={PY0 + 28} fontSize="11" fill={init.color}>초기값 0</text>
        </g>
      )}
      {tau <= tMax && (
        <g>
          <line x1={xOf(tau)} y1={PY0} x2={xOf(tau)} y2={y(v)} stroke={tc.color} strokeWidth={tc.width} strokeDasharray="4 3" />
          <line x1={PX0} y1={y(v)} x2={xOf(tau)} y2={y(v)} stroke={tc.color} strokeWidth={tc.width} strokeDasharray="4 3" />
          <circle cx={xOf(tau)} cy={y(v)} r={4} fill={tc.color} />
          <text x={xOf(tau) + (room ? 6 : -6)} y={y(v) + (room ? 16 : 26)} fontSize="11" textAnchor={room ? 'start' : 'end'} fill={tc.color}>63.2%</text>
          <text x={xOf(tau) + 5} y={PY0 - 4} fontSize="11" fill={tc.color}>τ</text>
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
  const fin = emph(focus, 'final', 'var(--muted)', 1.2);
  const pk = emph(focus, 'peak', 'var(--bad)');
  const os = emph(focus, 'overshoot', 'var(--bad)', 2.2);
  const tp = zeta < 1 ? Math.PI / (wn * Math.sqrt(1 - zeta * zeta)) : Infinity;
  const showPeak = zeta < 1 && tp <= tMax;
  const mpAt: Spot = [Math.min(xOf(tp) + 8, PX1 - 70), yOf(1 + mp) - 9, 'start'];
  const curve = points((t) => secondOrderStep(t, zeta, wn), tMax);
  // "최종값 1" 은 점선 옆에서 응답 곡선이 비켜 가는 곳에. 촘촘히 진동해 빈 곳이 없으면 가로축 아래
  const place = spotPicker(curve.slice(1).map(([x, y], i): Segment => [curve[i][0], curve[i][1], x, y]));
  if (showPeak) place(66, [mpAt]);
  const finAt = place(48, [...[1, 0.85, 0.7, 0.55, 0.4].flatMap((k): Spot[] => {
    const x = PX0 + k * (PX1 - PX0);
    return [[x, yOf(1) + 13, 'end'], [x, yOf(1) - 5, 'end']];
  }), [PX0 + 48, PY0 + 28, 'end']]) ?? [PX0 + 48, PY0 + 28, 'end'];
  return (
    <Figure
      viewBox={VIEW}
      title="2차계 계단응답"
      caption={`${KO[kind]} · ζ = ${f2(zeta)} · ω_n = ${f1(wn)} · M_p = ${f1(mp * 100)}%`}
      controls={
        <>
          <Slider label="감쇠비 ζ" min={0} max={2} step={0.05} value={zeta} onChange={setZeta} format={f2} />
          <Slider label="고유 ω_n" min={1} max={10} step={0.5} value={wn} onChange={setWn} format={f1} />
        </>
      }
    >
      <Frame tMax={tMax} unit="t" />
      <line x1={PX0} y1={yOf(1)} x2={PX1} y2={yOf(1)} stroke={fin.color} strokeWidth={fin.width} strokeDasharray="5 4" />
      <text x={finAt[0]} y={finAt[1]} fontSize="11" textAnchor={finAt[2]} fill={isFocus(focus, 'final') ? fin.color : 'currentColor'}>최종값 1</text>
      <path d={path(curve)} fill="none" stroke="var(--cc)" strokeWidth={2.6} />
      {showPeak && (
        <g>
          <line x1={xOf(tp)} y1={yOf(1)} x2={xOf(tp)} y2={yOf(1 + mp)} stroke={os.color} strokeWidth={os.width} />
          <circle cx={xOf(tp)} cy={yOf(1 + mp)} r={4} fill={pk.color} />
          <text x={mpAt[0]} y={mpAt[1]} fontSize="11" fill={pk.color}>{svgSub(`M_p = ${f1(mp * 100)}%`)}</text>
        </g>
      )}
    </Figure>
  );
}

export default function StepResponse(props: Props) {
  return props.order === 1 ? <First {...props} /> : <Second {...props} />;
}
