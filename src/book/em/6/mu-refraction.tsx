import { useId, useState } from 'react';
import { makeScale, Axes } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { arcPath } from '../../../visuals/common/geom';
import { FigFrame } from '../../FigFrame';
import { out } from './mu-refraction.math';

const MUS = [1, 10, 100, 1000, 5000].map((v) => ({ value: v, label: String(v) }));
const RAD = Math.PI / 180;
/** 위쪽 그림의 너비, 경계의 높이, 위아래의 높이, 법선의 자리, 철 속에서 선끼리의 간격 */
const [W, Y, H, X0, GAP] = [262, 82, 70, 131, 18];
const S = makeScale({ x0: 40, x1: 340, y0: 20, y1: 140 }, [0, 90], [0, 90]);

/** 경계점 x 에서 법선과 theta 인 선. up 이면 위(공기)로, 아니면 아래(철)로. 자속은 아래에서 위로 간다 */
function Line({ x, theta, up }: { x: number; theta: number; up: boolean }) {
  const [sin, cos] = [Math.sin(theta * RAD), Math.cos(theta * RAD)];
  const side = up ? 1 : -1;
  const len = H / Math.max(cos, 1e-3);
  const at = (along: number, across = 0) => `${(x + along * sin + across * cos).toFixed(1)} ${(Y - along * cos + across * sin).toFixed(1)}`;
  // 화살촉은 그림 안에 보이는 토막의 가운데에 둔다
  const edge = (wall: number) => (side * (wall - x)) / Math.max(sin, 1e-6);
  const [e0, e1] = up ? [edge(0), edge(W)] : [edge(W), edge(0)];
  const [from, to] = [Math.max(0, e0), Math.min(len, e1)];
  const mid = side * ((from + to) / 2);
  return (
    <g>
      <path d={`M${at(0)}L${at(side * len)}`} stroke="var(--ph-b)" strokeWidth={1.6} fill="none" />
      {to - from > 30 && <path d={`M${at(mid + 6)}L${at(mid - 5, 5)}L${at(mid - 5, -5)}Z`} fill="var(--ph-b)" stroke="none" />}
    </g>
  );
}

/** 투자율이 수천 배이면 철 속에서 거의 누워 온 자속도 공기로는 거의 수직으로 나간다 */
export default function MuRefraction() {
  const id = useId();
  const [mu, setMu] = useState(1000);
  const [t1, setT1] = useState(60);
  const { theta2, b } = out(t1, mu);
  // 철의 B 를 같게 둔다: 경계를 지나는 자리의 간격은 비스듬할수록 넓다. 법선의 발은 늘 지난다
  const step = GAP / Math.cos(t1 * RAD);
  const xs: number[] = [];
  for (let k = -Math.ceil((X0 + H * Math.tan(t1 * RAD)) / step); X0 + k * step <= W + H * Math.tan(t1 * RAD) + 1; k++) xs.push(X0 + k * step);
  const curve = Array.from({ length: 901 }, (_, i) => `${i ? 'L' : 'M'}${S.x(i / 10).toFixed(1)} ${S.y(out(Math.min(i / 10, 89.999), mu).theta2).toFixed(1)}`).join('');
  const deg = (v: number) => `${v < 10 ? v.toFixed(2) : v.toFixed(1)}°`;
  return (
    <FigFrame title="철에서 공기로 나오는 자속">
      {() => (
        <div className="fig-body">
          <Seg label="철의 비투자율" options={MUS} value={mu} onChange={setMu} />
          <svg className="viz-svg" viewBox="0 0 360 158" role="img" aria-label="아래의 철에서 위의 공기로 나가며 꺾이는 자속선">
            <defs>
              <clipPath id={`${id}a`}><rect x={0} y={Y - H} width={W} height={H} /></clipPath>
              <clipPath id={`${id}b`}><rect x={0} y={Y} width={W} height={H} /></clipPath>
            </defs>
            <rect x={0} y={Y} width={W} height={H} fill="var(--muted)" fillOpacity={0.18} stroke="none" />
            <g clipPath={`url(#${id}a)`}>{xs.map((x) => <Line key={x} x={x} theta={theta2} up />)}</g>
            <g clipPath={`url(#${id}b)`}>{xs.map((x) => <Line key={x} x={x} theta={t1} up={false} />)}</g>
            <path d={`M0 ${Y}H${W}`} stroke="var(--text)" strokeWidth={2} fill="none" />
            <path d={`M${X0} ${Y - 58}V${Y + 58}`} stroke="var(--accent)" strokeWidth={1.6} strokeDasharray="5 4" fill="none" />
            {t1 > 0 && (
              <g stroke="var(--accent)" strokeWidth={2.4} fill="none">
                <path d={arcPath(X0, Y, 30, 270 - t1, 270)} />
                {theta2 > 2 && <path d={arcPath(X0, Y, 30, 90 - theta2, 90)} />}
              </g>
            )}
            <g fontSize="12" fill="var(--text)">
              <text x={270} y={26}>2쪽: 공기</text>
              <text x={270} y={46} fill="var(--accent)" fontWeight={700}>{`θ₂ = ${deg(theta2)}`}</text>
              <text x={270} y={108}>1쪽: 철</text>
              <text x={270} y={128} fill="var(--accent)" fontWeight={700}>{`θ₁ = ${t1}°`}</text>
              <text x={270} y={148}>{`μs = ${mu}`}</text>
            </g>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 174" role="img" aria-label="철 쪽의 각에 따른 공기 쪽의 각">
            <Axes s={S} xTicks={[0, 30, 60, 90]} yTicks={[0, 45, 90]} yLabel="공기 쪽의 각 θ₂(°)" xLabel="철 쪽의 각 θ₁(°)" />
            <path d={curve} stroke="var(--ph-b)" strokeWidth={2} fill="none" />
            <circle cx={S.x(t1)} cy={S.y(theta2)} r={5} fill="var(--ph-b)" stroke="none" />
          </svg>
          <Slider label="θ₁" min={0} max={89} step={1} value={t1} onChange={setT1} format={(v) => `${v}°`} />
          <p className="legend-row"><span>공기의 B는 철의 B의 <output>{b.toFixed(3)}</output> 배</span></p>
          <p className="fig-note">각은 법선(점선)에서 잰다. 선이 촘촘할수록 B가 크다. 철의 B는 같게 두고 각만 바꾼다.</p>
        </div>
      )}
    </FigFrame>
  );
}
