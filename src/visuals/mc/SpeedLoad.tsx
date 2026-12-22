import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Arrow } from '../common/Arrow';
import { Axes, makeScale } from '../common/plot';
import { useSyncedState } from '../common/useSyncedState';
import { emph, f2 } from '../common/geom';
import { seriesSpeed, shuntSpeed } from '../math/machine';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { load?: number };

const s = makeScale({ x0: 44, x1: 336, y0: 24, y1: 204 }, [0, 1.5], [0, 4]);
const DANGER = 2.5;

export default function SpeedLoad({ load: loadProp = 1, focus }: Props) {
  const [load, setLoad] = useSyncedState(loadProp);
  const series = emph(focus, 'series', 'var(--pw)', 2.2);
  const shunt = emph(focus, 'shunt', 'var(--cc)', 2.2);
  const seriesOn = isFocus(focus, 'series');
  const shuntOn = isFocus(focus, 'shunt');
  const danger = isFocus(focus, 'danger');
  const vs = seriesSpeed(load);
  const vh = shuntSpeed(load);
  const x = s.x(load);
  return (
    <Figure
      viewBox="0 0 360 260"
      title="직권과 분권 전동기의 속도-부하 곡선"
      caption={`부하 ${Math.round(load * 10) / 10}배 → 직권 ${f2(vs)}배 · 분권 ${f2(vh)}배 속도 · 직권은 가벼울수록 폭주한다`}
      controls={<Slider label="부하전류" min={0.1} max={1.5} step={0.1} value={load} onChange={setLoad} format={(v) => `${v}배`} />}
    >
      <rect x={s.box.x0} y={s.box.y0} width={s.box.x1 - s.box.x0} height={s.y(DANGER) - s.box.y0} fill="var(--bad)" fillOpacity={danger ? 0.26 : 0.1} stroke={danger ? 'var(--bad)' : 'none'} strokeWidth={2} />
      <Axes s={s} xTicks={[0, 0.5, 1, 1.5]} yTicks={[0, 1, 2, 3, 4]} xLabel="부하전류 (정격 = 1)" yLabel="속도 (정격 = 1)" />
      <text x={s.box.x1 - 6} y={s.y(3.4)} fontSize={danger ? 17 : 13} textAnchor="end" fill="var(--bad)">위험속도</text>
      <path d={s.path(seriesSpeed, 0.05)} fill="none" stroke={series.color} strokeWidth={series.width} />
      <path d={s.path(shuntSpeed)} fill="none" stroke={shunt.color} strokeWidth={shunt.width} />
      <text x={s.x(1.25)} y={s.y(seriesSpeed(1.25)) + 18} fontSize={seriesOn ? 15 : 12} textAnchor="middle" fill={series.color}>직권</text>
      <text x={s.x(1.3)} y={s.y(shuntSpeed(1.3)) - 12} fontSize={shuntOn ? 15 : 12} textAnchor="middle" fill={shunt.color}>분권</text>
      {vs <= 4
        ? <circle cx={x} cy={s.y(vs)} r={seriesOn ? 7.5 : 6} fill={series.color} stroke="none" />
        : <Arrow x1={x} y1={s.box.y0 + 24} x2={x} y2={s.box.y0 + 1} color={series.color} width={series.width + 1} head={10} />}
      <circle cx={x} cy={s.y(vh)} r={shuntOn ? 6 : 4} fill={shunt.color} stroke="none" />
    </Figure>
  );
}
