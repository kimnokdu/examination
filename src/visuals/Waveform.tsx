import { Figure } from './common/Figure';
import { Slider } from './common/Slider';
import { Arrow } from './common/Arrow';
import { useSyncedState } from './common/useSyncedState';
import { emph, f1, f2, rad } from './common/geom';
import { averageDc, rectifiedSample, type RectifierKind } from './math/rectifier';
import type { VisualBaseProps } from './types';

type Props = VisualBaseProps & {
  mode?: 'phase' | 'rectifier' | 'resonance' | string;
  phaseDeg?: number;
  labels?: [string, string];
  rectifier?: RectifierKind | string;
  alphaDeg?: number;
  q?: number;
};

const VIEW = '0 0 360 200';
const X0 = 30;
const W = 310;
const END = 4 * Math.PI;
const xOf = (th: number) => X0 + (th / END) * W;

function curve(fn: (th: number) => number, yOf: (v: number) => number, n = 240): string {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const th = (i / n) * END;
    d += `${i === 0 ? 'M' : 'L'}${xOf(th).toFixed(1)} ${yOf(fn(th)).toFixed(1)} `;
  }
  return d;
}

function TimeAxis({ y }: { y: number }) {
  return (
    <g>
      <line x1={X0} y1={y} x2={X0 + W + 6} y2={y} stroke="var(--line)" strokeWidth={1.2} />
      {[0, 1, 2, 3, 4].map((k) => (
        <g key={k}>
          <line x1={xOf(k * Math.PI)} y1={y - 3} x2={xOf(k * Math.PI)} y2={y + 3} stroke="var(--line)" />
          <text x={xOf(k * Math.PI)} y={y + 15} fontSize="10" textAnchor="middle" fill="var(--muted)">{k === 0 ? '0' : k === 1 ? 'π' : `${k}π`}</text>
        </g>
      ))}
    </g>
  );
}

function Phase({ phaseDeg = 30, labels = ['v', 'i'], focus }: Props) {
  const [phi, setPhi] = useSyncedState(phaseDeg);
  const y0 = 100;
  const A = 60;
  const yOf = (v: number) => y0 - A * v;
  const rms = emph(focus, 'rms');
  const ph = emph(focus, 'phase');
  const [l1, l2] = labels;
  const pr = rad(phi);
  return (
    <Figure
      viewBox={VIEW}
      title="정현파와 위상차"
      caption={phi === 0 ? `${l1}와 ${l2}는 동상` : `${l2}는 ${l1}보다 ${Math.abs(phi)}° ${phi > 0 ? '지연(지상)' : '앞섬(진상)'}`}
      controls={<Slider label="위상차" min={-90} max={90} step={1} value={phi} onChange={setPhi} format={(v) => `${v}°`} />}
    >
      <TimeAxis y={y0} />
      <line x1={X0} y1={yOf(1)} x2={X0 + W} y2={yOf(1)} stroke="var(--line)" strokeDasharray="5 4" />
      <text x={X0 + W + 2} y={yOf(1) + 4} fontSize="10" fill="var(--muted)">Vm</text>
      <line x1={X0} y1={yOf(Math.SQRT1_2)} x2={X0 + W} y2={yOf(Math.SQRT1_2)} stroke={rms.color === 'currentColor' ? 'var(--muted)' : rms.color} strokeWidth={rms.width === 2 ? 1.2 : rms.width} strokeDasharray="5 4" />
      <text x={X0 + W + 2} y={yOf(Math.SQRT1_2) + 4} fontSize="10" fill={rms.color === 'currentColor' ? 'var(--muted)' : rms.color}>Vm/√2</text>
      <path d={curve((t) => Math.sin(t), yOf)} fill="none" stroke="var(--cc)" strokeWidth={2.2} />
      <path d={curve((t) => Math.sin(t - pr), yOf)} fill="none" stroke="var(--pw)" strokeWidth={2.2} />
      {phi !== 0 && (
        <g>
          <line x1={xOf(0)} y1={y0} x2={xOf(0)} y2={y0 + 32} stroke={ph.color === 'currentColor' ? 'var(--muted)' : ph.color} strokeDasharray="3 3" />
          <line x1={xOf(pr)} y1={y0} x2={xOf(pr)} y2={y0 + 32} stroke={ph.color === 'currentColor' ? 'var(--muted)' : ph.color} strokeDasharray="3 3" />
          <Arrow x1={xOf(0)} y1={y0 + 28} x2={xOf(pr)} y2={y0 + 28} color={ph.color === 'currentColor' ? 'var(--text)' : ph.color} width={ph.width === 2 ? 1.5 : ph.width} head={6} />
          <text x={(xOf(0) + xOf(pr)) / 2} y={y0 + 44} fontSize="11" textAnchor="middle" fill={ph.color === 'currentColor' ? 'var(--text)' : ph.color}>{Math.abs(phi)}°</text>
        </g>
      )}
      <text x={X0 + 4} y={22} fontSize="12" fill="var(--cc)">{l1}</text>
      <text x={X0 + 22} y={22} fontSize="12" fill="var(--pw)">{l2}</text>
    </Figure>
  );
}

