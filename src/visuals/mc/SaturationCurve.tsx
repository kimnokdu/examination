import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { makeScale } from '../common/plot';
import { svgSub } from '../common/sub';
import { useSyncedState } from '../common/useSyncedState';
import { emphKeep, f2 } from '../common/geom';
import { openCircuitVoltage } from '../math/machine';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { ks?: number };

const [X0, UNIT, Y1] = [70, 118, 186]; // I_f0·I_fs 의 0, I_fs 의 길이, 가로축
const box = { x0: X0, x1: X0 + 2.3 * UNIT, y0: 34, y1: Y1 };
const v = makeScale(box, [0, 2.3], [0, 1.4]); // 전압: 정격 = 1
const i = makeScale(box, [0, 2.3], [0, 2.9]); // 전류: 정격 = 1

export default function SaturationCurve({ ks: ksProp = 1.25, focus }: Props) {
  const [ks, setKs] = useSyncedState(ksProp);
  const ratio = emphKeep(focus, 'ks', 'var(--ok)', 0);
  const zs = emphKeep(focus, 'zs', 'var(--warn)', 1.6);
  const [ksOn, zsOn] = [isFocus(focus, 'ks'), isFocus(focus, 'zs')];
  const x = v.x(ks);
  return (
    <Figure
      viewBox="0 0 360 286"
      title="무부하 포화곡선과 3상 단락곡선으로 본 단락비"
      caption={`K_s = I_{f0}/I_{fs} = ${f2(ks)} → %Z_s = 100/K_s = ${Math.round(100 / ks)}%`}
      controls={<Slider label="단락비 K_s" min={0.5} max={1.6} step={0.05} value={ks} onChange={setKs} format={f2} />}
    >
      <path d={`M${X0} ${box.y0} V${Y1} H${box.x1}`} fill="none" stroke="var(--muted)" strokeWidth={1.2} />
      <text x={X0 - 6} y={v.y(1) + 4} fontSize="11" textAnchor="end" fill="var(--cc)">정격전압</text>
      <text x={X0 - 6} y={i.y(1) + 4} fontSize="11" textAnchor="end" fill="var(--pw)">정격전류</text>
      <path d={`M${X0} ${v.y(1)} H${x}`} stroke="var(--cc)" strokeWidth={1.2} strokeDasharray="4 3" />
      <path d={`M${X0} ${i.y(1)} H${v.x(1)} V${Y1}`} fill="none" stroke="var(--pw)" strokeWidth={1.2} strokeDasharray="4 3" />
      <path d={`M${x} ${v.y(1)} V${Y1}`} stroke={zs.color} strokeWidth={zs.width} strokeDasharray="4 3" />
      <path d={v.path((f) => openCircuitVoltage(f, ks))} fill="none" stroke="var(--cc)" strokeWidth={2.4} />
      <path d={i.path((f) => f)} fill="none" stroke="var(--pw)" strokeWidth={2.4} />
      <circle cx={v.x(1)} cy={i.y(1)} r={4} fill="var(--pw)" stroke="none" />
      <circle cx={x} cy={v.y(1)} r={zsOn ? 6 : 4} fill={zs.color} stroke="none" />
      <circle cx={x} cy={i.y(ks)} r={zsOn ? 6 : 4} fill={zs.color} stroke="none" />
      <text x={X0 + 6} y={24} fontSize="12" fill="var(--cc)">무부하 포화곡선(전압)</text>
      <text x={box.x1} y={128} fontSize="12" textAnchor="end" fill="var(--pw)">단락곡선(전류)</text>

      {/* 가로축 아래: 두 계자전류의 길이 */}
      {[{ k: 'I_{fs}', w: 1, y: 196, c: 'var(--pw)', t: '단락 정격전류' }, { k: 'I_{f0}', w: ks, y: 216, c: 'var(--cc)', t: '무부하 정격전압' }].map((b) => (
        <g key={b.k}>
          <text x={X0 - 6} y={b.y + 10} fontSize="12" textAnchor="end" fill={b.c}>{svgSub(b.k)}</text>
          <rect x={X0} y={b.y} width={b.w * UNIT} height={12} rx={2} fill={b.c} stroke={ksOn ? 'var(--accent)' : 'none'} strokeWidth={3} />
          <text x={X0 + b.w * UNIT + 6} y={b.y + 10} fontSize="11" fill="var(--muted)">{b.t}</text>
        </g>
      ))}
      <text x={180} y={252} fontSize={ksOn ? 16 : 13} textAnchor="middle" fill={ratio.color}>{svgSub(`K_s = I_{f0} ÷ I_{fs} = ${f2(ks)}`)}</text>
      <text x={180} y={274} fontSize={zsOn ? 15 : 12} textAnchor="middle" fill={zs.color}>{svgSub(`Z_s = 정격전압 ÷ 단락전류 = 1 ÷ ${f2(ks)} = ${f2(1 / ks)} pu`)}</text>
    </Figure>
  );
}
