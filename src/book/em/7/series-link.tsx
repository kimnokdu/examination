import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { minus } from '../../../visuals/common/geom';
import { FigFrame } from '../../FigFrame';
import { linkages, mutualOf, PAIR, series } from './mutual.math';

const TOP = 50;
const BOT = 96;
const TURN = 20;
const fmt = (v: number) => minus(Number(v.toFixed(1)) || 0);

/** 앞쪽 가닥의 전류 화살촉. down 이면 아래로(자속은 오른쪽), 아니면 위로(왼쪽) */
function Winding({ x, down }: { x: number; down: boolean }) {
  const [a, b] = down ? [TOP, BOT] : [BOT, TOP];
  const turns = [0, 1, 2, 3];
  const [dx, dy] = [TURN / 2, b - a];
  const len = Math.hypot(dx, dy);
  const [ux, uy] = [dx / len, dy / len];
  return (
    <>
      {turns.slice(0, 3).map((k) => <line key={k} x1={x + k * TURN + dx} y1={b} x2={x + (k + 1) * TURN} y2={a} stroke="var(--m-copper)" strokeWidth={2} strokeDasharray="3 4" opacity={0.7} />)}
      {turns.map((k) => <line key={k} x1={x + k * TURN} y1={a} x2={x + k * TURN + dx} y2={b} stroke="var(--m-copper)" strokeWidth={4} strokeLinecap="round" />)}
      {[0, 2].map((k) => {
        const [mx, my] = [x + k * TURN + dx * 0.62, a + dy * 0.62];
        return <path key={k} d={`M${mx + 7 * ux} ${my + 7 * uy}L${mx - 4 * ux - 5 * uy} ${my - 4 * uy + 5 * ux}L${mx - 4 * ux + 5 * uy} ${my - 4 * uy - 5 * ux}Z`} fill="var(--flow)" />;
      })}
    </>
  );
}

/** 코일 속을 지나는 자속의 쪽과 크기. value 는 오른쪽이 + 다 */
function FluxArrow({ x, y, value }: { x: number; y: number; value: number }) {
  const len = value * 1.7;
  if (Math.abs(len) < 4) return <circle cx={x} cy={y} r={3} fill="var(--ph-b)" />;
  const s = Math.sign(len);
  const [a, b] = [x - len / 2, x + len / 2];
  const h = Math.min(9, Math.abs(len) * 0.6);
  return (
    <>
      <line x1={a} y1={y} x2={b - s * h} y2={y} stroke="var(--ph-b)" strokeWidth={4} />
      <path d={`M${b} ${y}L${b - s * h} ${y - 6}L${b - s * h} ${y + 6}Z`} fill="var(--ph-b)" />
    </>
  );
}

/** 결합이 셀수록 가동과 차동의 합성 인덕턴스가 2M 만큼 벌어진다 */
export default function SeriesLink() {
  const [k, setK] = useState(0.5);
  const [sign, setSign] = useState<1 | -1>(1);
  const { l1, l2 } = PAIR;
  const m = mutualOf(l1, l2, k);
  const { own: [a, b], screen: [right1, right2] } = linkages(l1, l2, m, sign);
  const total = series(l1, l2, m, sign);
  const unit = 316 / series(l1, l2, mutualOf(l1, l2, 1), 1);
  const [x1, x2] = [52, 230];
  return (
    <FigFrame title="두 코일의 직렬접속">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 212" role="img" aria-label="한 막대에 감은 두 코일을 직렬로 이은 그림. 점의 자리, 코일마다 속을 지나는 자속의 화살표와 쇄교자속, 합성 인덕턴스의 막대">
            <rect x={36} y={60} width={288} height={26} fill="var(--m-iron)" opacity={0.18} />
            <path d={`M14 ${TOP}H${x1}`} stroke="var(--m-copper)" strokeWidth={2} fill="none" />
            <path d={`M${x1 + 3 * TURN + TURN / 2} ${BOT}V112H${x2 - 22}V${sign === 1 ? TOP : BOT}H${x2}`} stroke="var(--m-copper)" strokeWidth={2} fill="none" />
            <path d={`M${x2 + 3 * TURN + TURN / 2} ${sign === 1 ? BOT : TOP}H346`} stroke="var(--m-copper)" strokeWidth={2} fill="none" />
            <Winding x={x1} down />
            <Winding x={x2} down={sign === 1} />
            <circle cx={x1 - 12} cy={TOP - 10} r={4.5} fill="var(--text)" />
            <circle cx={sign === 1 ? x2 - 10 : x2 + 3 * TURN + TURN / 2 + 10} cy={TOP - 10} r={4.5} fill="var(--text)" />
            <text x={14} y={TOP + 16} fontSize="13" fill="var(--flow)">I →</text>
            <text x={x1 + 35} y={32} fontSize="12" textAnchor="middle" fill="var(--text)">코일 1 ({l1} mH)</text>
            <text x={x2 + 35} y={32} fontSize="12" textAnchor="middle" fill="var(--text)">코일 2 ({l2} mH)</text>
            <FluxArrow x={x1 + 35} y={73} value={right1} />
            <FluxArrow x={x2 + 35} y={73} value={right2} />
            <text x={x1 + 35} y={130} fontSize="12" textAnchor="middle" fill="var(--ph-b)">{l1} {sign > 0 ? '+' : '−'} {fmt(m)} = {fmt(a)}</text>
            <text x={x2 + 35} y={130} fontSize="12" textAnchor="middle" fill="var(--ph-b)">{l2} {sign > 0 ? '+' : '−'} {fmt(m)} = {fmt(b)}</text>
            <text x={22} y={156} fontSize="12" fill="var(--muted)">M이 없을 때 L₁ + L₂ = {l1 + l2} mH</text>
            <rect x={22} y={162} width={(l1 + l2) * unit} height={10} fill="var(--line)" />
            <text x={22} y={191} fontSize="12" fill="var(--text)">합성 L = {fmt(total)} mH</text>
            <rect x={22} y={196} width={total * unit} height={12} fill="var(--accent)" />
            <line x1={22 + (l1 + l2) * unit} y1={160} x2={22 + (l1 + l2) * unit} y2={210} stroke="var(--text)" strokeDasharray="3 3" />
          </svg>
          <Seg label="접속" options={[{ value: 1, label: '가동접속' }, { value: -1, label: '차동접속' }] as const} value={sign} onChange={setSign} />
          <Slider label="결합계수 k" min={0} max={1} step={0.05} value={k} onChange={setK} format={(v) => v.toFixed(2)} />
          <p className="fig-note">M = <strong>{fmt(m)} mH</strong>. 화살표는 코일 속을 지나는 자속의 쪽과 크기다(아주 작으면 점). 아래 식은 제 전류가 만드는 자속의 쪽을 +로 센 쇄교자속(1 A일 때, mWb)이고, 둘을 더하면 합성 L이 된다. 점은 전류가 점으로 들어갈 때 자속이 같은 쪽이 되는 끝이다.{a < 0 ? ' 지금은 M이 L₁보다 커서 코일 1 속의 자속이 뒤집혔다.' : ''}</p>
        </div>
      )}
    </FigFrame>
  );
}
