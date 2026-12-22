import { Figure } from './common/Figure';
import { Slider } from './common/Slider';
import { Arrow } from './common/Arrow';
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
  const [lx, ly] = polar(ox, oy, 46, -th / 2);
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
      <path d={arcPath(ox, oy, 32, 0, -th)} stroke={T.color} strokeWidth={T.width} fill="none" />
      <text x={lx} y={ly + 4} fontSize="13" stroke="none" fill={T.color} textAnchor="middle">θ</text>
      <text x={(ox + footX) / 2} y={oy + (th >= 0 ? -10 : 18)} fontSize="12" fill={P.color} textAnchor="middle">P</text>
      <text x={footX + 6} y={(oy + iy) / 2 + 4} fontSize="12" fill={Q.color}>Q</text>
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
  const caption =
    t2 === undefined
      ? `cosθ = ${f2(Math.cos(rad(t1)))} · Q = P·tanθ = ${f2(tan(t1))}P`
      : `Qc = P(tanθ1 − tanθ2) = ${f2(tan(t1) - tan(t2))}P`;
  return (
    <Figure
      viewBox={VIEW}
      title="전력 삼각형"
      caption={caption}
      controls={
        <>
          <Slider label="θ1" min={0} max={80} step={1} value={t1} onChange={setT1} format={(v) => `${v}°`} />
          {t2 !== undefined && (
            <Slider label="θ2" min={0} max={80} step={1} value={t2} onChange={setT2} format={(v) => `${v}°`} />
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
      <text x={ox + 36} y={oy - 6} fontSize="11">θ1</text>
      {t2 !== undefined && (
        <>
          <Arrow x1={ox} y1={oy} x2={xr} y2={oy - q2} color="var(--accent)" width={2} dashed />
          <text x={ox + pLen * 0.6} y={oy - q2 * 0.6 + 14} fontSize="12" fill="var(--accent)">S′</text>
          <line x1={xr + 6} y1={oy - q2} x2={xr + 6} y2={oy - q1} stroke={Qc.color} strokeWidth={Qc.width + 3} />
          <text x={xr + 14} y={oy - (q1 + q2) / 2 + 4} fill={Qc.color}>Qc</text>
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
      caption={showLine ? 'Vab = Va − Vb = √3·Vp ∠30° (선간전압이 상전압보다 30° 앞섬)' : '상전압 Va, Vb, Vc: 크기가 같고 120° 간격'}
      controls={
        <div className="seg">
          <button type="button" aria-pressed={showLine} onClick={() => setShowLine(!showLine)}>선간전압 보기</button>
        </div>
      }
    >
      <Axis ox={ox} oy={oy} />
      <Arrow x1={ox} y1={oy} x2={ax} y2={ay} color={ph.color} width={ph.width} label="Va" />
      <Arrow x1={ox} y1={oy} x2={bx} y2={by} color={ph.color} width={ph.width} label="Vb" />
      <Arrow x1={ox} y1={oy} x2={cx} y2={cy} color={ph.color} width={ph.width} label="Vc" />
      {showLine && (
        <>
          <Arrow x1={bx} y1={by} x2={ax} y2={ay} color={ln.color} width={ln.width} />
          <text x={(ax + bx) / 2 + 10} y={(ay + by) / 2 + 4} fontSize="12" fill="var(--accent)">√3·Vp ∠30°</text>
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
  const kind = Math.abs(L - C) < 0.05 ? '공진: 순저항' : L > C ? 'XL>XC: 유도성(지상)' : 'XL<XC: 용량성(진상)';
  return (
    <Figure
      viewBox={VIEW}
      title="RLC 직렬 페이저"
      caption={`${kind} · 전압은 전류 I 기준`}
      controls={
        <>
          <Slider label="XL" min={0} max={2} step={0.1} value={L} onChange={setL} format={f1} />
          <Slider label="XC" min={0} max={2} step={0.1} value={C} onChange={setC} format={f1} />
        </>
      }
    >
      <Axis ox={ox} oy={oy} />
      <Arrow x1={ox} y1={oy} x2={x1} y2={oy} color={R.color} width={R.width} />
      <text x={ox + rLen / 2} y={oy + 16} textAnchor="middle" fill={R.color}>VR</text>
      <Arrow x1={x1} y1={oy} x2={x1} y2={y2} color={VL.color} width={VL.width} />
      <text x={x1 + 8} y={(oy + y2) / 2 + 4} fill={VL.color}>VL</text>
      <Arrow x1={x1 + 22} y1={y2} x2={x1 + 22} y2={y3} color={VC.color} width={VC.width} />
      <text x={x1 + 30} y={(y2 + y3) / 2 + 4} fill={VC.color}>VC</text>
      <line x1={x1} y1={y2} x2={x1 + 22} y2={y2} stroke="var(--line)" strokeWidth={1} strokeDasharray="3 3" />
      <Arrow x1={ox} y1={oy} x2={x1} y2={y3} color={V.color} width={V.width} dashed />
      <text x={ox + 8} y={oy - 6} fontSize="11" fill="var(--muted)">I →</text>
      <text x={(ox + x1) / 2 - 10} y={(oy + y3) / 2 - 8} fill={V.color} textAnchor="end">V</text>
    </Figure>
  );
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
  // jXsI 글자: 벡터 중점에서 E 반대쪽(법선 방향)으로 8만큼
  const jxLx = (vx + jx) / 2 + 8 * Math.cos(rad(th));
  const jxLy = (oy + jy) / 2 + 8 * Math.sin(rad(th)) + 4;
  return (
    <Figure
      viewBox={VIEW}
      title="동기발전기 페이저"
      caption={`E = ${f2(eMag)} · δ = ${f1(delta)}° (V=1, I=1 기준)`}
      controls={
        <>
          <Slider label="위상각 θ" min={-60} max={60} step={1} value={th} onChange={setTh} format={(v) => `${v}°`} />
          <Slider label="동기 Xs" min={0} max={1.5} step={0.05} value={X} onChange={setX} format={f2} />
        </>
      }
    >
      <Axis ox={ox} oy={oy} />
      <Arrow x1={ox} y1={oy} x2={vx} y2={oy} color={V.color} width={V.width} label="V" />
      <Arrow x1={ox} y1={oy} x2={ix} y2={iy} color={I.color} width={I.width} label="I" />
      <Arrow x1={vx} y1={oy} x2={jx} y2={jy} color={JX.color} width={JX.width} />
      {X > 0 && <text x={jxLx} y={jxLy} fontSize="13" fill={JX.color}>jXsI</text>}
      <Arrow x1={ox} y1={oy} x2={jx} y2={jy} color={E.color} width={E.width} label="E" />
      <path d={arcPath(ox, oy, 40, 0, delta)} fill="none" stroke={D.color} strokeWidth={D.width} />
      <text x={ox + 48} y={oy - 8} fontSize="13" fill={D.color}>δ</text>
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
      caption={fault ? '건전상(b, c)의 대지전압 = √3·Vp (상전압의 √3배)' : '정상: 중성점 N = 대지 G, 대지전압 = 상전압 Vp'}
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
