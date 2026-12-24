import { useMemo } from 'react';
import { Figure } from './common/Figure';
import { Slider } from './common/Slider';
import { Arrow } from './common/Arrow';
import { spotPicker, type Segment, type Spot } from './common/spots';
import { useSyncedState } from './common/useSyncedState';
import { emph, f1, f2, rad } from './common/geom';
import { htmlSub, svgSub } from './common/sub';
import { seedPoints, traceFieldLine, type Charge, type Point } from './math/field';
import { isFocus, type VisualBaseProps } from './types';

type Props = VisualBaseProps & { mode?: 'pointCharges' | 'parallelPlate' | 'image' | string; distance?: number; sign2?: 1 | -1; ratio?: number };

const VIEW = '0 0 360 240';
const [OX, OY, S] = [180, 120, 60];
const px = (x: number) => OX + S * x;
const py = (y: number) => OY - S * y;
const BOUNDS = { minX: -3, maxX: 3, minY: -2, maxY: 2 };
const R = 12; // 전하 원의 반지름(px). 전기력선은 원 둘레에서 시작하고 끝난다
const STEP = 0.02; // 전기력선을 한 번에 긋는 길이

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

/** 화면 좌표로 바꾼 전기력선. 점은 네 개마다 하나만 쓴다 */
const onScreen = (pts: Point[]): [number, number][] => pts.filter((_, k) => k % 4 === 0 || k === pts.length - 1).map((p) => [px(p.x), py(p.y)]);

/** 전기력선 사이의 빈 곳 가운데 (x, y) 에서 가장 가까운 자리. w: 글자 폭 */
function gapNear(lines: Point[][], x: number, y: number, w: number, blocked: [number, number, number, number][]): Spot {
  const segments = lines.flatMap((pts) => { const s = onScreen(pts); return s.slice(1).map(([bx, by], i): Segment => [s[i][0], s[i][1], bx, by]); });
  const spots = Array.from({ length: 41 * 41 }, (_, i): Spot => [x + ((i % 41) - 20) * 2, y + (Math.floor(i / 41) - 20) * 2, 'middle'])
    .sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y));
  return spotPicker(segments, blocked)(w, spots) ?? [x, y, 'middle'];
}

function FieldLines({ lines, color, width }: { lines: Point[][]; color: string; width: number }) {
  return (
    <g fill="none" stroke={color} strokeWidth={width}>
      {lines.map((pts, i) => (
        <g key={i}>
          <polyline points={onScreen(pts).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} />
          <Head pts={pts} color={color} />
        </g>
      ))}
    </g>
  );
}

/** 전하. 둘레에는 전기력선이 모이므로 이름을 원 안에 쓴다 */
function Charged({ c, name = 'Q' }: { c: Charge; name?: string }) {
  const pos = c.q > 0;
  return (
    <g>
      <circle cx={px(c.x)} cy={py(c.y)} r={R} fill={pos ? 'var(--bad)' : 'var(--accent)'} stroke="none" />
      <text className="on-fill" x={px(c.x)} y={py(c.y) + 4} fontSize={name === 'Q' ? 12 : 11} textAnchor="middle" fill="var(--bg)" stroke="none">{svgSub((pos ? '+' : '−') + name)}</text>
    </g>
  );
}

/**
 * 전하량에 비례하는 수만큼 그은 전기력선(전하 하나에 평균 n 개쯤). 양전하에서 나와 음전하로 들어간다.
 * 부호가 다른 두 전하를 잇는 선은 양쪽에서 그으면 겹치므로 전하량이 큰 쪽에서 그은 것만 둔다.
 * 평면 그림이라 비가 늘 정확하지는 않다. 1 : −4 는 큰 쪽의 24 가닥을 모두 그리는데,
 * 작은 쪽의 8 가닥 가운데 7 가닥은 큰 쪽에 닿고 하나는 왼쪽 화면 밖으로 나간다.
 */
function traceAll(charges: Charge[], n: number): Point[][] {
  const size = (c: Charge) => Math.abs(c.q);
  const mean = charges.reduce((s, c) => s + size(c), 0) / charges.length;
  const least = Math.min(...charges.map(size));
  const fewest = Math.round((n * least) / mean); // 큰 쪽은 이 수의 배수로 그려야 비가 정확하다
  const largest = charges.reduce((a, b) => (size(b) > size(a) ? b : a));
  const joins = ({ x, y }: Point, c: Charge) => c !== largest && Math.hypot(x - largest.x, y - largest.y) < R / S + STEP;
  return charges.flatMap((c) => {
    const dir = c.q > 0 ? 1 : -1;
    const lines = seedPoints(c, Math.round((fewest * size(c)) / least), R / S)
      .map((s) => traceFieldLine(charges, s, { bounds: BOUNDS, step: STEP, stopRadius: R / S + STEP }, dir)) // 원 안의 이름에 닿기 전에 멈춘다
      .filter((pts) => !joins(pts.at(-1)!, c));
    return dir > 0 ? lines : lines.map((pts) => pts.reverse());
  });
}

/** 첫째 전하를 둘러싼 점선 원 */
const RINGS = [0.4, 0.8, 1.2].map((r) => ({ r, pts: Array.from({ length: 145 }, (_, i): Point => ({ x: -1 + r * Math.cos(i * rad(2.5)), y: r * Math.sin(i * rad(2.5)) })) }));

