import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Axes, makeScale } from '../common/plot';
import { useSyncedState } from '../common/useSyncedState';
import { emph, f1, f2 } from '../common/geom';
import { shaftTorque } from '../math/machine';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { kw?: number; rpm?: number };

const s = makeScale({ x0: 50, x1: 336, y0: 26, y1: 196 }, [400, 2000], [0, 250]);
const comma = (v: number) => v.toLocaleString('en-US');

export default function TorqueSpeed({ kw = 10, rpm: rpmProp = 1000, focus }: Props) {
  const [rpm, setRpm] = useSyncedState(rpmProp);
  const t = shaftTorque(kw, rpm);
  const kgm = (0.975 * kw * 1000) / rpm;
  const curve = emph(focus, 'curve', 'var(--pw)', 2.2);
  const point = emph(focus, 'point', 'var(--ok)', 1.4);
  const unit = emph(focus, 'unit', 'var(--muted)', 1);
  const pointOn = isFocus(focus, 'point');
  const unitOn = isFocus(focus, 'unit');
  const [px, py] = [s.x(rpm), s.y(t)];
  // 곡선은 점의 오른쪽 위를 지나지 않는다. 오른쪽 끝에서는 점 위에, 위쪽 끝에서는 곡선에서 떨어진 오른쪽에 둔다
  const spot = px > 270 ? { x: 340, anchor: 'end' as const, y: py - 38 }
    : py < 60 ? { x: px + 30, anchor: 'start' as const, y: py + 8 }
    : { x: px + 8, anchor: 'start' as const, y: py - 24 };
  return (
    <Figure
      viewBox="0 0 360 250"
      title="출력이 일정할 때의 토크와 회전수"
      caption={`T = 9.55P/N = 9.55 × ${comma(kw * 1000)}/${comma(rpm)} = ${f1(t)} N·m · 같은 출력이면 느릴수록 토크가 크다`}
      controls={<Slider label="회전수 N" min={400} max={2000} step={100} value={rpm} onChange={setRpm} format={(v) => `${v} rpm`} />}
    >
      <Axes s={s} xTicks={[500, 1000, 1500, 2000]} yTicks={[0, 100, 200]} xLabel="회전수 N [rpm]" yLabel="토크 T [N·m]" />
      <path d={s.path((n) => shaftTorque(kw, n))} fill="none" stroke={curve.color} strokeWidth={curve.width} />
      <text x={336} y={19} fontSize={isFocus(focus, 'curve') ? 14 : 12} textAnchor="end" fill={curve.color}>{`P = ${kw} kW 일정`}</text>
      <path d={`M${px} ${s.box.y1} V${py} H${s.box.x0}`} fill="none" stroke={point.color} strokeWidth={pointOn ? 3 : point.width} strokeDasharray="4 3" />
      <circle cx={px} cy={py} r={pointOn ? 7 : 4.5} fill={point.color} stroke="none" />
      <text x={spot.x} y={spot.y} fontSize={pointOn ? 15 : 13} textAnchor={spot.anchor} fill={point.color}>{`${f1(t)} N·m`}</text>
      <text x={spot.x} y={spot.y + 17} fontSize={unitOn ? 15 : 12} textAnchor={spot.anchor} fill={unit.color}>{`= ${f2(kgm)} kg·m`}</text>
    </Figure>
  );
}
