import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Axes, makeScale } from '../common/plot';
import { useSyncedState } from '../common/useSyncedState';
import { emphKeep, f2 } from '../common/geom';
import { bestLoad, efficiency } from '../math/machine';
import { isFocus, type VisualBaseProps } from '../types';

/** iron: 철손 [W], copper: 전부하 동손 [W], rated: 정격출력 [W], m: 부하율 */
type Props = VisualBaseProps & { iron?: number; copper?: number; rated?: number; m?: number };

const num = (x: number) => Math.round(x).toLocaleString('en-US');

export default function MaxEfficiency({ iron = 500, copper = 2000, rated = 150000, m: mProp = 0.5, focus }: Props) {
  const [m, setM] = useSyncedState(mProp);
  const best = bestLoad(iron, copper);
  const top100 = Math.ceil(efficiency(best, rated, iron, copper)); // 최대효율 바로 위의 정수 눈금
  const eta = makeScale({ x0: 52, x1: 340, y0: 28, y1: 98 }, [0, 1.1], [top100 - 2, top100]);
  const loss = makeScale({ x0: 52, x1: 340, y0: 138, y1: 234 }, [0, 1.1], [0, copper * 1.1]);
  const cu = m * m * copper;
  const fe = emphKeep(focus, 'iron', 'var(--warn)', 2.2);
  const c = emphKeep(focus, 'copper', 'var(--pw)', 2.2);
  const top = emphKeep(focus, 'best', 'var(--ok)', 1.4);
  const [feOn, cOn, topOn] = ['iron', 'copper', 'best'].map((k) => isFocus(focus, k));
  const now = efficiency(m, rated, iron, copper);
  return (
    <Figure
      viewBox="0 0 360 268"
      title="부하율에 따른 변압기의 손실과 효율"
      caption={`부하율 ${f2(m)}: 동손 ${f2(m)}² × ${num(copper)} = ${num(cu)} W, 철손 ${num(iron)} W → 효율 ${f2(now)}%${Math.abs(m - best) < 0.005 ? ' (최대)' : ''}`}
      controls={<Slider label="부하율 m" min={0.15} max={1} step={0.05} value={m} onChange={setM} format={f2} />}
    >
      <Axes s={eta} yTicks={[top100 - 2, top100 - 1, top100]} yLabel={`효율 [%] (예: 정격 ${num(rated / 1000)} kVA, 역률 1)`} />
      <Axes s={loss} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, iron, copper]} yLabel="손실 [W]" xLabel="부하율 m" fmtY={num} />
      <path d={`M${eta.x(best)} ${eta.y(efficiency(best, rated, iron, copper))} V${loss.box.y1}`} stroke={top.color} strokeWidth={top.width} strokeDasharray="5 3" />
      <path d={eta.path((x) => efficiency(x, rated, iron, copper), 0.02)} fill="none" stroke="var(--cc)" strokeWidth={2.4} />
      <path d={loss.path(() => iron)} fill="none" stroke={fe.color} strokeWidth={fe.width} />
      <path d={loss.path((x) => x * x * copper)} fill="none" stroke={c.color} strokeWidth={c.width} />
      <circle cx={eta.x(m)} cy={eta.y(now)} r={4.5} fill="var(--cc)" stroke="none" />
      <circle cx={loss.x(m)} cy={loss.y(iron)} r={4.5} fill={fe.color} stroke="none" />
      <circle cx={loss.x(m)} cy={loss.y(cu)} r={4.5} fill={c.color} stroke="none" />
      <text x={338} y={loss.y(iron) + 15} fontSize={feOn ? 14 : 12} textAnchor="end" fill={fe.color}>{`철손 ${num(iron)} W (일정)`}</text>
      <text x={290} y={154} fontSize={cOn ? 13 : 12} textAnchor="end" fill={c.color}>{`동손 m² × ${num(copper)}`}</text>
      <text x={eta.x(best) + 8} y={119} fontSize={topOn ? 13 : 12} fill={top.color}>{`m = √(${iron}/${copper}) = ${f2(best)}`}</text>
    </Figure>
  );
}
