import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Axes, makeScale } from '../common/plot';
import { useSyncedState } from '../common/useSyncedState';
import { emph } from '../common/geom';
import { transferPower } from '../math/pw';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { vs?: number; vr?: number; x?: number; delta?: number };

const s = makeScale({ x0: 48, x1: 336, y0: 26, y1: 196 }, [0, 180], [0, 600]);

export default function PowerAngle({ vs = 154, vr = 154, x: xProp = 50, delta: dProp = 30, focus }: Props) {
  const [x, setX] = useSyncedState(xProp);
  const [delta, setDelta] = useSyncedState(dProp);
  const pmax = transferPower(vs, vr, x, 90);
  const p = transferPower(vs, vr, x, delta);
  const curve = emph(focus, 'curve', 'var(--cc)', 2.2);
  const max = emph(focus, 'pmax', 'var(--warn)', 1.4);
  const point = emph(focus, 'point', 'var(--ok)', 1.4);
  const maxOn = isFocus(focus, 'pmax');
  const pointOn = isFocus(focus, 'point');
  const [px, py] = [s.x(delta), s.y(p)];
  // 점 글자의 자리. 곡선과 "최대" 점선을 함께 피한다
  const peakX = s.x(90);
  const lowRight = { x: px + 8, y: Math.min(py + 15, s.box.y1 - 6), anchor: 'start' as const };
  const spot = (() => {
    // 양 끝: 점은 가로축 가까이에 있고, 조금 안쪽은 곡선 아래가 비어 있다
    if (delta < 10) return { x: px + 34, y: py - 6, anchor: 'start' as const };
    if (delta > 150) return { x: px - 34, y: py - 6, anchor: 'end' as const };
    // 꼭대기 부근과 그 너머: 오른쪽 위. 위의 "불안정 영역" 아래에 둔다
    if (delta >= 85) return { x: Math.max(px + 8, peakX + 44), y: Math.max(py - 7, s.box.y0 + 11), anchor: 'start' as const };
    if (px + 60 <= peakX) return lowRight; // 90° 점선에 닿지 않는다
    if (py - s.y(pmax) >= 18) return { x: px - 8, y: py - 4, anchor: 'end' as const };
    // 최대값 선에 바짝 붙은 점: 90° 점선 오른쪽, 내려가는 곡선 아래
    const x0 = Math.max(px + 8, peakX + 6);
    const rightEnd = ((x0 + 52 - s.box.x0) / (s.box.x1 - s.box.x0)) * 180;
    return { x: x0, y: Math.max(py + 15, s.y(transferPower(vs, vr, x, rightEnd)) + 15), anchor: 'start' as const };
  })();
  return (
    <Figure
      viewBox="0 0 360 250"
      title="송전전력과 상차각 곡선"
      caption={`P = ${vs} × ${vr}/${x} × sin${delta}° = ${Math.round(p)} MW · δ = 90° 에서 최대 ${Math.round(pmax)} MW`}
      controls={
        <>
          <Slider label="상차각 δ" min={0} max={180} step={5} value={delta} onChange={setDelta} format={(v) => `${v}°`} />
          <Slider label="리액턴스 X" min={40} max={100} step={5} value={x} onChange={setX} format={(v) => `${v} Ω`} />
        </>
      }
    >
      <rect x={s.x(90)} y={s.box.y0} width={s.x(180) - s.x(90)} height={s.box.y1 - s.box.y0} fill="var(--bad)" stroke="none" opacity={0.1} />
      <Axes s={s} xTicks={[0, 30, 60, 90, 120, 150, 180]} yTicks={[0, 200, 400, 600]} xLabel="δ [°]" yLabel="P [MW]" />
      <text x={s.box.x1} y={s.box.y0 - 7} fontSize="12" textAnchor="end" fill="var(--bad)">불안정 영역</text>
      <path d={s.path((d) => transferPower(vs, vr, x, d))} fill="none" stroke={curve.color} strokeWidth={curve.width} />
      <path d={`M${s.x(90)} ${s.box.y1} V${s.y(pmax)} H${s.box.x0}`} fill="none" stroke={max.color} strokeWidth={maxOn ? 3 : max.width} strokeDasharray="5 4" />
      <text x={s.x(90)} y={s.y(pmax) - (pointOn ? 11 : 7)} fontSize={maxOn ? 14 : 12} textAnchor="middle" fill={max.color}>{`최대 ${Math.round(pmax)} MW`}</text>
      <path d={`M${px} ${s.box.y1} V${py} H${s.box.x0}`} fill="none" stroke={point.color} strokeWidth={pointOn ? 3 : point.width} strokeDasharray="3 3" />
      <circle cx={px} cy={py} r={pointOn ? 6.5 : 4.5} fill={point.color} stroke="none" />
      {/* 90°에서는 "최대" 글자가 이 점의 값이다 */}
      {delta !== 90 && <text x={spot.x} y={spot.y} fontSize={pointOn ? 14 : 12} textAnchor={spot.anchor} fill={point.color}>{`${Math.round(p)} MW`}</text>}
    </Figure>
  );
}
