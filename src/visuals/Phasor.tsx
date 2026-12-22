import { Figure } from './common/Figure';
import { Slider } from './common/Slider';
import { Arrow } from './common/Arrow';
import { svgSub } from './common/sub';
import { useSyncedState } from './common/useSyncedState';
import { arcPath, emph, f1, f2, polar, rad } from './common/geom';
import type { VisualBaseProps } from './types';
import { isFocus } from './types';

export type PhasorMode = 'vi' | 'power' | 'threePhase' | 'rlc' | 'syncGen' | 'groundFault';

type Props = VisualBaseProps & {
  mode?: PhasorMode | string;
  angleDeg?: number;
  improveDeg?: number;
  xs?: number;
  xl?: number;
  xc?: number;
  showOperator?: boolean;
  fault?: boolean;
};

const VIEW = '0 0 360 260';
const U = 100;
const tan = (deg: number) => Math.tan(rad(deg));

function Axis({ ox, oy }: { ox: number; oy: number }) {
  return <line x1={ox - 20} y1={oy} x2={ox + 230} y2={oy} stroke="var(--line)" strokeWidth={1} />;
}

function VI({ angleDeg = 30, focus }: Props) {
  const [th, setTh] = useSyncedState(angleDeg);
  const [ox, oy] = [120, 140];
  const [ix, iy] = polar(ox, oy, 0.8 * U, -th);
  const footX = ox + 0.8 * U * Math.cos(rad(th));
  const V = emph(focus, 'V', 'var(--cc)');
  const I = emph(focus, 'I', 'var(--pw)');
  const P = emph(focus, 'P', 'var(--ok)');
  const Q = emph(focus, 'Q', 'var(--warn)');
  const T = emph(focus, 'theta');
  const [lx, ly] = polar(ox, oy, 36, -th / 2);
  const qLen = Math.abs(iy - oy);
  return (
    <Figure
      viewBox={VIEW}
      title="전압·전류 페이저"
      caption={`cosθ = ${f2(Math.cos(rad(th)))} · P = VI cosθ · Q = VI sinθ (${th > 0 ? '지상' : th < 0 ? '진상' : '동상'})`}
      controls={<Slider label="위상각 θ" min={-90} max={90} step={1} value={th} onChange={setTh} format={(v) => `${v}°`} />}
    >
      <Axis ox={ox} oy={oy} />
      <line x1={ox} y1={oy} x2={footX} y2={oy} stroke={P.color} strokeWidth={7} opacity={0.35} />
      <line x1={footX} y1={oy} x2={ix} y2={iy} stroke={Q.color} strokeWidth={Q.width} strokeDasharray="4 3" />
      <Arrow x1={ox} y1={oy} x2={ox + U} y2={oy} color={V.color} width={V.width} label="V" />
      <Arrow x1={ox} y1={oy} x2={ix} y2={iy} color={I.color} width={I.width} label="I" />
      <path d={arcPath(ox, oy, 24, 0, -th)} stroke={T.color} strokeWidth={T.width} fill="none" />
      <text x={lx} y={ly + 4} fontSize="13" stroke="none" fill={T.color} textAnchor="middle">θ</text>
      <text x={(ox + footX) / 2} y={oy + (th >= 0 ? -10 : 18)} fontSize="12" fill={P.color} textAnchor="middle">P</text>
      {/* Q 가 아주 짧으면 숨기고, 짧으면 I 글자를 피해 점선 왼쪽에 둔다 */}
      {qLen >= 14 && <text x={qLen < 20 ? footX - 5 : footX + 6} y={(oy + iy) / 2 + 4} fontSize="12" fill={Q.color} textAnchor={qLen < 20 ? 'end' : 'start'}>Q</text>}
    </Figure>
  );
}

