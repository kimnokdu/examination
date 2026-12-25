import { useId, useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { arcPath } from '../../../visuals/common/geom';
import { FigFrame } from '../../FigFrame';
import { across, hits } from './boundary.math';

const KINDS = [{ value: 'E', label: '전기력선' }, { value: 'D', label: '전속선' }] as const;
const EPS = [1, 2, 4, 6].map((v) => ({ value: v, label: `ε₂=${v === 1 ? '' : v}ε₀` }));
const EPS1 = 2;
/** 그림 영역의 너비, 경계의 높이, 위아래 한쪽의 높이, 법선의 자리, 1쪽 선의 경계 위 간격 */
const [W, Y, H, X0, GAP] = [262, 128, 120, 130, 30];
const RAD = Math.PI / 180;

/** 경계점 x 에서 (1쪽이면 위로, 2쪽이면 아래로) 뻗는 선과 가운데의 화살촉. 선은 모두 위에서 아래로 향한다 */
function Line({ x, theta, up }: { x: number; theta: number; up: boolean }) {
  const [sin, cos] = [Math.sin(theta * RAD), Math.cos(theta * RAD)];
  const tan = sin / cos;
  const side = up ? -1 : 1;
  const [mx, my] = [x + side * tan * (H / 2), Y + side * (H / 2)];
  const at = (along: number, across = 0) => `${(mx + along * sin - across * cos).toFixed(1)} ${(my + along * cos + across * sin).toFixed(1)}`;
  return (
    <g>
      <path d={`M${x} ${Y}L${(x + side * tan * H).toFixed(1)} ${Y + side * H}`} stroke="var(--text)" strokeWidth={1.3} fill="none" />
      {mx > 6 && mx < W - 6 && <path d={`M${at(5)}L${at(-4, 4)}L${at(-4, -4)}Z`} fill="var(--text)" stroke="none" />}
    </g>
  );
}

/** 전속선은 경계에서 끊기지 않고 꺾이기만 한다. 전기력선은 유전율이 다른 만큼 경계의 분극전하에서 끝나거나 새로 생긴다 */
export default function RefractionLines() {
  const id = useId();
  const [kind, setKind] = useState<'E' | 'D'>('E');
  const [eps2, setEps2] = useState(6);
  const [t1, setT1] = useState(40);
  const { theta2, e, d } = across(t1, EPS1, eps2);
  // 경계를 뚫는 선의 수는 D 의 법선 성분(전속선) 또는 E 의 법선 성분(전기력선)에 비례한다
  const gap2 = kind === 'D' ? GAP : (GAP * eps2) / EPS1;
  const reach = (theta: number) => H * Math.tan(theta * RAD);
  const top = hits(X0, GAP, 0, W + reach(t1));
  const bottom = hits(X0, gap2, -reach(theta2), W);
  const inside = (x: number) => x > 4 && x < W - 4;
  const same = (list: number[], x: number) => list.some((v) => Math.abs(v - x) < 0.1);
  // 한쪽 선만 닿는 자리
  const charges = gap2 > GAP
    ? { sign: '−', color: 'var(--pole-s)', at: hits(X0, GAP, 0, W).filter((x) => inside(x) && !same(hits(X0, gap2, 0, W), x)) }
    : { sign: '+', color: 'var(--pole-n)', at: hits(X0, gap2, 0, W).filter((x) => inside(x) && !same(hits(X0, GAP, 0, W), x)) };
  const name = kind === 'E' ? '전기력선' : '전속선';
  return (
    <FigFrame title="전기력선의 굴절">
      {() => (
        <div className="fig-body">
          <Seg label="선" options={KINDS} value={kind} onChange={setKind} />
          <Seg label="2쪽의 유전율" options={EPS} value={eps2} onChange={setEps2} />
          <svg className="viz-svg" viewBox="0 0 360 256" role="img" aria-label={`유전율이 다른 두 물질의 경계에서 꺾이는 ${name}`}>
            <defs>
              <clipPath id={`${id}a`}><rect x={0} y={Y - H} width={W} height={H} /></clipPath>
              <clipPath id={`${id}b`}><rect x={0} y={Y} width={W} height={H} /></clipPath>
            </defs>
            <rect x={0} y={Y} width={W} height={H} fill="var(--accent)" fillOpacity={0.05 + 0.03 * eps2} stroke="none" />
            <rect x={0} y={Y - H} width={W} height={H} fill="var(--accent)" fillOpacity={0.05 + 0.03 * EPS1} stroke="none" />
            <g clipPath={`url(#${id}a)`}>{top.map((x) => <Line key={x} x={x} theta={t1} up />)}</g>
            <g clipPath={`url(#${id}b)`}>{bottom.map((x) => <Line key={x} x={x} theta={theta2} up={false} />)}</g>
            <path d={`M0 ${Y}H${W}`} stroke="var(--muted)" strokeWidth={2} fill="none" />
            <path d={`M${X0} ${Y - 70}V${Y + 70}`} stroke="var(--accent)" strokeWidth={1.6} strokeDasharray="5 4" fill="none" />
            {t1 > 0 && (
              <g stroke="var(--accent)" strokeWidth={2.4} fill="none">
                <path d={arcPath(X0, Y, 34, 90, 90 + t1)} />
                <path d={arcPath(X0, Y, 34, 270, 270 + theta2)} />
              </g>
            )}
            {kind === 'E' && charges.at.map((x) => (
              <g key={x}>
                <circle cx={x} cy={Y} r={6} fill={charges.color} stroke="none" />
                <path d={`M${x - 3.4} ${Y}H${x + 3.4}${charges.sign === '+' ? `M${x} ${Y - 3.4}V${Y + 3.4}` : ''}`} stroke="#fff" strokeWidth={1.6} fill="none" />
              </g>
            ))}
            <g fontSize="12" fill="var(--text)">
              <text x={272} y={44}>1쪽(위)</text>
              <text x={272} y={64}>ε₁ = 2ε₀</text>
              <text x={272} y={88} fill="var(--accent)" fontWeight={700}>{`θ₁ = ${t1}°`}</text>
              <text x={272} y={176}>2쪽(아래)</text>
              <text x={272} y={196}>{`ε₂ = ${eps2 === 1 ? '' : eps2}ε₀`}</text>
              <text x={272} y={220} fill="var(--accent)" fontWeight={700}>{`θ₂ = ${theta2.toFixed(1)}°`}</text>
            </g>
          </svg>
          <p className="legend-row">
            <span>{`크기: E₂ = ${e.toFixed(2)} E₁, D₂ = ${d.toFixed(2)} D₁`}</span>
          </p>
          <Slider label="입사각 θ₁" min={0} max={70} step={5} value={t1} onChange={setT1} format={(v) => `${v}°`} />
          <p className="fig-note">
            {eps2 === EPS1 ? '두 쪽의 유전율이 같으면 꺾이지 않는다.'
              : kind === 'D' && t1 === 0 ? '수직으로 들어가면 꺾이지 않는다. 전속선은 하나도 끊기지 않고 곧게 지난다.'
              : kind === 'D' ? '전속선은 하나도 끊기지 않고 경계를 지난다. 꺾이기만 한다.'
                : eps2 > EPS1 ? '아래로 가면 선이 줄어든다. 건너가지 못한 선은 경계의 −분극전하에서 끝난다.'
                  : '아래로 가면 선이 늘어난다. 새 선은 경계의 +분극전하에서 시작한다.'}
            {' '}점선은 법선이다. 경계를 뚫는 법선 성분을 같게 두고 각만 바꾼다. 선이 촘촘할수록 세다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
