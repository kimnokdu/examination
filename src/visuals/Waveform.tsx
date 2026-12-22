import { Figure } from './common/Figure';
import { Slider } from './common/Slider';
import { Arrow } from './common/Arrow';
import { useSyncedState } from './common/useSyncedState';
import { emph, f1, f2, rad } from './common/geom';
import { svgSub } from './common/sub';
import { averageDc, MAX_ALPHA, plottedAverage, rectifiedSample, type RectifierKind } from './math/rectifier';
import { isFocus, type VisualBaseProps } from './types';

type Props = VisualBaseProps & {
  mode?: 'phase' | 'rectifier' | 'resonance' | string;
  phaseDeg?: number;
  labels?: [string, string];
  rectifier?: RectifierKind | string;
  alphaDeg?: number;
  /** 정류 모드: 교류 전압 실효값 [V]. 주면 캡션이 전압 값이 된다 */
  E?: number;
  q?: number;
};

const VIEW = '0 0 360 200';
const X0 = 30;
const W = 290; // 오른쪽에 Vm/√2 글자 자리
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

/** 가로축. 숫자는 파형이 지나가지 않는 그래프 맨 아래(numY)에 두고 눈금에서 옅은 세로선으로 잇는다 */
function TimeAxis({ y, numY }: { y: number; numY: number }) {
  return (
    <g>
      <line x1={X0} y1={y} x2={X0 + W + 6} y2={y} stroke="var(--line)" strokeWidth={1.2} />
      {[0, 1, 2, 3, 4].map((k) => (
        <g key={k}>
          <line x1={xOf(k * Math.PI)} y1={y - 3} x2={xOf(k * Math.PI)} y2={numY - 11} stroke="var(--line)" />
          <text x={xOf(k * Math.PI)} y={numY} fontSize="11" textAnchor="middle" fill="var(--muted)">{k === 0 ? '0' : k === 1 ? 'π' : `${k}π`}</text>
        </g>
      ))}
    </g>
  );
}

function Phase({ phaseDeg = 30, labels, focus }: Props) {
  const [phi, setPhi] = useSyncedState(phaseDeg);
  const y0 = 92;
  const A = 56;
  const yOf = (v: number) => y0 - A * v;
  const rms = emph(focus, 'rms', 'var(--muted)', 1.2);
  const ph = emph(focus, 'phase', 'var(--text)', 1.5);
  const [l1, l2] = labels ?? ['v', 'i'];
  const pr = rad(phi);
  // 진상이면 표시가 왼쪽 밖으로 나가므로 한 주기 뒤에 그린다
  const base = phi < 0 ? 2 * Math.PI : 0;
  const [m0, m1] = [xOf(base), xOf(base + pr)];
  return (
    <Figure
      viewBox={VIEW}
      title="정현파와 위상차"
      caption={phi === 0 ? `${l1}와 ${l2}는 동상` : `${l2}는 ${l1}보다 ${Math.abs(phi)}° ${phi > 0 ? '지연(지상)' : '앞섬(진상)'}`}
      controls={<Slider label="위상차" min={-90} max={90} step={1} value={phi} onChange={setPhi} format={(v) => `${v}°`} />}
    >
      <TimeAxis y={y0} numY={190} />
      {/* 실효값 기준선은 전압·전류 파형에서만 뜻이 있다 */}
      {!labels && (
        <g>
          <line x1={X0} y1={yOf(1)} x2={X0 + W} y2={yOf(1)} stroke="var(--line)" strokeDasharray="5 4" />
          <text x={X0 + W + 2} y={yOf(1) + 4} fontSize="11" fill="var(--muted)">{svgSub('V_m')}</text>
          <line x1={X0} y1={yOf(Math.SQRT1_2)} x2={X0 + W} y2={yOf(Math.SQRT1_2)} stroke={rms.color} strokeWidth={rms.width} strokeDasharray="5 4" />
          <text x={X0 + W + 2} y={yOf(Math.SQRT1_2) + 4} fontSize="11" fill={rms.color}>{svgSub('V_m/√2')}</text>
        </g>
      )}
      <path d={curve((t) => Math.sin(t), yOf)} fill="none" stroke="var(--cc)" strokeWidth={2.2} />
      <path d={curve((t) => Math.sin(t - pr), yOf)} fill="none" stroke="var(--pw)" strokeWidth={2.2} />
      {phi !== 0 && (
        <g>
          <line x1={m0} y1={y0} x2={m0} y2={166} stroke={ph.color} strokeDasharray="3 3" />
          <line x1={m1} y1={y0} x2={m1} y2={166} stroke={ph.color} strokeDasharray="3 3" />
          <Arrow x1={m0} y1={161} x2={m1} y2={161} color={ph.color} width={ph.width} head={6} />
          <text x={Math.max(m0, m1) + 6} y={165} fontSize="11" fill={ph.color}>{Math.abs(phi)}°</text>
        </g>
      )}
      <text x={X0 + 4} y={22} fontSize="12" fill="var(--cc)">{l1}</text>
      <text x={X0 + 22} y={22} fontSize="12" fill="var(--pw)">{l2}</text>
    </Figure>
  );
}