function PowerTriangle({ angleDeg = 30, improveDeg, focus }: Props) {
  const [t1, setT1] = useSyncedState(angleDeg);
  const [t2raw, setT2] = useSyncedState<number | undefined>(improveDeg);
  const t2 = t2raw === undefined ? undefined : Math.min(t2raw, t1);
  const [ox, oy] = [30, 215];
  const pLen = Math.min(250, 150 / Math.max(tan(t1), 0.001));
  const q1 = pLen * tan(t1);
  const q2 = t2 === undefined ? 0 : pLen * tan(t2);
  const xr = ox + pLen;
  const P = emph(focus, 'P', 'var(--ok)');
  const Q = emph(focus, 'Q', 'var(--warn)');
  const S = emph(focus, 'S', 'var(--cc)');
  const Qc = emph(focus, 'Qc', 'var(--bad)');
  // S′ 는 점선 아래에 두되, θ1 글자 자리까지 내려오면 점선 끝의 오른쪽(Q·Qc 글자 바깥)으로 옮긴다
  const under: [number, number] = [ox + pLen * 0.6, oy - q2 * 0.6 + 14];
  const [sx, sy] = under[0] < ox + 52 && under[1] > oy - 20 ? [xr + 34, oy - q2 + 4] : under;
  const caption =
    t2 === undefined
      ? `cosθ = ${f2(Math.cos(rad(t1)))} · Q = P·tanθ = ${f2(tan(t1))}P`
      : `Q_c = P(tanθ₁ − tanθ₂) = ${f2(tan(t1) - tan(t2))}P`;
  return (
    <Figure
      viewBox={VIEW}
      title="전력 삼각형"
      caption={caption}
      controls={
        <>
          <Slider label="θ₁" min={0} max={80} step={1} value={t1} onChange={setT1} format={(v) => `${v}°`} />
          {t2 !== undefined && (
            <Slider label="θ₂" min={0} max={80} step={1} value={t2} onChange={setT2} format={(v) => `${v}°`} />
          )}
        </>
      }
    >
      <Arrow x1={ox} y1={oy} x2={xr} y2={oy} color={P.color} width={P.width} />
      <Arrow x1={xr} y1={oy} x2={xr} y2={oy - q1} color={Q.color} width={Q.width} />
      <Arrow x1={ox} y1={oy} x2={xr} y2={oy - q1} color={S.color} width={S.width} />
      <text x={ox + pLen / 2} y={oy + 16} textAnchor="middle" fill={P.color}>P</text>
      <text x={xr + 8} y={oy - q1 / 2} fill={Q.color}>Q</text>
      <text x={ox + pLen / 2 - 14} y={oy - q1 / 2 - 8} textAnchor="end" fill={S.color}>S</text>
      <path d={arcPath(ox, oy, 28, 0, t1)} fill="none" stroke="currentColor" strokeWidth={1.5} />
      <text x={ox + 36} y={oy - 6} fontSize="11">θ₁</text>
      {t2 !== undefined && (
        <>
          <Arrow x1={ox} y1={oy} x2={xr} y2={oy - q2} color="var(--accent)" width={2} dashed />
          <text x={sx} y={sy} fontSize="12" fill="var(--accent)">S′</text>
          <line x1={xr + 6} y1={oy - q2} x2={xr + 6} y2={oy - q1} stroke={Qc.color} strokeWidth={Qc.width + 3} />
          <text x={xr + 14} y={oy - (q1 + q2) / 2 + 4} fill={Qc.color}>{svgSub('Q_c')}</text>
        </>
      )}
    </Figure>
  );
}

