import { Figure } from './common/Figure';
import { Slider } from './common/Slider';
import { Arrow } from './common/Arrow';
import { useSyncedState } from './common/useSyncedState';
import { emph, f1, f2, rad } from './common/geom';
import { spotPicker, type Segment, type Spot } from './common/spots';
import { svgSub } from './common/sub';
import { inductionTorque, maxTorque, maxTorqueSlip } from './math/machine';
import type { VisualBaseProps } from './types';

type Props = VisualBaseProps & { r2?: number; slip?: number };

const VIEW = '0 0 360 240';
const [PX0, PX1, PY0, PY1] = [40, 340, 190, 20];
const REF_R2 = 0.2;
const xOf = (s: number) => PX0 + (1 - s) * (PX1 - PX0); // 슬립 1(기동) = 왼쪽, 0(동기) = 오른쪽
const yOf = (t: number) => PY0 - (t / maxTorque() / 1.15) * (PY0 - PY1); // 최대토크 기준 정규화

function curve(r2: number) {
  let d = '';
  for (let i = 0; i <= 120; i++) {
    const s = 1 - i / 120;
    d += `${i === 0 ? 'M' : 'L'}${xOf(s).toFixed(1)} ${yOf(inductionTorque(s, r2)).toFixed(1)} `;
  }
  return d;
}

const points = (r2: number): [number, number][] => Array.from({ length: 121 }, (_, i) => {
  const s = 1 - i / 120;
  return [xOf(s), yOf(inductionTorque(s, r2))];
});
const chain = (pts: [number, number][]): Segment[] => pts.slice(1).map(([x, y], i) => [pts[i][0], pts[i][1], x, y]);

/** 점 (x, y) 둘레의 글자 후보. 가까운 것부터 */
const around = (x: number, y: number): Spot[] => [10, 16, 24, 34, 46, 60].flatMap((r) => [45, -45, 135, -135, 90, -90, 0, 180, 20, -20, 160, -160, 70, -70, 110, -110].map((a): Spot => [
  x + r * Math.cos(rad(a)), y + r * Math.sin(rad(a)) + 4, Math.abs(a) === 90 ? 'middle' : Math.abs(a) < 90 ? 'start' : 'end',
]));
/** 그래프 안(가로축 숫자 줄 위)에 드는 후보만 남긴다 */
const inside = (spots: Spot[], w: number) => spots.filter(([x, y, anchor]) => {
  const left = x - (anchor === 'middle' ? w / 2 : anchor === 'end' ? w : 0);
  return left >= 2 && left + w <= 358 && y >= 14 && y <= PY0 - 4;
});