const KINDS: { id: RectifierKind; label: string }[] = [
  { id: 'half', label: '단상반파' },
  { id: 'full', label: '단상전파' },
  { id: 'threeHalf', label: '3상반파' },
  { id: 'threeFull', label: '3상전파' },
];
const isKind = (k: unknown): k is RectifierKind => KINDS.some((x) => x.id === k);
const isSingle = (k: RectifierKind) => k === 'half' || k === 'full';
/** 점호각 슬라이더의 최대. 단상은 150° 까지만 본다 */
const sliderMax = (k: RectifierKind) => Math.min(150, MAX_ALPHA[k]);

/** 캡션: E 를 모르면 E 의 배수로, 알면 대입식 → 전압 값으로 */
function formula(kind: RectifierKind, alpha: number, E: number | undefined): string {
  const e = E === undefined ? 'E' : ` × ${E}`;
  const cos = (deg: number) => (E === undefined ? (deg === alpha ? 'cosα' : `cos(α+${deg - alpha}°)`) : `cos${deg}°`);
  let body: string;
  if (isSingle(kind)) body = `${kind === 'half' ? '0.45' : '0.9'}${e}${E === undefined ? '' : ' ×'}${E === undefined ? '·' : ' '}(1 + ${cos(alpha)})/2`;
  else {
    const half = kind === 'threeHalf';
    const k = half ? '1.17' : '1.35';
    const knee = half ? 30 : 60;
    const times = E === undefined ? '·' : ' × ';
    if (alpha <= knee) body = `${k}${e}${times}${cos(alpha)}`;
    else {
      const head = half ? (E === undefined ? `(${k}/√3)E` : `${k}/√3${e}`) : `${k}${e}`;
      body = `${head}${times}(1 + ${cos(alpha + knee)})`;
    }
  }
  return E === undefined ? `E_d = ${body} = ${f2(averageDc(kind, 1, alpha))}E` : `E_d = ${body} = ${Math.round(averageDc(kind, E, alpha))} V`;
}