function ThreePhase({ focus, showOperator }: Props) {
  const [showLine, setShowLine] = useSyncedState(isFocus(focus, 'line'));
  const [ox, oy] = [120, 140];
  const L = 75;
  const ph = emph(focus, 'phase', 'var(--cc)');
  const ln = emph(focus, 'line', 'var(--accent)');
  const op = emph(focus, 'operator');
  const [ax, ay] = polar(ox, oy, L, 0);
  const [bx, by] = polar(ox, oy, L, -120);
  const [cx, cy] = polar(ox, oy, L, 120);
  const opOn = showOperator || isFocus(focus, 'operator');
  return (
    <Figure
      viewBox={VIEW}
      title="3상 전압 페이저"
      caption={showLine ? 'V_{ab} = V_a − V_b = √3·V_p ∠30° (선간전압이 상전압보다 30° 앞섬)' : '상전압 V_a, V_b, V_c: 크기가 같고 120° 간격'}
      controls={
        <div className="seg">
          <button type="button" aria-pressed={showLine} onClick={() => setShowLine(!showLine)}>선간전압 보기</button>
        </div>
      }
    >
      <Axis ox={ox} oy={oy} />
      <Arrow x1={ox} y1={oy} x2={ax} y2={ay} color={ph.color} width={ph.width} label="V_a" />
      <Arrow x1={ox} y1={oy} x2={bx} y2={by} color={ph.color} width={ph.width} label="V_b" />
      <Arrow x1={ox} y1={oy} x2={cx} y2={cy} color={ph.color} width={ph.width} label="V_c" />
      {showLine && (
        <>
          <Arrow x1={bx} y1={by} x2={ax} y2={ay} color={ln.color} width={ln.width} />
          <text x={(ax + bx) / 2 + 10} y={(ay + by) / 2 + 4} fontSize="12" fill="var(--accent)">{svgSub('√3·V_p ∠30°')}</text>
        </>
      )}
      {opOn && (
        <>
          <path d={arcPath(ox, oy, 52, 0, 120)} fill="none" stroke={op.color} strokeWidth={op.width} strokeDasharray="3 3" />
          <path d={arcPath(ox, oy, 28, 0, 240)} fill="none" stroke={op.color} strokeWidth={op.width} strokeDasharray="3 3" />
          <text x={ox + 30} y={oy - 52} fontSize="12" fill={op.color}>a (120°)</text>
          <text x={ox - 36} y={oy + 10} fontSize="12" textAnchor="end" fill={op.color}>a² (240°)</text>
        </>
      )}
    </Figure>
  );
}

function Rlc({ xl = 1.5, xc = 0.5, focus }: Props) {
  const [L, setL] = useSyncedState(xl);
  const [C, setC] = useSyncedState(xc);
  const [ox, oy] = [90, 140];
  const u = 62;
  const rLen = 1.5 * u;
  const R = emph(focus, 'VR', 'var(--ok)');
  const VL = emph(focus, 'VL', 'var(--pw)');
  const VC = emph(focus, 'VC', 'var(--cc)');
  const V = emph(focus, 'V', 'var(--accent)');
  const x1 = ox + rLen;
  const y2 = oy - L * u;
  const y3 = y2 + C * u;
  const kind = Math.abs(L - C) < 0.05 ? '공진: 순저항' : L > C ? 'X_L>X_C: 유도성(지상)' : 'X_L<X_C: 용량성(진상)';
  return (
    <Figure
      viewBox={VIEW}
      title="RLC 직렬 페이저"
      caption={`${kind} · 전압은 전류 I 기준`}
      controls={
        <>
          <Slider label="X_L" min={0} max={2} step={0.1} value={L} onChange={setL} format={f1} />
          <Slider label="X_C" min={0} max={2} step={0.1} value={C} onChange={setC} format={f1} />
        </>
      }
    >
      <Axis ox={ox} oy={oy} />
      <Arrow x1={ox} y1={oy} x2={x1} y2={oy} color={R.color} width={R.width} />
      <text x={ox + rLen / 2} y={oy + 16} textAnchor="middle" fill={R.color}>{svgSub('V_R')}</text>
      <Arrow x1={x1} y1={oy} x2={x1} y2={y2} color={VL.color} width={VL.width} />
      <text x={x1 + 8} y={(oy + y2) / 2 + 4} fill={VL.color}>{svgSub('V_L')}</text>
      <Arrow x1={x1 + 22} y1={y2} x2={x1 + 22} y2={y3} color={VC.color} width={VC.width} />
      <text x={x1 + 30} y={(y2 + y3) / 2 + 4} fill={VC.color}>{svgSub('V_C')}</text>
      <line x1={x1} y1={y2} x2={x1 + 22} y2={y2} stroke="var(--line)" strokeWidth={1} strokeDasharray="3 3" />
      <Arrow x1={ox} y1={oy} x2={x1} y2={y3} color={V.color} width={V.width} dashed />
      <text x={ox + 8} y={oy - 6} fontSize="11" fill="var(--muted)">I →</text>
      <text x={(ox + x1) / 2 - 10} y={(oy + y3) / 2 - 8} fill={V.color} textAnchor="end">V</text>
    </Figure>
  );
}