export default function TorqueSlip({ r2: r2Prop = 0.2, slip: slipProp = 0.05, focus }: Props) {
  const [r2, setR2] = useSyncedState(r2Prop);
  const [slip, setSlip] = useSyncedState(slipProp);
  const sm = maxTorqueSlip(r2);
  const t1 = inductionTorque(1, r2);
  const ratio = t1 / inductionTorque(1, REF_R2);
  const tOp = inductionTorque(slip, r2);
  const tmax = emph(focus, 'tmax', 'var(--bad)', 1.4);
  const st = emph(focus, 'start', 'var(--warn)', 1.4);
  const op = emph(focus, 'operating', 'var(--ok)', 1.4);
  const sh = emph(focus, 'shift', 'var(--pw)', 2.4);
  const shifted = Math.abs(xOf(sm) - xOf(REF_R2)) > 4;
  // 세 글자 자리: 곡선 둘, 점선, 이동 화살표, 점, 먼저 놓은 글자를 피하는 첫 후보
  const peak: [number, number] = [xOf(sm), yOf(maxTorque())];
  const startAt: [number, number] = [xOf(1), yOf(t1)];
  const opAt: [number, number] = [xOf(slip), yOf(tOp)];
  const arrowY = peak[1] - 8;
  const pick = spotPicker(
    [
      ...chain(points(r2)), ...chain(points(REF_R2)),
      [peak[0], peak[1], peak[0], PY0], [opAt[0], opAt[1], opAt[0], PY0],
      ...(shifted ? [[xOf(REF_R2), arrowY, peak[0], arrowY], [peak[0], arrowY - 4, peak[0], arrowY + 4]] as Segment[] : []),
    ],
    [
      ...[peak, startAt, opAt].map(([x, y]): [number, number, number, number] => [x - 6, y - 6, x + 6, y + 6]),
      [PX0, PY1 - 6, PX0 + 42, PY1 + 7], // "토크 T"
    ],
  );
  const place = (w: number, [x, y]: [number, number], first: Spot[], last: Spot[] = []): Spot => {
    const spots = inside([...first, ...around(x, y), ...last], w);
    return pick(w, spots) ?? spots[0];
  };
  const tmaxAt = place(30, peak, [[peak[0] + 8, peak[1] + 14, 'start'], [peak[0] - 8, peak[1] + 14, 'end']]);
  const startLabel = place(42, startAt, [[startAt[0] + 8, startAt[1] + 16, 'start'], [startAt[0] + 8, startAt[1] - 8, 'start']],
    // 둘레에 자리가 없으면(최대토크·운전점이 기동점에 몰린 때) 최대토크 점선 오른쪽 아래
    [[peak[0] + 6, startAt[1] + 30, 'start'], [peak[0] + 6, startAt[1] + 46, 'start']]);
  const opLabel = place(32, opAt, [[opAt[0], opAt[1] + 18, slip < 0.15 ? 'end' : 'middle'], [opAt[0], opAt[1] - 10, 'middle'], [opAt[0] - 8, opAt[1] + 4, 'end']]);
  // s_m 글자는 화면 안으로 끌어온다
  const smX = Math.min(312, Math.max(52, xOf(sm)));
  const label = (at: Spot, color: string, text: string) => (
    <text x={at[0]} y={at[1]} fontSize="11" textAnchor={at[2]} fill={color} stroke="var(--bg)" strokeWidth={3} paintOrder="stroke">{svgSub(text)}</text>
  );
  return (
    <Figure
      viewBox={VIEW}
      title="토크-슬립 곡선"
      caption={`최대토크 슬립 s_m = ${f2(sm)} · 최대토크 불변 · 기동토크 ${f1(ratio)}배(r₂ = ${REF_R2} 대비) · 운전점 s = ${f2(slip)}`}
      controls={
        <>
          <Slider label="2차저항 r₂" min={0.05} max={1} step={0.05} value={r2} onChange={setR2} format={f2} />
          <Slider label="운전 슬립 s" min={0} max={1} step={0.01} value={slip} onChange={setSlip} format={f2} />
        </>
      }
    >
      <line x1={PX0} y1={PY0} x2={PX1} y2={PY0} stroke="var(--line)" strokeWidth={1.2} />
      <line x1={PX0} y1={PY0} x2={PX0} y2={PY1} stroke="var(--line)" strokeWidth={1.2} />
      <text x={PX0 + 4} y={PY1 + 4} fontSize="11" fill="var(--muted)">토크 T</text>
      <text x={PX0} y={PY0 + 14} fontSize="11" fill="var(--muted)">s = 1 (기동)</text>
      <text x={(PX0 + PX1) / 2} y={PY0 + 14} fontSize="11" textAnchor="middle" fill="var(--muted)">속도 →</text>
      <text x={PX1} y={PY0 + 14} fontSize="11" textAnchor="end" fill="var(--muted)">s = 0 (동기)</text>
      <path d={curve(REF_R2)} fill="none" stroke="var(--muted)" strokeWidth={1.4} opacity={0.7} />
      <path d={curve(r2)} fill="none" stroke="var(--cc)" strokeWidth={2.6} />
      {shifted && <Arrow x1={xOf(REF_R2)} y1={yOf(maxTorque()) - 8} x2={xOf(sm)} y2={yOf(maxTorque()) - 8} color={sh.color} width={sh.width} head={8} />}
      <line x1={xOf(sm)} y1={yOf(maxTorque())} x2={xOf(sm)} y2={PY0} stroke={tmax.color} strokeWidth={tmax.width} strokeDasharray="4 3" />
      <circle cx={xOf(sm)} cy={yOf(maxTorque())} r={5} fill={tmax.color} stroke="none" />
      <text x={smX} y={PY0 + 28} fontSize="11" textAnchor="middle" fill={tmax.color}>{svgSub(`s_m = r₂/x = ${f2(sm)}`)}</text>
      {label(tmaxAt, tmax.color, 'T_{max}')}
      <circle cx={xOf(1)} cy={yOf(t1)} r={5} fill={st.color} stroke="none" />
      {label(startLabel, st.color, '기동토크')}
      <line x1={xOf(slip)} y1={yOf(tOp)} x2={xOf(slip)} y2={PY0} stroke={op.color} strokeWidth={op.width} strokeDasharray="3 3" />
      <circle cx={xOf(slip)} cy={yOf(tOp)} r={5} fill={op.color} stroke="none" />
      {label(opLabel, op.color, '운전점')}
    </Figure>
  );
}
