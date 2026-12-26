import type { ReactNode } from 'react';

export interface Plane { x: (re: number) => number; y: (im: number) => number; x0: number; x1: number; y0: number; y1: number }

/** 가로와 세로의 눈금 크기가 같은 복소평면. 상자 안에 주어진 범위가 다 들어가게 맞춘다 */
export function plane(box: { x0: number; x1: number; y0: number; y1: number }, re: readonly [number, number], im: readonly [number, number]): Plane {
  const unit = Math.min((box.x1 - box.x0) / (re[1] - re[0]), (box.y1 - box.y0) / (im[1] - im[0]));
  const mx = (box.x0 + box.x1) / 2 - ((re[0] + re[1]) / 2) * unit;
  const my = (box.y0 + box.y1) / 2 + ((im[0] + im[1]) / 2) * unit;
  return { x: (v) => mx + v * unit, y: (v) => my - v * unit, ...box };
}

/** 두 축. 이름은 축의 끝에 적는다 */
export function PlaneAxes({ p, reName = '실수', imName = '허수', children }: { p: Plane; reName?: string; imName?: string; children?: ReactNode }) {
  return (
    <g>
      <line x1={p.x0} y1={p.y(0)} x2={p.x1} y2={p.y(0)} stroke="var(--muted)" strokeWidth={1} />
      <line x1={p.x(0)} y1={p.y0} x2={p.x(0)} y2={p.y1} stroke="var(--muted)" strokeWidth={1} />
      <text x={p.x1} y={p.y(0) - 5} fontSize="12" textAnchor="end" fill="var(--muted)">{reName}</text>
      <text x={p.x(0) + 5} y={p.y0 + 11} fontSize="12" fill="var(--muted)">{imName}</text>
      {children}
    </g>
  );
}

/** 점들을 잇는 길. 상자 밖의 점은 clipPath 로 자른다 */
export const pathOf = (p: Plane, pts: readonly { re: number; im: number }[]) =>
  pts.map((z, i) => `${i ? 'L' : 'M'}${p.x(Math.max(-99, Math.min(99, z.re))).toFixed(1)} ${p.y(Math.max(-99, Math.min(99, z.im))).toFixed(1)}`).join('');

/** × 표시 */
export const Cross = ({ x, y, r = 5, color = 'var(--text)' }: { x: number; y: number; r?: number; color?: string }) => (
  <path d={`M${x - r} ${y - r}L${x + r} ${y + r}M${x - r} ${y + r}L${x + r} ${y - r}`} fill="none" stroke={color} strokeWidth={2.4} />
);
