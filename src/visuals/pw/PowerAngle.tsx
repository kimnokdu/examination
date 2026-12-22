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
  // 곡선이 오르는 동안은 점의 오른쪽 아래, 내려가는 동안은 오른쪽 위가 빈 곳이다.
  // 꼭대기를 막 지난 곳은 최대값 글자를 비켜 오른쪽으로 더 민다
  const atEnd = delta > 150;
  const labelX = atEnd ? px - 8 : delta > 90 ? Math.max(px + 8, s.x(90) + 44) : px + 8;
  const labelY = delta <= 90 ? Math.min(py + 15, s.box.y1 - 6) : Math.max(py - 7, s.box.y0 + 11); // 위의 "불안정 영역" 아래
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
      <text x={s.x(90)} y={s.y(pmax) - 7} fontSize={maxOn ? 14 : 12} textAnchor="middle" fill={max.color}>{`최대 ${Math.round(pmax)} MW`}</text>
      <path d={`M${px} ${s.box.y1} V${py} H${s.box.x0}`} fill="none" stroke={point.color} strokeWidth={pointOn ? 3 : point.width} strokeDasharray="3 3" />
      <circle cx={px} cy={py} r={pointOn ? 7 : 4.5} fill={point.color} stroke="none" />
      <text x={labelX} y={labelY} fontSize={pointOn ? 14 : 12} textAnchor={atEnd ? 'end' : 'start'} fill={point.color}>{`${Math.round(p)} MW`}</text>
    </Figure>
  );
}