type Spot = [x: number, y: number, anchor: 'start' | 'middle' | 'end'];
type Segment = [x1: number, y1: number, x2: number, y2: number];

/** 선분이 상자를 지나는가 */
function crosses([x0, y0, x1, y1]: [number, number, number, number], [ax, ay, bx, by]: Segment) {
  let [lo, hi] = [0, 1];
  for (const [p, q] of [[ax - bx, ax - x0], [bx - ax, x1 - ax], [ay - by, ay - y0], [by - ay, y1 - ay]]) {
    if (p === 0) { if (q < 0) return false; } else if (p < 0) lo = Math.max(lo, q / p); else hi = Math.min(hi, q / p);
  }
  return lo < hi;
}

/** 앞서 놓은 13px 글자와 벡터(여유 2px)에 걸리지 않는 첫 후보 자리. 없으면 undefined. w: 글자 폭, drop: 기준선 아래 높이 */
function spotPicker(segments: Segment[]) {
  const used: [number, number, number, number][] = [];
  return (w: number, spots: Spot[], drop = 2.4): Spot | undefined => {
    for (const spot of spots) {
      const [x, y, anchor] = spot;
      const left = x - (anchor === 'middle' ? w / 2 : anchor === 'end' ? w : 0);
      const box: (typeof used)[number] = [left, y - 10.2, left + w, y + drop];
      const clear = used.every((u) => box[0] >= u[2] || box[2] <= u[0] || box[1] >= u[3] || box[3] <= u[1]);
      if (!clear || segments.some((s) => crosses([box[0] - 2, box[1] - 2, box[2] + 2, box[3] + 2], s))) continue;
      used.push(box);
      return spot;
    }
    return undefined;
  };
}

/** 우선 후보가 다 막혔을 때 화살표 끝 둘레를 가까운 곳부터 본다 */
const around = (x: number, y: number): Spot[] => [10, 15, 21].flatMap((r) => [0, -45, 45, -90, 90, -135, 135, 180].map((a): Spot => [
  x + r * Math.cos(rad(a)), y + r * Math.sin(rad(a)) + 4, Math.abs(a) === 90 ? 'middle' : Math.abs(a) < 90 ? 'start' : 'end',
]));

function Label({ at, color, children }: { at: Spot | undefined; color?: string; children: string }) {
  return at ? <text x={at[0]} y={at[1]} fontSize="13" textAnchor={at[2]} fill={color}>{svgSub(children)}</text> : null;
}