const KINDS: { id: RectifierKind; label: string; single: boolean }[] = [
  { id: 'half', label: '단상반파', single: true },
  { id: 'full', label: '단상전파', single: true },
  { id: 'threeHalf', label: '3상반파', single: false },
  { id: 'threeFull', label: '3상전파', single: false },
];
const isKind = (k: unknown): k is RectifierKind => KINDS.some((x) => x.id === k);
const FORMULA: Record<RectifierKind, string> = {
  half: 'Ed = 0.45E·(1+cosα)/2',
  full: 'Ed = 0.9E·(1+cosα)/2',
  threeHalf: 'Ed = 1.17E·cosα',
  threeFull: 'Ed = 1.35E·cosα',
};

function Rectifier({ rectifier = 'full', alphaDeg = 0, focus }: Props) {
  const [kind, setKind] = useSyncedState<RectifierKind>(isKind(rectifier) ? rectifier : 'full');
  const [alpha, setAlpha] = useSyncedState(alphaDeg);
  const single = kind === 'half' || kind === 'full';
  const a = single ? alpha : 0;
  const y0 = 100;
  const A = 50;
  const yOf = (v: number) => y0 - A * v;
  const out = emph(focus, 'output', 'var(--accent)');
  const avg = emph(focus, 'average', 'var(--bad)');
  const outFn = (t: number) => rectifiedSample(kind, t, a);
  const avgVal = averageDc(kind, Math.SQRT1_2, a); // Vm=1 기준 (E = Vm/√2)
  const inputs = single ? [(t: number) => Math.sin(t)] : [0, -2 * Math.PI / 3, 2 * Math.PI / 3].map((s) => (t: number) => Math.sin(t + s));
  const area = `${curve(outFn, yOf)}L${xOf(END)} ${y0} L${xOf(0)} ${y0} Z`;
  return (
    <Figure
      viewBox={VIEW}
      title="정류 파형"
      caption={`${FORMULA[kind]} = ${f2(averageDc(kind, 1, a))}E`}
      controls={
        <>
          <div className="seg">
            {KINDS.map((k) => (
              <button type="button" key={k.id} aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>{k.label}</button>
            ))}
          </div>
          {single && <Slider label="점호각 α" min={0} max={150} step={1} value={alpha} onChange={setAlpha} format={(v) => `${v}°`} />}
        </>
      }
    >
      <TimeAxis y={y0} />
      {inputs.map((fn, i) => (
        <path key={i} d={curve(fn, yOf)} fill="none" stroke="var(--muted)" strokeWidth={1.2} opacity={0.6} />
      ))}
      <path d={area} fill={out.color} fillOpacity={0.18} stroke="none" />
      <path d={curve(outFn, yOf)} fill="none" stroke={out.color} strokeWidth={out.width === 2 ? 2.8 : out.width} />
      <line x1={X0} y1={yOf(avgVal)} x2={X0 + W} y2={yOf(avgVal)} stroke={avg.color} strokeWidth={avg.width === 2 ? 1.6 : avg.width} strokeDasharray="6 4" />
      <text x={X0 + W + 2} y={yOf(avgVal) + 4} fontSize="11" fill={avg.color}>Ed</text>
      <text x={X0 + 4} y={20} fontSize="12" fill={out.color}>출력 {KINDS.find((k) => k.id === kind)?.label}</text>
    </Figure>
  );
}

