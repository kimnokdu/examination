import { useMemo } from 'react';
import { Figure } from './common/Figure';
import { Slider } from './common/Slider';
import { Arrow } from './common/Arrow';
import { useSyncedState } from './common/useSyncedState';
import { emph, f1, f2 } from './common/geom';
import { seedPoints, traceFieldLine, type Charge, type Point } from './math/field';
import { isFocus, type VisualBaseProps } from './types';

type Props = VisualBaseProps & { mode?: 'pointCharges' | 'parallelPlate' | 'image' | string; distance?: number; sign2?: 1 | -1 };

const VIEW = '0 0 360 240';
const [OX, OY, S] = [180, 120, 60];
const px = (x: number) => OX + S * x;
const py = (y: number) => OY - S * y;
const BOUNDS = { minX: -3, maxX: 3, minY: -2, maxY: 2 };

/** 선 위 중간 지점에 방향 화살촉(삼각형) */
function Head({ pts, color }: { pts: Point[]; color: string }) {
  if (pts.length < 6) return null;
  const i = Math.floor(pts.length / 2);
  const a = pts[i - 1];
  const b = pts[i + 1] ?? pts[i];
  const ang = Math.atan2(-(b.y - a.y), b.x - a.x);
  const [x, y] = [px(pts[i].x), py(pts[i].y)];
  const s = 5;
  const p = (da: number, r: number) => `${(x + r * Math.cos(ang + da)).toFixed(1)},${(y + r * Math.sin(ang + da)).toFixed(1)}`;
  return <polygon points={`${p(0, s)} ${p(2.5, s)} ${p(-2.5, s)}`} fill={color} stroke="none" />;
}

function FieldLines({ lines, color, width }: { lines: Point[][]; color: string; width: number }) {
  return (
    <g fill="none" stroke={color} strokeWidth={width}>
      {lines.map((pts, i) => {
        const thin = pts.filter((_, k) => k % 4 === 0 || k === pts.length - 1);
        return (
          <g key={i}>
            <polyline points={thin.map((p) => `${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`).join(' ')} />
            <Head pts={pts} color={color} />
          </g>
        );
      })}
    </g>
  );
}

function Charged({ c }: { c: Charge }) {
  const pos = c.q > 0;
  return (
    <g>
      <circle cx={px(c.x)} cy={py(c.y)} r={10} fill={pos ? 'var(--bad)' : 'var(--accent)'} stroke="none" />
      <text className="on-fill" x={px(c.x)} y={py(c.y) + 5} fontSize="14" textAnchor="middle" fill="var(--bg)" stroke="none">{pos ? '+' : '−'}</text>
    </g>
  );
}

function traceAll(charges: Charge[], n: number, bounds = BOUNDS): Point[][] {
  const pos = charges.filter((c) => c.q > 0);
  const sources = pos.length > 0 ? pos : charges;
  const dir = pos.length > 0 ? 1 : -1;
  return sources.flatMap((c) => seedPoints(c, n, 0.1).map((s) => traceFieldLine(charges, s, { bounds }, dir)));
}

function PointCharges({ focus, sign2: sign2Prop = -1 }: Props) {
  const [sign2, setSign2] = useSyncedState<1 | -1>(sign2Prop);
  const charges: Charge[] = useMemo(() => [{ q: 1, x: -1, y: 0 }, { q: sign2, x: 1, y: 0 }], [sign2]);
  const lines = useMemo(() => traceAll(charges, 16), [charges]);
  const L = emph(focus, 'lines', 'var(--text)', 1.1);
  const E = emph(focus, 'equip', 'var(--muted)', 1);
  const F = emph(focus, 'force', 'var(--ok)', 2.5);
  const showForce = isFocus(focus, 'force');
  const attract = sign2 < 0;
  return (
    <Figure
      viewBox={VIEW}
      title="점전하의 전기력선"
      caption={`F = 9×10⁹·Q₁Q₂/r² · ${attract ? '다른 부호: 흡인력' : '같은 부호: 반발력'}`}
      controls={
        <div className="seg">
          <span className="muted">두 번째 전하:</span>
          <button type="button" aria-pressed={sign2 > 0} onClick={() => setSign2(1)}>+Q</button>
          <button type="button" aria-pressed={sign2 < 0} onClick={() => setSign2(-1)}>−Q</button>
        </div>
      }
    >
      {[0.4, 0.8, 1.2].map((r) => (
        <circle key={r} cx={px(-1)} cy={py(0)} r={S * r} fill="none" stroke={E.color} strokeWidth={E.width} strokeDasharray="4 4" />
      ))}
      <FieldLines lines={lines} color={L.color} width={L.width} />
      {showForce && (attract ? (
        <g>
          <Arrow x1={133} y1={py(0)} x2={162} y2={py(0)} color={F.color} width={F.width} />
          <Arrow x1={227} y1={py(0)} x2={198} y2={py(0)} color={F.color} width={F.width} />
        </g>
      ) : (
        <g>
          <Arrow x1={107} y1={py(0)} x2={78} y2={py(0)} color={F.color} width={F.width} />
          <Arrow x1={253} y1={py(0)} x2={282} y2={py(0)} color={F.color} width={F.width} />
        </g>
      ))}
      {showForce && <text x={OX} y={py(0) - 12} fontSize="12" textAnchor="middle" fill={F.color}>F</text>}
      {charges.map((c) => <Charged key={c.x} c={c} />)}
      <text x={px(-1)} y={py(0) + 28} fontSize="11" textAnchor="middle" fill="var(--muted)">+Q</text>
      <text x={px(1)} y={py(0) + 28} fontSize="11" textAnchor="middle" fill="var(--muted)">{sign2 > 0 ? '+Q' : '−Q'}</text>
    </Figure>
  );
}

