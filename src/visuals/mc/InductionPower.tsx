import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { svgSub } from '../common/sub';
import { useSyncedState } from '../common/useSyncedState';
import { f2 } from '../common/geom';
import { inductionSplit } from '../math/machine';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { p2?: number; s?: number };

/** P₂ 의 띠 폭(px)과 위 가장자리 */
const [BAND, TOP] = [100, 40];
const [X0, SPLIT, DOWN, HEAD] = [16, 186, 242, 314];
const num = (v: number) => String(Math.round(v * 100) / 100);

export default function InductionPower({ p2 = 10, s: sProp = 0.04, focus }: Props) {
  const [s, setS] = useSyncedState(sProp);
  const { copper, output } = inductionSplit(p2, s);
  const wc = Math.max(3, s * BAND);
  const wo = (1 - s) * BAND;
  const cTop = TOP + BAND - s * BAND;
  const bottom = cTop + wc;
  // 강조는 띠 바깥에 두른 테두리로 보여 띠의 색(뜻)은 그대로 둔다. 얇은 동손 띠는 진하게 칠한다
  const band = (key: string, color: string, d: string, opacity = 0.3) => (
    <g>
      {isFocus(focus, key) && <path d={d} fill="none" stroke="var(--accent)" strokeWidth={8} />}
      <path d={d} fill="var(--bg)" stroke="none" />
      <path d={d} fill={color} fillOpacity={opacity} stroke={color} strokeWidth={1} />
    </g>
  );
  const size = (key: string) => (isFocus(focus, key) ? 14 : 12);
  const cx = DOWN - wc / 2;
  return (
    <Figure
      viewBox="0 0 360 230"
      title="유도전동기 2차 입력의 분배"
      caption={`P₂ : P_{c2} : P_o = 1 : ${num(s)} : ${num(1 - s)} → ${num(p2)} = ${num(copper)} + ${num(output)} kW`}
      controls={<Slider label="슬립 s" min={0} max={0.3} step={0.01} value={s} onChange={setS} format={f2} />}
    >
      {band('P2', 'var(--warn)', `M${X0} ${TOP} H${SPLIT} V${TOP + BAND} H${X0} Z`)}
      {band('Po', 'var(--ok)', `M${SPLIT} ${TOP} H${HEAD} V${TOP - 8} L${HEAD + 32} ${TOP + wo / 2} L${HEAD} ${TOP + wo + 8} V${TOP + wo} H${SPLIT} Z`)}
      {s > 0 && band('Pc2', 'var(--bad)', `M${SPLIT} ${cTop} H${DOWN} V186 H${DOWN + 6} L${cx} 200 L${DOWN - wc - 6} 186 H${DOWN - wc} V${bottom} H${SPLIT} Z`, 1)}
      <text className="on-fill" x={(X0 + SPLIT) / 2} y={TOP + 44} fontSize={size('P2')} textAnchor="middle">2차 입력</text>
      <text className="on-fill" x={(X0 + SPLIT) / 2} y={TOP + 66} fontSize={size('P2')} textAnchor="middle">{svgSub(`P₂ = ${num(p2)} kW`)}</text>
      <text className="on-fill" x={SPLIT + 70} y={TOP + wo / 2 - 4} fontSize={size('Po')} textAnchor="middle">기계적 출력</text>
      <text className="on-fill" x={SPLIT + 70} y={TOP + wo / 2 + 16} fontSize={size('Po')} textAnchor="middle">{`(1−s)P₂ = ${num(output)} kW`}</text>
      <text x={254} y={178} fontSize={size('Pc2')} fill="var(--bad)">2차 동손</text>
      <text x={254} y={198} fontSize={size('Pc2')} fill="var(--bad)">{`sP₂ = ${num(copper)} kW`}</text>
    </Figure>
  );
}
