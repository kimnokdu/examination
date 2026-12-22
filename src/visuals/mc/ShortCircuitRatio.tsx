import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Arrow } from '../common/Arrow';
import { Axes, makeScale } from '../common/plot';
import { svgSub } from '../common/sub';
import { useSyncedState } from '../common/useSyncedState';
import { emph, f1, f2 } from '../common/geom';
import { syncMachine, terminalVoltage } from '../math/machine';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { ks?: number };

const s = makeScale({ x0: 44, x1: 336, y0: 24, y1: 134 }, [0, 1.2], [0, 3]);
const BX = 92;
/** 막대 180px 에 해당하는 값: 단락비 0.5~2 에서의 최대 */
const FULL = { zs: 2, regulation: 1.72, pmax: 2.72 };
const REF = syncMachine(1);

export default function ShortCircuitRatio({ ks: ksProp = 1, focus }: Props) {
  const [ks, setKs] = useSyncedState(ksProp);
  const m = syncMachine(ks);
  const reg = emph(focus, 'regulation', 'var(--warn)', 2);
  const regOn = isFocus(focus, 'regulation');
  const bars = [
    { key: 'zs', name: '동기임피던스', v: m.xs, ref: REF.xs, full: FULL.zs, text: `${f2(m.xs)} pu`, color: 'var(--pw)' },
    { key: 'regulation', name: '전압변동률', v: m.regulation, ref: REF.regulation, full: FULL.regulation, text: `${Math.round(m.regulation * 100)}%`, color: 'var(--warn)' },
    { key: 'pmax', name: '최대출력', v: m.pmax, ref: REF.pmax, full: FULL.pmax, text: `${f2(m.pmax)}배`, color: 'var(--ok)' },
  ];
  return (
    <Figure
      viewBox="0 0 360 290"
      title="단락비에 따른 외부특성과 동기임피던스, 전압변동률, 최대출력"
      caption={`단락비 ${f1(ks)} → Z_s = 1/${f1(ks)} = ${f2(m.xs)} pu · 변동률 ${Math.round(m.regulation * 100)}% · 최대출력 ${f2(m.pmax)}배 (역률 0.8 지상, 저항 무시)`}
      controls={<Slider label="단락비 K_s" min={0.5} max={2} step={0.1} value={ks} onChange={setKs} format={f1} />}
    >
      <Axes s={s} xTicks={[0, 0.5, 1]} yTicks={[0, 1, 2, 3]} xLabel="부하전류 (정격 = 1)" yLabel="단자전압 (정격 = 1)" />
      {/* K_s = 1 이면 점선이 실선에 가려 가리킬 것이 없다 */}
      {ks !== 1 && <text x={s.box.x1} y={s.box.y0 - 7} fontSize="11" textAnchor="end" fill="var(--muted)">{svgSub('점선: K_s = 1')}</text>}
      <path d={`M${s.x(1)} ${s.box.y1} V${s.y(1)} H${s.box.x0}`} fill="none" stroke="var(--muted)" strokeWidth={1} strokeDasharray="2 3" />
      <path d={s.path((i) => terminalVoltage(1, i))} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="6 4" />
      <path d={s.path((i) => terminalVoltage(ks, i))} fill="none" stroke="var(--cc)" strokeWidth={2.4} />
      <circle cx={s.x(1)} cy={s.y(1)} r={4} fill="currentColor" stroke="none" />
      <Arrow x1={s.x(0.035)} y1={s.y(1)} x2={s.x(0.035)} y2={s.y(m.e)} color={reg.color} width={reg.width} head={7} />
      <text x={s.x(0.03)} y={s.y(1) + 15} fontSize={regOn ? 15 : 12} fill={reg.color}>변동률</text>
      {bars.map((b, i) => {
        const y = 182 + i * 30;
        const on = isFocus(focus, b.key);
        const w = (b.v / b.full) * 180;
        const rx = BX + (b.ref / b.full) * 180;
        return (
          <g key={b.key}>
            <text x={BX - 6} y={y + 12} fontSize={on ? 13 : 12} textAnchor="end" fill={on ? b.color : 'currentColor'}>{b.name}</text>
            <rect x={BX} y={y} width={w} height={16} rx={2} fill={b.color} stroke={on ? 'var(--accent)' : 'none'} strokeWidth={3} />
            <line x1={rx} y1={y - 5} x2={rx} y2={y + 21} stroke="currentColor" strokeWidth={1.4} />
            <text x={BX + 188} y={y + 12} fontSize={on ? 15 : 12} fill={b.color}>{b.text}</text>
          </g>
        );
      })}
      <text x={BX} y={280} fontSize="11" fill="var(--muted)">{svgSub('세로 눈금 = K_s 1일 때')}</text>
    </Figure>
  );
}
