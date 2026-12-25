import { useState } from 'react';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { faces, fieldAt, shown } from './gauss-divergence.math';

const SIZES = [{ value: 0.5, label: '상자 크게' }, { value: 0.2, label: '상자 작게' }] as const;
const [OX, OY, U] = [96, 118, 76]; // 원통의 축과 반지름 1 의 픽셀
const px = (x: number) => OX + U * x;
const py = (y: number) => OY - U * y;

/** (x, y) 에서 (dx, dy) 만큼 뻗는 화살표. 픽셀 */
function Arrow({ x, y, dx, dy, color, width = 2 }: { x: number; y: number; dx: number; dy: number; color: string; width?: number }) {
  const len = Math.hypot(dx, dy);
  if (len < 1.5) return null;
  const [ux, uy] = [dx / len, dy / len];
  const h = Math.min(7, len * 0.7);
  const tip = (back: number, side: number) => `${x + dx - ux * back - uy * side} ${y + dy - uy * back + ux * side}`;
  return (
    <g fill={color}>
      <path d={`M${x} ${y}L${tip(h * 0.8, 0)}`} stroke={color} strokeWidth={width} />
      <path d={`M${tip(0, 0)}L${tip(h, h * 0.6)}L${tip(h, -h * 0.6)}Z`} />
    </g>
  );
}

const GRID = [-1.1, -0.55, 0, 0.55, 1.1].flatMap((y) => [-0.9, -0.3, 0.3, 0.9, 1.5, 2.1, 2.7].map((x) => [x, y])).filter(([x, y]) => x || y);

/** 작은 상자를 옮기면, 들어온 것과 나간 것의 차는 전하가 있는 곳에서만 남는다 */
export default function GaussDivergence() {
  const [x, setX] = useState(0.4);
  const [h, setH] = useState<number>(0.5);
  const f = faces(x, h);
  const n = shown(x, h);
  const zero = n.sum === 0;
  /** 네 변의 평균 통과량(길이당)을 화살표 길이로 */
  const flow = (v: number) => (v / h) * 130;
  const color = (v: number) => (v >= 0 ? 'var(--accent)' : 'var(--ph-a)');
  const sides = [
    { v: f.right, at: [x + h / 2, 0], n: [1, 0] }, { v: f.left, at: [x - h / 2, 0], n: [-1, 0] },
    { v: f.top, at: [x, h / 2], n: [0, 1] }, { v: f.bottom, at: [x, -h / 2], n: [0, -1] },
  ];
  const show = (v: number) => minus(`${v > 0 ? '+' : ''}${v}`);
  return (
    <FigFrame title="작은 상자를 드나드는 전기력선">
      {() => (
        <div className="fig-body">
          <Seg label="상자 크기" options={SIZES} value={h} onChange={(v) => setH(v)} />
          <svg className="viz-svg" viewBox="0 0 360 236" role="img" aria-label="대전된 원통의 단면 위에 놓인 작은 상자와 네 변을 드나드는 화살표">
            <circle cx={OX} cy={OY} r={U} fill="var(--pole-n)" fillOpacity={0.13} stroke="var(--pole-n)" strokeWidth={1.2} />
            {GRID.map(([a, b], i) => { const [ex, ey] = fieldAt(a, b); return <Arrow key={i} x={px(a) - ex * 20} y={py(b) + ey * 20} dx={ex * 40} dy={-ey * 40} color="var(--muted)" width={1} />; })}
            <rect x={px(x - h / 2)} y={py(h / 2)} width={U * h} height={U * h} fill="var(--surface)" fillOpacity={0.55} stroke="var(--text)" strokeWidth={1.8} />
            {sides.map(({ v, at, n }, i) => {
              const len = flow(v);
              // 나가는 화살표는 변에서 밖으로, 들어오는 화살표는 밖에서 변으로
              const [bx, by] = [px(at[0]), py(at[1])];
              const out = len >= 0;
              const L = Math.abs(len);
              return <Arrow key={i} x={out ? bx : bx + n[0] * L} y={out ? by : by - n[1] * L} dx={(out ? 1 : -1) * n[0] * L} dy={(out ? -1 : 1) * n[1] * L} color={color(v)} width={3} />;
            })}
            <text x={8} y={20} fontSize="12" fill="var(--pole-n)">+전하가 찬 원통(단면, 반지름 a)</text>
          </svg>
          <Slider label="상자의 자리(축에서)" min={0} max={2.4} step={0.05} value={x} onChange={setX} format={(v) => `${v.toFixed(2)}a`} />
          <p className="legend-row">
            <span><i style={{ background: 'var(--accent)' }} />나감</span>
            <span><i style={{ background: 'var(--ph-a)' }} />들어옴</span>
          </p>
          <div className="table-wrap">
            <table>
              <thead><tr><th scope="col">오른쪽</th><th scope="col">왼쪽</th><th scope="col">위+아래</th><th scope="col">합</th></tr></thead>
              <tbody><tr><td>{show(n.right)}</td><td>{show(n.left)}</td><td>{show(n.rest)}</td><td><strong>{show(n.sum)}</strong></td></tr></tbody>
            </table>
          </div>
          <p className="fig-note">
            {zero ? '전하가 없는 곳이다. 화살표가 있어도 들어온 만큼 나가서 합이 0, 곧 발산이 0이다.'
              : n.sum === 100 ? '상자 전체가 전하 속이다. 어디에 놓아도 합이 100이다. 발산이 ρ/ε₀로 고르다는 뜻이다.'
              : `상자의 ${n.sum}%만 전하 속에 있어 합도 그만큼이다. 상자를 작게 할수록 그 점의 값에 가까워진다.`}
          </p>
          <p className="legend-row">화살표 길이는 전계 가운데 그 변을 수직으로 뚫는 성분이다. 아주 작으면 보이지 않는다. 표의 수는 통과량을 상자 넓이로 나눈 값이다(ρ/ε₀ = 100). 상자가 전하 속이나 밖에 온전히 있으면, 상자를 작게 해도 합은 그대로다.</p>
        </div>
      )}
    </FigFrame>
  );
}