/** ratio: 첫째 전하에 견준 둘째 전하의 크기 */
function PointCharges({ focus, sign2: sign2Prop = -1, ratio = 1 }: Props) {
  const [sign2, setSign2] = useSyncedState<1 | -1>(sign2Prop);
  const charges: Charge[] = useMemo(() => [{ q: 1, x: -1, y: 0 }, { q: sign2 * ratio, x: 1, y: 0 }], [sign2, ratio]);
  const lines = useMemo(() => traceAll(charges, 16), [charges]);
  const L = emph(focus, 'lines', 'var(--text)', 1.1);
  const E = emph(focus, 'equip', 'var(--muted)', 1);
  const F = emph(focus, 'force', 'var(--ok)', 2.5);
  const showForce = isFocus(focus, 'force');
  const attract = sign2 < 0;
  const [fx, fy] = useMemo(() => gapNear([...lines, ...RINGS.map((c) => c.pts)], OX, py(0) - 12, 8, []), [lines]);
  return (
    <Figure
      viewBox={VIEW}
      title="점전하의 전기력선"
      caption={`F = 9×10⁹·Q₁Q₂/r² · ${attract ? '다른 부호: 흡인력' : '같은 부호: 반발력'}${ratio === 1 ? '' : ' · 전하량이 달라도 두 전하가 받는 힘의 크기는 같다'}`}
      controls={
        <div className="seg">
          <span className="muted">두 번째 전하:</span>
          <button type="button" aria-pressed={sign2 > 0} onClick={() => setSign2(1)}>{htmlSub('+Q_2')}</button>
          <button type="button" aria-pressed={sign2 < 0} onClick={() => setSign2(-1)}>{htmlSub('−Q_2')}</button>
        </div>
      }
    >
      {RINGS.map(({ r }) => (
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
      {showForce && <text x={fx} y={fy} fontSize="12" textAnchor="middle" fill={F.color}>F</text>}
      {charges.map((c, i) => <Charged key={c.x} c={c} name={`Q_${i + 1}`} />)}
    </Figure>
  );
}

function ParallelPlate({ distance = 1, focus }: Props) {
  const [d, setD] = useSyncedState(distance);
  const g = 56 * d;
  const [ty, by] = [OY - g / 2, OY + g / 2];
  const plate = isFocus(focus, 'plates') ? 11 : 6; // 강조해도 +(빨강)와 −(파랑)의 색은 지킨다
  const L = emph(focus, 'lines', 'var(--text)', 1.8);
  const xs = Array.from({ length: 7 }, (_, i) => 100 + i * 26.7);
  return (
    <Figure
      viewBox={VIEW}
      title="평행판 전계"
      caption={`C = εS/d → d가 2배면 C는 1/2 · 현재 d = ${f2(d)} (d = 1일 때의 ${f2(1 / d)}배)`}
      controls={<Slider label="판 간격 d" min={0.5} max={2} step={0.1} value={d} onChange={setD} format={f1} />}
    >
      <rect x={70} y={ty - plate} width={220} height={plate} fill="var(--bad)" stroke="none" />
      <rect x={70} y={by} width={220} height={plate} fill="var(--accent)" stroke="none" />
      <text x={62} y={ty} fontSize="12" textAnchor="end" fill="var(--bad)">+σ</text>
      <text x={62} y={by + 8} fontSize="12" textAnchor="end" fill="var(--accent)">−σ</text>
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
    const seeds = seedPoints(charges[0], 14, R / S);
    return seeds
      .map((s) => traceFieldLine(charges, s, { bounds: { ...BOUNDS, minX: 0 } }, 1))
      .map((pts) => pts.map((p) => ({ x: Math.max(0, p.x), y: p.y })));
  }, [charges]);
  const L = emph(focus, 'lines', 'var(--text)', 1.1);
  const I = emph(focus, 'image', 'var(--accent)', 1.6);
  const F = emph(focus, 'force', 'var(--ok)', 2.5);
  // 힘 화살표: 전하의 왼쪽 위에서 시작한다. 전하가 가까워 도체판을 넘으면 통째로 오른쪽으로 옮긴다
  const len = Math.min(40, 8 + 22 / (d * d));
  const tail = Math.max(px(d) - 14, OX + 5 + len);
  const tip = tail - len;
  const [fx, fy] = useMemo(() => {
    const y = py(0) - 22;
    // 힘 화살표, 전하, 도체판(왼쪽)을 비켜 화살표 위에서 찾는다
    return gapNear(lines, (tail + tip) / 2, y - 10, 8, [[tip - 2, y - 6, tail + 2, y + 6], [px(d) - 14, py(0) - 14, px(d) + 14, py(0) + 14], [0, 0, OX + 2, 240]]);
  }, [lines, d, tail, tip]);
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
      <circle cx={px(-d)} cy={py(0)} r={R} fill="none" stroke={I.color} strokeWidth={I.width} strokeDasharray="4 3" />
      <text className="on-fill" x={px(-d)} y={py(0) + 4} fontSize="12" textAnchor="middle" fill={I.color}>−Q</text>
      <text className="on-fill" x={Math.min(px(-d), OX - 40)} y={py(0) + 30} fontSize="12" textAnchor="middle" fill={I.color}>영상전하</text>
      <Charged c={charges[0]} />
      <Arrow x1={tail} y1={py(0) - 22} x2={tip} y2={py(0) - 22} color={F.color} width={F.width} />
      <text x={fx} y={fy} fontSize="12" textAnchor="middle" fill={F.color}>F</text>
    </Figure>
  );
}

export default function ElectricField(props: Props) {
  if (props.mode === 'parallelPlate') return <ParallelPlate {...props} />;
  if (props.mode === 'image') return <ImagePlane {...props} />;
  return <PointCharges {...props} />;
}
