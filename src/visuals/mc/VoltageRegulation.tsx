import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Seg } from '../common/Seg';
import { Arrow } from '../common/Arrow';
import { svgSub } from '../common/sub';
import { useSyncedState } from '../common/useSyncedState';
import { arcPath, emph, f2, polar } from '../common/geom';
import { regulationParts } from '../math/machine';
import { isFocus, type VisualBaseProps } from '../types';

/** p: %저항강하, q: %리액턴스강하, pf: 역률, lead: 진상 */
type Props = VisualBaseProps & { p?: number; q?: number; pf?: number; lead?: boolean };

const [OX, KX, OY] = [14, 136, 142]; // 원점, V₂ 의 끝(강하가 시작하는 곳), V₂ 의 높이
const num = (x: number) => String(Math.round(x * 100) / 100).replace('-', '−');

export default function VoltageRegulation({ p = 2, q = 3, pf: pfProp = 0.8, lead: leadProp = false, focus }: Props) {
  const [pf, setPf] = useSyncedState(pfProp);
  const [lead, setLead] = useSyncedState(leadProp);
  const { sin, res, react, eps } = regulationParts(p, q, pf, lead);
  const K = 104 / Math.hypot(p, q); // 1% 의 길이. V₂ 는 길어서 가운데를 잘라 그린다
  const dir = ((lead ? 1 : -1) * Math.acos(Math.min(1, pf)) * 180) / Math.PI; // 전류의 방향(도)
  const [x1, y1] = polar(KX, OY, p * K, dir);
  const [x2, y2] = polar(x1, y1, q * K, dir + 90);
  const [ix, iy] = polar(OX, OY, 50, dir);
  // p 의 이름: 화살표 가운데 옆. q 끝에서 내린 점선이 그 자리를 지나가면 화살촉 쪽으로 옮긴다
  const [mid, late] = [0.5, 0.72].map((t) => polar(KX + t * (x1 - KX), OY + t * (y1 - OY), 12, dir + 90));
  const [px, py] = Math.abs(mid[0] - x2) > 8 ? mid : late;
  const [qx, qy] = polar((x1 + x2) / 2, (y1 + y2) / 2, 12, lead ? dir : dir + 180);
  const P = emph(focus, 'p', 'var(--warn)', 2.4);
  const Q = emph(focus, 'q', 'var(--pw)', 2.4);
  const e = emph(focus, 'eps', 'var(--ok)', 2);
  const [pOn, qOn, eOn] = ['p', 'q', 'eps'].map((k) => isFocus(focus, k));
  const rows = [
    { from: KX, to: x1, y: 214, st: P, on: pOn, text: `p cosθ = ${num(res)}%` },
    { from: x1, to: x2, y: 234, st: Q, on: qOn, text: `q sinθ = ${num(react)}%` },
    { from: KX, to: x2, y: 256, st: e, on: eOn, text: `ε = ${num(eps)}%` },
  ];
  return (
    <Figure
      viewBox="0 0 360 272"
      title="%저항강하와 %리액턴스강하로 본 전압변동률"
      caption={`ε = p cosθ ${lead ? '−' : '+'} q sinθ = ${p}×${f2(pf)} ${lead ? '−' : '+'} ${q}×${f2(sin)} = ${num(eps)}%`}
      controls={
        <>
          <Seg label="부하의 역률" options={[{ value: false, label: '지상(유도성)' }, { value: true, label: '진상(용량성)' }]} value={lead} onChange={setLead} />
          <Slider label="역률 cosθ" min={0.5} max={1} step={0.05} value={pf} onChange={setPf} format={f2} />
        </>
      }
    >
      <text x={350} y={24} fontSize="13" textAnchor="end">{`${lead ? '진상' : '지상'}: ε = p cosθ ${lead ? '−' : '+'} q sinθ`}</text>
      <text x={350} y={44} fontSize="12" textAnchor="end" fill="var(--muted)">{`p = ${num(p)}%, q = ${num(q)}%`}</text>
      <path d={`M${KX} ${OY} V262 M${x1} ${y1} V240 M${x2} ${y2} V262`} fill="none" stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 3" />
      <Arrow x1={OX} y1={OY} x2={KX} y2={OY} color="var(--cc)" width={2} />
      <path d={`M92 ${OY + 7} L98 ${OY - 7} M99 ${OY + 7} L105 ${OY - 7}`} stroke="var(--cc)" strokeWidth={1.4} />
      <text x={50} y={OY + (lead ? 17 : -7)} fontSize="13" textAnchor="middle" fill="var(--cc)">{svgSub('V_2')}</text>
      {Math.abs(dir) > 8 && (
        <>
          <Arrow x1={OX} y1={OY} x2={ix} y2={iy} color="currentColor" width={1.6} />
          <text x={ix + 5} y={iy + (lead ? 2 : 10)} fontSize="13">{svgSub('I_2')}</text>
          <path d={arcPath(OX, OY, 24, Math.min(0, dir), Math.max(0, dir))} fill="none" stroke="currentColor" strokeWidth={1.2} />
        </>
      )}
      <Arrow x1={KX} y1={OY} x2={x1} y2={y1} color={P.color} width={P.width} />
      <Arrow x1={x1} y1={y1} x2={x2} y2={y2} color={Q.color} width={Q.width} />
      <text x={px} y={py + 4} fontSize={pOn ? 16 : 13} textAnchor="middle" fill={P.color}>p</text>
      <text x={qx} y={qy + 4} fontSize={qOn ? 16 : 13} textAnchor="middle" fill={Q.color}>q</text>
      {rows.map((r) => (
        <g key={r.y}>
          {Math.abs(r.to - r.from) > 1 && <Arrow x1={r.from} y1={r.y} x2={r.to} y2={r.y} color={r.st.color} width={r.st.width + 1.5} head={11} />}
          <text x={354} y={r.y + 4} fontSize={r.on ? 14 : 12} textAnchor="end" fill={r.st.color}>{r.text}</text>
        </g>
      ))}
    </Figure>
  );
}