function SyncGen({ angleDeg = 30, xs = 0.6, focus }: Props) {
  const [th, setTh] = useSyncedState(angleDeg);
  const [X, setX] = useSyncedState(xs);
  const [ox, oy] = [50, 170];
  const V = emph(focus, 'V', 'var(--cc)');
  const I = emph(focus, 'I', 'var(--pw)');
  const JX = emph(focus, 'jXI', 'var(--warn)');
  const E = emph(focus, 'E', 'var(--accent)');
  const D = emph(focus, 'delta');
  const [ix, iy] = polar(ox, oy, U, -th);
  const vx = ox + U;
  const [jx, jy] = polar(vx, oy, X * U, 90 - th);
  const eMag = Math.hypot((jx - ox) / U, (oy - jy) / U);
  const delta = (Math.atan2(oy - jy, jx - ox) * 180) / Math.PI;
  // 글자 자리: 글자마다 후보를 차례로 보고, 다른 글자나 벡터 네 개에 걸리지 않는 첫 자리를 쓴다
  const lead = th < 0;
  const place = spotPicker([[ox, oy, vx, oy], [ox, oy, ix, iy], [vx, oy, jx, jy], [ox, oy, jx, jy]]);
  // V: 화살표 끝 오른쪽, 없으면 끝 아래
  const vAt = place(9, [[vx + 6, oy + 4, 'start'], [vx, oy + 16, 'middle'], [vx - 4, oy - 8, 'end'], [vx - 4, oy + 16, 'end'], ...around(vx, oy)]);
  // E: 화살표 끝 위
  const eAt = place(9, [[jx, jy - 8, 'middle'], [jx + 8, jy + 4, 'start'], [jx - 8, jy + 4, 'end'], ...around(jx, jy)]);
  // I: 지상이면 끝 아래, 진상이면 끝 오른쪽
  const iBelow: Spot = [ix, iy + 17, 'middle'];
  const iRight: Spot = [ix + 7, iy + 4, 'start'];
  const iAt = place(9, [...(lead ? [iRight, iBelow] : [iBelow, iRight]), ...around(ix, iy)]);
  // jX_sI: 벡터의 바깥(오른쪽). t: 벡터를 따라간 위치, d: 법선 거리. 자리가 없으면 숨긴다
  const beside = [6, 10, 14, 20].flatMap((d) => [0.5, 0.65, 0.35, 0.8, 0.2].map((t): Spot => [
    vx + (jx - vx) * t + d * Math.cos(rad(th)), oy + (jy - oy) * t + d * Math.sin(rad(th)) + 4, 'start',
  ]));
  const jxAt = X > 0 ? place(29, beside, 4.6) : undefined;
  // δ: 각 안쪽(좁으면 더 바깥), 그다음 V 아래, 끝으로 원점 왼쪽(늘 비어 있다)
  const inside = [62, 74, 86].map((r): Spot => { const [x, y] = polar(ox, oy, r, delta / 2); return [x, y + 4, 'middle']; });
  const dAt = place(8, [[ox + 48, oy - 8, 'start'], ...inside, [ox + 48, oy + 15, 'start'], [ox + 26, oy + 15, 'start'], [ox - 6, oy - 5, 'end']]);
  return (
    <Figure
      viewBox="0 0 360 280"
      title="동기발전기 페이저"
      caption={`E = ${f2(eMag)} · δ = ${f1(delta)}° (V=1, I=1 기준)`}
      controls={
        <>
          <Slider label="위상각 θ" min={-60} max={60} step={1} value={th} onChange={setTh} format={(v) => `${v}°`} />
          <Slider label="동기 X_s" min={0} max={1.5} step={0.05} value={X} onChange={setX} format={f2} />
        </>
      }
    >
      <Axis ox={ox} oy={oy} />
      <Arrow x1={ox} y1={oy} x2={vx} y2={oy} color={V.color} width={V.width} />
      <Arrow x1={ox} y1={oy} x2={ix} y2={iy} color={I.color} width={I.width} />
      <Arrow x1={vx} y1={oy} x2={jx} y2={jy} color={JX.color} width={JX.width} />
      <Arrow x1={ox} y1={oy} x2={jx} y2={jy} color={E.color} width={E.width} />
      <path d={arcPath(ox, oy, 40, 0, delta)} fill="none" stroke={D.color} strokeWidth={D.width} />
      <Label at={vAt} color={V.color}>V</Label>
      <Label at={iAt} color={I.color}>I</Label>
      <Label at={eAt} color={E.color}>E</Label>
      <Label at={jxAt} color={JX.color}>jX_sI</Label>
      <Label at={dAt} color={D.color}>δ</Label>
    </Figure>
  );
}

