import { Figure } from './common/Figure';
import { Slider } from './common/Slider';
import { Arrow } from './common/Arrow';
import { svgSub } from './common/sub';
import { useSyncedState } from './common/useSyncedState';
import { spotPicker, type Segment, type Spot } from './common/spots';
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
  const qLen = Math.abs(iy - oy);
  const place = spotPicker([[ox, oy, ox + U, oy], [ox, oy, ix, iy], [footX, oy, ix, iy]]);
  const vAt = place(9, [[ox + U + 8, oy + 4, 'start']]);
  const pAt = place(8, [[(ox + footX) / 2, oy + (th >= 0 ? -10 : 18), 'middle']]);
  const iAt = place(5, around(ix, iy));
  // Q 가 아주 짧으면 숨긴다
  const qAt = qLen < 14 ? undefined : place(10, [[footX + 6, (oy + iy) / 2 + 4, 'start'], [footX - 5, (oy + iy) / 2 + 4, 'end'], [footX + 14, (oy + iy) / 2 + 4, 'start']]);
  // θ: 각의 이등분선 위, Q 점선이 가까우면 그 오른쪽의 V 축 옆, 각이 좁으면 V 축 건너편의 호 옆, 끝으로 원점 왼쪽
  const inside = [36, 46].map((r): Spot => { const [x, y] = polar(ox, oy, r, -th / 2); return [x, y + 4, 'middle']; });
  const [same, other] = th > 0 ? [oy + 16, oy - 7] : [oy - 7, oy + 16];
  const tAt = th === 0 ? undefined : place(8, [...inside, [footX + 5, same, 'start'], [ox + 16, other, 'middle'], [ox - 6, same, 'end']]);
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
      <Arrow x1={ox} y1={oy} x2={ox + U} y2={oy} color={V.color} width={V.width} />
      <Arrow x1={ox} y1={oy} x2={ix} y2={iy} color={I.color} width={I.width} />
      <path d={arcPath(ox, oy, 24, 0, -th)} stroke={T.color} strokeWidth={T.width} fill="none" />
      <Label at={vAt} color={V.color}>V</Label>
      <Label at={iAt} color={I.color}>I</Label>
      <Label at={tAt} color={T.color}>θ</Label>
      <Label at={pAt} color={P.color}>P</Label>
      <Label at={qAt} color={Q.color}>Q</Label>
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
  const sides: Segment[] = [[ox, oy, xr, oy], [xr, oy, xr, oy - q1], [ox, oy, xr, oy - q1]];
  if (t2 !== undefined) sides.push([ox, oy, xr, oy - q2], [xr + 6, oy - q2, xr + 6, oy - q1]);
  for (let i = 0; i < 8; i++) sides.push([...polar(ox, oy, 28, (t1 * i) / 8), ...polar(ox, oy, 28, (t1 * (i + 1)) / 8)]); // θ₁ 의 호
  const place = spotPicker(sides);
  const pAt = place(9, [[ox + pLen / 2, oy + 16, 'middle']]);
  const sAt = place(9, [[ox + pLen / 2 - 14, oy - q1 / 2 - 8, 'end']]);
  const qcAt = t2 === undefined ? undefined : place(16, [[xr + 14, oy - (q1 + q2) / 2 + 4, 'start']], 4.6);
  const qAt = place(10, [[xr + 8, oy - q1 / 2, 'start'], [xr + 14, oy - q2 / 2 + 4, 'start'], [xr + 34, oy - q1 / 2 + 4, 'start']]);
  // S′: 점선 아래, 자리가 좁으면 점선 끝의 오른쪽(Q·Q_c 글자 바깥)
  const s2At = t2 === undefined ? undefined : place(12, [[ox + pLen * 0.6, oy - q2 * 0.6 + 14, 'start'], [xr + 14, oy - q2 + 4, 'start'], [xr + 34, oy - q2 + 4, 'start'], [xr + 34, oy - q2 + 14, 'start']]);
  // θ₁: 호 옆, 각이 좁거나 S′ 가 지나가면 P 아래, 끝으로 원점 왼쪽
  const t1At = t1 === 0 ? undefined : place(13, [[ox + 36, oy - 6, 'start'], [ox + 14, oy + 16, 'start'], [ox - 4, oy - 8, 'end']]);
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
      <Label at={pAt} color={P.color}>P</Label>
      <Label at={qAt} color={Q.color}>Q</Label>
      <Label at={sAt} color={S.color}>S</Label>
      <path d={arcPath(ox, oy, 28, 0, t1)} fill="none" stroke="currentColor" strokeWidth={1.5} />
      <Label at={t1At}>θ₁</Label>
      {t2 !== undefined && (
        <>
          <Arrow x1={ox} y1={oy} x2={xr} y2={oy - q2} color="var(--accent)" width={2} dashed />
          <Label at={s2At} color="var(--accent)">S′</Label>
          <line x1={xr + 6} y1={oy - q2} x2={xr + 6} y2={oy - q1} stroke={Qc.color} strokeWidth={Qc.width + 3} />
          <Label at={qcAt} color={Qc.color}>Q_c</Label>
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
          <text x={(ax + bx) / 2 + 14} y={(ay + by) / 2 + 4} fontSize="12" fill="var(--accent)">{svgSub('√3·V_p ∠30°')}</text>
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
  const down = y3 > oy; // V 가 아래로 기울면 V_R 글자는 축 위로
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
      <text x={ox + rLen / 2} y={down ? oy - 8 : oy + 16} textAnchor="middle" fill={R.color}>{svgSub('V_R')}</text>
      <Arrow x1={x1} y1={oy} x2={x1} y2={y2} color={VL.color} width={VL.width} />
      {L > 0 && <text x={x1 + 8} y={(oy + y2) / 2 + 4} fill={VL.color}>{svgSub('V_L')}</text>}
      <Arrow x1={x1 + 30} y1={y2} x2={x1 + 30} y2={y3} color={VC.color} width={VC.width} />
      {C > 0 && <text x={x1 + 38} y={(y2 + y3) / 2 + 4} fill={VC.color}>{svgSub('V_C')}</text>}
      <line x1={x1} y1={y2} x2={x1 + 30} y2={y2} stroke="var(--line)" strokeWidth={1} strokeDasharray="3 3" />
      <Arrow x1={ox} y1={oy} x2={x1} y2={y3} color={V.color} width={V.width} dashed />
      <text x={ox + 230} y={oy + 16} fontSize="11" textAnchor="end" fill="var(--muted)">I →</text>
      <text x={(ox + x1) / 2 - 10} y={(oy + y3) / 2 + (down ? 18 : -8)} fill={V.color} textAnchor="end">V</text>
    </Figure>
  );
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
      <text x={ox - 14} y={oy + 5} textAnchor="end" fill={N.color}>N</text>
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