function ParallelPlate({ distance = 1, focus }: Props) {
  const [d, setD] = useSyncedState(distance);
  const g = 56 * d;
  const [ty, by] = [OY - g / 2, OY + g / 2];
  const P1 = emph(focus, 'plates', 'var(--bad)', 1);
  const P2 = emph(focus, 'plates', 'var(--accent)', 1);
  const L = emph(focus, 'lines', 'var(--text)', 1.8);
  const xs = Array.from({ length: 7 }, (_, i) => 100 + i * 26.7);
  return (
    <Figure
      viewBox={VIEW}
      title="평행판 전계"
      caption={`C = εS/d → d가 2배면 C는 1/2 · 현재 d = ${f2(d)} (d = 1일 때의 ${f2(1 / d)}배)`}
      controls={<Slider label="판 간격 d" min={0.5} max={2} step={0.1} value={d} onChange={setD} format={f1} />}
    >
      <rect x={70} y={ty - 6} width={220} height={6} fill={P1.color} stroke="none" />
      <rect x={70} y={by} width={220} height={6} fill={P2.color} stroke="none" />
      <text x={62} y={ty} fontSize="12" textAnchor="end" fill={P1.color}>+σ</text>
      <text x={62} y={by + 8} fontSize="12" textAnchor="end" fill={P2.color}>−σ</text>
      {xs.map((x) => (
        <Arrow key={x} x1={x} y1={ty + 3} x2={x} y2={by - 3} color={L.color} width={L.width} head={7} />
      ))}
      <line x1={310} y1={ty} x2={310} y2={by} stroke="var(--muted)" strokeWidth={1.2} />
      <line x1={304} y1={ty} x2={316} y2={ty} stroke="var(--muted)" strokeWidth={1.2} />
      <line x1={304} y1={by} x2={316} y2={by} stroke="var(--muted)" strokeWidth={1.2} />
      <text x={322} y={OY + 4} fontSize="12" fill="currentColor">d</text>
      <text x={OX} y={by + 34} fontSize="11" textAnchor="middle" fill="var(--muted)">균일한 전계 E = σ/ε (판 사이)</text>
    </Figure>
  );
}

function ImagePlane({ distance = 1, focus }: Props) {
  const [d, setD] = useSyncedState(distance);
  const charges: Charge[] = useMemo(() => [{ q: 1, x: d, y: 0 }, { q: -1, x: -d, y: 0 }], [d]);
  const lines = useMemo(() => {
    const seeds = seedPoints(charges[0], 14, 0.1);
    return seeds
      .map((s) => traceFieldLine(charges, s, { bounds: { ...BOUNDS, minX: 0 } }, 1))
      .map((pts) => pts.map((p) => ({ x: Math.max(0, p.x), y: p.y })));
  }, [charges]);
  const L = emph(focus, 'lines', 'var(--text)', 1.1);
  const I = emph(focus, 'image', 'var(--accent)', 1.6);
  const F = emph(focus, 'force', 'var(--ok)', 2.5);
  const hatch = Array.from({ length: 13 }, (_, i) => 10 + i * 18);
  return (
    <Figure
      viewBox={VIEW}
      title="영상법(접지 도체판)"
      caption={`F = Q²/(16πε₀d²) (흡인력) · d = ${f1(d)} (d = 1일 때의 ${f2(1 / (d * d))}배)`}
      controls={<Slider label="거리 d" min={0.5} max={2} step={0.1} value={d} onChange={setD} format={f1} />}
    >
      <rect x={0} y={0} width={OX} height={240} fill="var(--surface-2)" stroke="none" opacity={0.5} />
      {hatch.map((y) => <line key={y} x1={OX - 12} y1={y + 12} x2={OX} y2={y} stroke="var(--muted)" strokeWidth={1} />)}
      <line x1={OX} y1={0} x2={OX} y2={240} stroke="var(--text)" strokeWidth={2.5} />
      <text className="on-fill" x={OX - 8} y={232} fontSize="11" textAnchor="end" fill="var(--muted)">접지 무한평면</text>
      <FieldLines lines={lines} color={L.color} width={L.width} />
      <circle cx={px(-d)} cy={py(0)} r={10} fill="none" stroke={I.color} strokeWidth={I.width} strokeDasharray="4 3" />
      <text className="on-fill" x={px(-d)} y={py(0) + 5} fontSize="14" textAnchor="middle" fill={I.color}>−</text>
      <text className="on-fill" x={px(-d)} y={py(0) + 28} fontSize="11" textAnchor="middle" fill={I.color}>영상전하 −Q</text>
      <Charged c={charges[0]} />
      <text x={px(d)} y={py(0) + 28} fontSize="11" textAnchor="middle" fill="var(--muted)">+Q</text>
      <Arrow x1={px(d) - 14} y1={py(0) - 22} x2={px(d) - 14 - Math.min(40, 8 + 22 / (d * d))} y2={py(0) - 22} color={F.color} width={F.width} />
      <text x={px(d) - 14} y={py(0) - 30} fontSize="12" fill={F.color}>F</text>
    </Figure>
  );
}

export default function ElectricField(props: Props) {
  if (props.mode === 'parallelPlate') return <ParallelPlate {...props} />;
  if (props.mode === 'image') return <ImagePlane {...props} />;
  return <PointCharges {...props} />;
}
