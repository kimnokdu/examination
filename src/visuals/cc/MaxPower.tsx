import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Axes, makeScale } from '../common/plot';
import { svgSub } from '../common/sub';
import { useSyncedState } from '../common/useSyncedState';
import { emph, f2, minus } from '../common/geom';
import { bestLoadRatio, loadPowerRatio } from '../math/ac';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { xl?: number; x?: number };

const s = makeScale({ x0: 44, x1: 296, y0: 108, y1: 244 }, [0, 4], [0, 1.1]);
const signed = (v: number) => minus(f2(v));

export default function MaxPower({ xl: xlProp = -1, x = 1, focus }: Props) {
  const [xl, setXl] = useSyncedState(xlProp);
  const sum = x * (1 + xl); // 남는 리액턴스 (R 단위)
  const best = bestLoadRatio(sum);
  const top = loadPowerRatio(best, sum);
  const box = emph(focus, 'reactance', 'var(--text)', 1.6);
  const curve = emph(focus, 'reactance', 'var(--ok)', 2.8);
  const peak = emph(focus, 'peak', 'var(--bad)', 1.4);
  const inner = `X = ${x === 1 ? '' : x}R`; // 전원 내부 리액턴스. 회색 곡선과 백분율은 이 값에서만 맞다
  const caption =
    Math.abs(sum) < 1e-9
      ? 'X_L = −X → 리액턴스 합 0 · R_L = R 에서 최대 P = V²/4R'
      : `리액턴스 합 ${signed(1 + xl)}X 가 남는다 → 아무리 맞춰도 P_{max} 의 ${Math.round(top * 100)}% (${inner}일 때)`;
  // 곡선 오른쪽 끝의 값이 서로 가까워서 이름은 가운데 곡선 끝을 기준으로 위아래에 벌려 둔다
  const endY = s.y(loadPowerRatio(4, x)) + 4;
  return (
    <Figure
      viewBox="0 0 360 290"
      title="최대전력 전달: 부하 저항에 따른 부하 전력"
      caption={caption}
      controls={<Slider label="X_L / X" min={-2} max={2} step={0.25} value={xl} onChange={setXl} format={signed} />}
    >
      <path d="M40 31 V22 H92 M180 22 H232 M320 22 H340 V66 H40 V57" fill="none" stroke="var(--text)" strokeWidth={1.6} />
      <circle cx={40} cy={44} r={13} fill="none" stroke="var(--cc)" strokeWidth={2} />
      <text x={40} y={48} fontSize="11" textAnchor="middle">{svgSub('V_g')}</text>
      <g fill="none" stroke={box.color} strokeWidth={box.width}>
        <rect x={92} y={10} width={88} height={24} rx={3} />
        <rect x={232} y={10} width={88} height={24} rx={3} />
      </g>
      <text x={136} y={27} fontSize="13" textAnchor="middle">R + jX</text>
      <text x={276} y={27} fontSize="13" textAnchor="middle">{svgSub('R_L + jX_L')}</text>
      <text x={136} y={49} fontSize="11" textAnchor="middle" fill="var(--muted)">{`전원 내부 (예: ${inner})`}</text>
      <text x={276} y={49} fontSize="11" textAnchor="middle" fill="var(--muted)">부하</text>

      <Axes s={s} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 0.5, 1]} xLabel="R_L/R" yLabel="P/P_{max}" />
      {[['X_L = −X', 0, -13], ['X_L = 0', 1, 0], ['X_L = +X', 2, 14]].map(([name, k, dy]) => (
        <g key={name}>
          <path d={s.path((r) => loadPowerRatio(r, x * Number(k)))} fill="none" stroke="var(--muted)" strokeWidth={1.1} />
          <text x={302} y={endY + Number(dy)} fontSize="11" fill="var(--muted)">{svgSub(String(name))}</text>
        </g>
      ))}
      <path d={s.path((r) => loadPowerRatio(r, sum))} fill="none" stroke={curve.color} strokeWidth={curve.width} />
      <line x1={s.x(best)} y1={s.y(top)} x2={s.x(best)} y2={s.box.y1} stroke={peak.color} strokeWidth={peak.width} strokeDasharray="4 3" />
      <circle cx={s.x(best)} cy={s.y(top)} r={isFocus(focus, 'peak') ? 7 : 4} fill={peak.color} stroke="none" />
      <text x={s.x(best) + 5} y={s.box.y1 - 6} fontSize="12" fill={peak.color}>{svgSub(`R_L = ${f2(best)}R`)}</text>
    </Figure>
  );
}