function GroundFault({ focus, fault: faultProp = false }: Props) {
  const [fault, setFault] = useSyncedState(faultProp);
  const [ox, oy] = [120, 140];
  const L = 80;
  const N = emph(focus, 'neutral', 'var(--text)');
  const H = emph(focus, 'healthy', 'var(--cc)');
  const [ax, ay] = polar(ox, oy, L, 0);
  const [bx, by] = polar(ox, oy, L, -120);
  const [cx, cy] = polar(ox, oy, L, 120);
  const [gx, gy] = fault ? [ax, ay] : [ox, oy];
  const hc = fault ? (isFocus(focus, 'healthy') ? 'var(--accent)' : 'var(--bad)') : H.color;
  return (
    <Figure
      viewBox={VIEW}
      title="1선 지락 시 대지전압"
      caption={fault ? '건전상(b, c)의 대지전압 = √3·V_p (상전압의 √3배)' : '정상: 중성점 N = 대지 G, 대지전압 = 상전압 V_p'}
      controls={
        <div className="seg">
          <button type="button" aria-pressed={!fault} onClick={() => setFault(false)}>정상</button>
          <button type="button" aria-pressed={fault} onClick={() => setFault(true)}>1선 지락(a상)</button>
        </div>
      }
    >
      <polygon points={`${ax},${ay} ${bx},${by} ${cx},${cy}`} fill="none" stroke="var(--line)" strokeWidth={1.5} strokeDasharray="4 3" />
      {fault ? (
        <>
          <Arrow x1={gx} y1={gy} x2={bx} y2={by} color={hc} width={3.5} />
          <Arrow x1={gx} y1={gy} x2={cx} y2={cy} color={hc} width={3.5} />
          <text x={(gx + bx) / 2 + 8} y={(gy + by) / 2 + 12} fill={hc}>√3배</text>
          <text x={(gx + cx) / 2 + 8} y={(gy + cy) / 2 - 6} fill={hc}>√3배</text>
          <Arrow x1={ox} y1={oy} x2={ax} y2={ay} color="var(--muted)" width={1.5} dashed />
        </>
      ) : (
        <>
          <Arrow x1={gx} y1={gy} x2={ax} y2={ay} color={hc} width={H.width} />
          <Arrow x1={gx} y1={gy} x2={bx} y2={by} color={hc} width={H.width} />
          <Arrow x1={gx} y1={gy} x2={cx} y2={cy} color={hc} width={H.width} />
        </>
      )}
      <text x={ax + 10} y={ay + 4}>a</text>
      <text x={bx - 4} y={by + 16} textAnchor="end">b</text>
      <text x={cx - 4} y={cy - 8} textAnchor="end">c</text>
      <circle cx={ox} cy={oy} r={4} fill={N.color} />
      <text x={ox - 8} y={oy + 16} textAnchor="end" fill={N.color}>N</text>
      <circle cx={gx} cy={gy} r={fault ? 5 : 8} fill="none" stroke="var(--ok)" strokeWidth={2.5} />
      <text x={gx + 10} y={gy - 10} fill="var(--ok)">G(대지)</text>
    </Figure>
  );
}

export default function Phasor(props: Props) {
  switch (props.mode) {
    case 'power': return <PowerTriangle {...props} />;
    case 'threePhase': return <ThreePhase {...props} />;
    case 'rlc': return <Rlc {...props} />;
    case 'syncGen': return <SyncGen {...props} />;
    case 'groundFault': return <GroundFault {...props} />;
    default: return <VI {...props} />;
  }
}