function Rectifier({ rectifier = 'full', alphaDeg = 0, E, focus }: Props) {
  const [kind, setKind] = useSyncedState<RectifierKind>(isKind(rectifier) ? rectifier : 'full');
  const [alpha, setAlpha] = useSyncedState(alphaDeg);
  const a = Math.max(0, Math.min(alpha, sliderMax(kind)));
  const y0 = 118;
  const A = 50;
  const yOf = (v: number) => y0 - A * v;
  const out = emph(focus, 'output', 'var(--accent)', 2.8);
  // 평균선과 점호각 표시는 강조해도 색을 바꾸지 않는다(강조색은 출력 파형의 색이라 묻힌다). 굵기와 글자 크기로 알린다
  const avg = { color: 'var(--bad)', width: isFocus(focus, 'average') ? 3.5 : 1.6 };
  const al = { color: 'var(--text)', width: isFocus(focus, 'alpha') ? 2.8 : 1.3 };
  const outFn = (t: number) => rectifiedSample(kind, t, a);
  const avgVal = plottedAverage(kind, a); // Vm=1 기준, 그려진 파형의 평균
  const inputs = isSingle(kind) ? [(t: number) => Math.sin(t)] : [0, -2 * Math.PI / 3, 2 * Math.PI / 3].map((s) => (t: number) => Math.sin(t + s));
  const area = `${curve(outFn, yOf, 480)}L${xOf(END)} ${y0} L${xOf(0)} ${y0} Z`;
  // 점호각을 재기 시작하는 점: 단상은 θ = 0, 3상은 자연 전류점 θ = 30°
  const start = isSingle(kind) ? 0 : Math.PI / 6;
  const [s0, s1] = [xOf(start), xOf(start + rad(a))];
  const showAlpha = a > 0 || isFocus(focus, 'alpha');
  // 평균선이 가로축에 가까우면 이름을 선 위로 올린다
  const avgY = yOf(avgVal) > y0 - 8 ? yOf(avgVal) - 5 : yOf(avgVal) + 4;
  return (
    <Figure
      viewBox="0 0 360 212"
      title="정류 파형"
      caption={formula(kind, a, typeof E === 'number' ? E : undefined)}
      controls={
        <>
          <div className="seg">
            {KINDS.map((k) => (
              <button type="button" key={k.id} aria-pressed={kind === k.id} onClick={() => { setKind(k.id); setAlpha(Math.min(a, sliderMax(k.id))); }}>{k.label}</button>
            ))}
          </div>
          <Slider label="점호각 α" min={0} max={sliderMax(kind)} step={1} value={a} onChange={setAlpha} format={(v) => `${v}°`} />
        </>
      }
    >
      <TimeAxis y={y0} numY={206} />
      {inputs.map((fn, i) => (
        <path key={i} d={curve(fn, yOf)} fill="none" stroke="var(--muted)" strokeWidth={1.2} opacity={0.6} />
      ))}
      <path d={area} fill={out.color} fillOpacity={0.18} stroke="none" />
      <path d={curve(outFn, yOf, 480)} fill="none" stroke={out.color} strokeWidth={out.width} />
      <line x1={X0} y1={yOf(avgVal)} x2={X0 + W} y2={yOf(avgVal)} stroke={avg.color} strokeWidth={avg.width} strokeDasharray="6 4" />
      <text x={X0 + W + 2} y={avgY} fontSize={isFocus(focus, 'average') ? 14 : 11} fill={avg.color}>{svgSub('E_d')}</text>
      {showAlpha && (
        <g>
          <line x1={s0} y1={28} x2={s0} y2={184} stroke={al.color} strokeWidth={al.width} strokeDasharray="3 3" />
          {a > 0 && <line x1={s1} y1={28} x2={s1} y2={184} stroke={al.color} strokeWidth={al.width} strokeDasharray="3 3" />}
          {a > 0 && <Arrow x1={s0} y1={179} x2={s1} y2={179} color={al.color} width={al.width} head={6} />}
          <text x={(a > 0 ? s1 : s0) + 6} y={183} fontSize={isFocus(focus, 'alpha') ? 14 : 12} fill={al.color}>{a > 0 ? 'α' : 'α = 0'}</text>
        </g>
      )}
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
  const f0 = emph(focus, 'f0', 'var(--muted)', 1.2);
  const bw = emph(focus, 'bandwidth', 'var(--bad)', 3);
  const s = Math.sqrt(1 / (Q * Q) + 4);
  const xl = (-1 / Q + s) / 2;
  const xh = (1 / Q + s) / 2;
  const yh = yOf(Math.SQRT1_2);
  return (
    <Figure
      viewBox={VIEW}
      title="공진곡선"
      caption={`대역폭 = f_0/Q = ${f2(1 / Q)}·f_0 (Q = ${f1(Q)})`}
      controls={<Slider label="Q" min={1} max={20} step={0.5} value={Q} onChange={setQ} format={f1} />}
    >
      <line x1={px0} y1={yb} x2={px1} y2={yb} stroke="var(--line)" strokeWidth={1.2} />
      <line x1={px0} y1={yb} x2={px0} y2={yOf(1.05)} stroke="var(--line)" strokeWidth={1.2} />
      {[0, 0.5, 1, 1.5, 2].map((x) => (
        <text key={x} x={xOf2(x)} y={yb + 14} fontSize="11" textAnchor="middle" fill="var(--muted)">{x}</text>
      ))}
      <text x={px1} y={yb + 28} fontSize="11" textAnchor="end" fill="var(--muted)">{svgSub('f/f_0')}</text>
      <text x={px0 + 4} y={yOf(1.05) + 8} fontSize="11" fill="var(--muted)">{svgSub('I/I_{max}')}</text>
      <line x1={xOf2(1)} y1={yb} x2={xOf2(1)} y2={yOf(1)} stroke={f0.color} strokeWidth={f0.width} strokeDasharray="4 3" />
      <text x={xOf2(1)} y={yb + 28} fontSize="11" textAnchor="middle" fill={isFocus(focus, 'f0') ? f0.color : 'currentColor'}>{svgSub('f_0')}</text>
      <line x1={px0} y1={yh} x2={px1} y2={yh} stroke="var(--line)" strokeDasharray="4 3" />
      <text x={px0 + 4} y={yh - 4} fontSize="11" fill="var(--muted)">0.707</text>
      <path d={d} fill="none" stroke="var(--cc)" strokeWidth={2.4} />
      <line x1={xOf2(xl)} y1={yh} x2={xOf2(xh)} y2={yh} stroke={bw.color} strokeWidth={bw.width} />
      <text x={xOf2(xh) + 12} y={yh - 8} fontSize="12" fill={bw.color}>{svgSub('Δf = f_0/Q')}</text>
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