function Resonance({ q = 5, focus }: Props) {
  const [Q, setQ] = useSyncedState(q);
  const [px0, px1, yb, h] = [36, 340, 170, 130];
  const xOf2 = (x: number) => px0 + (x / 2) * (px1 - px0);
  const yOf = (v: number) => yb - h * v;
  const amp = (x: number) => 1 / Math.sqrt(1 + Q * Q * (x - 1 / x) ** 2);
  let d = '';
  const n = 300;
  for (let i = 0; i <= n; i++) {
    const x = 0.02 + (i / n) * 1.98;
    d += `${i === 0 ? 'M' : 'L'}${xOf2(x).toFixed(1)} ${yOf(amp(x)).toFixed(1)} `;
  }
  const f0 = emph(focus, 'f0', 'var(--muted)');
  const bw = emph(focus, 'bandwidth', 'var(--bad)');
  const s = Math.sqrt(1 / (Q * Q) + 4);
  const xl = (-1 / Q + s) / 2;
  const xh = (1 / Q + s) / 2;
  const yh = yOf(Math.SQRT1_2);
  return (
    <Figure
      viewBox={VIEW}
      title="공진곡선"
      caption={`대역폭 = f0/Q = ${f2(1 / Q)}·f0 (Q = ${f1(Q)})`}
      controls={<Slider label="Q" min={1} max={20} step={0.5} value={Q} onChange={setQ} format={f1} />}
    >
      <line x1={px0} y1={yb} x2={px1} y2={yb} stroke="var(--line)" strokeWidth={1.2} />
      <line x1={px0} y1={yb} x2={px0} y2={yOf(1.05)} stroke="var(--line)" strokeWidth={1.2} />
      {[0, 0.5, 1, 1.5, 2].map((x) => (
        <text key={x} x={xOf2(x)} y={yb + 14} fontSize="10" textAnchor="middle" fill="var(--muted)">{x}</text>
      ))}
      <text x={px1} y={yb + 28} fontSize="10" textAnchor="end" fill="var(--muted)">f/f₀</text>
      <text x={px0 + 4} y={yOf(1.05) + 8} fontSize="10" fill="var(--muted)">I/Imax</text>
      <line x1={xOf2(1)} y1={yb} x2={xOf2(1)} y2={yOf(1)} stroke={f0.color} strokeWidth={f0.width === 2 ? 1.2 : f0.width} strokeDasharray="4 3" />
      <text x={xOf2(1)} y={yb + 28} fontSize="11" textAnchor="middle" fill={f0.color === 'var(--muted)' ? 'currentColor' : f0.color}>f₀</text>
      <line x1={px0} y1={yh} x2={px1} y2={yh} stroke="var(--line)" strokeDasharray="4 3" />
      <text x={px0 + 4} y={yh - 4} fontSize="10" fill="var(--muted)">0.707</text>
      <path d={d} fill="none" stroke="var(--cc)" strokeWidth={2.4} />
      <line x1={xOf2(xl)} y1={yh} x2={xOf2(xh)} y2={yh} stroke={bw.color} strokeWidth={bw.width === 2 ? 3 : bw.width + 1} />
      <text x={xOf2(xh) + 12} y={yh - 8} fontSize="12" fill={bw.color}>Δf = f₀/Q</text>
    </Figure>
  );
}

export default function Waveform(props: Props) {
  switch (props.mode) {
    case 'rectifier': return <Rectifier {...props} />;
    case 'resonance': return <Resonance {...props} />;
    default: return <Phase {...props} />;
  }
}
