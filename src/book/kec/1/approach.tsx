import { useRef, useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { approach, fallReach, type Side } from './approach.math';

/** 1 m를 13으로. POLE 은 지지물의 가로 자리, GROUND 는 지면 */
const [S, POLE, GROUND] = [13, 56, 232];
const X = (m: number) => POLE + m * S;
const Y = (m: number) => GROUND - m * S;
const VERDICT = { second: '제2차 접근상태', first: '제1차 접근상태', none: '접근상태가 아니다', outside: '접근상태의 정의에 들지 않는다' };
const WHY = {
  second: '수평거리 3 m 미만',
  first: '수평거리 3 m 이상, 지지물 높이 안',
  none: '지지물이 쓰러져도 닿지 않는 거리',
  outside: '전선이 시설물의 위쪽이나 옆쪽이 아니다',
};

/** 가공전선과 다른 시설물 사이의 수평거리와 지지물 높이가 제1차, 제2차 접근상태를 가른다 */
export default function ApproachFigure() {
  const [d, setD] = useState(6);
  const [H, setH] = useState(12.4);
  const [side, setSide] = useState<Side>('beside');
  const host = useRef<HTMLElement>(null);
  const state = approach(d, H, side);
  // 전선은 지지물 꼭대기에 있다. 시설물은 전선에서 수평으로 d 만큼 떨어진 곳에서 시작한다
  const [y0, y1] = side === 'above' ? [0, 4] : side === 'beside' ? [0, H] : [H + 1.8, H + 2.8];
  // 시설물의 이름은 네모 옆에 두 줄로 둔다. 구역의 점선과 지지물, 쓰러지는 길을 비켜 앉힌다
  const names = side === 'below' ? ['위를 지나는', '시설물'] : ['다른', '시설물'];
  const wide = side === 'below' ? 66 : 38;
  const lines = side === 'below' ? [] : [30, POLE, X(3), X(fallReach(H, 1)), X(H)];
  const spots = [X(d) + 27, X(d) - wide - 5, ...Array.from({ length: 30 }, (_, k) => X(d) + 30 + 4 * k)];
  const nameX = spots.find((x0) => x0 >= 4 && x0 + wide <= 356 && lines.every((l) => l < x0 - 3 || l > x0 + wide + 3)) ?? X(d) + 27;
  const nameY = side === 'below' ? Y(y1) + 10 : GROUND - 22;
  const arc = Array.from({ length: 31 }, (_, k) => {
    const y = H * Math.cos((k / 30) * (Math.PI / 2));
    return `${k ? 'L' : 'M'}${X(fallReach(H, y))} ${Y(y)}`;
  }).join(' ');
  const band = (a: number, b: number, on: boolean, name: string) => (
    <g>
      <rect x={X(a)} y={Y(H)} width={(b - a) * S} height={H * S} fill="var(--accent)" fillOpacity={on ? 0.24 : name === '제2차' ? 0.13 : 0.06} />
      <line x1={X(b)} y1={Y(H)} x2={X(b)} y2={GROUND} stroke="var(--accent)" strokeWidth={1.2} strokeDasharray="4 3" />
      <text x={X((a + b) / 2)} y={GROUND + 15} textAnchor="middle" fontSize="12" fontWeight={on ? 700 : 400}>{name}</text>
    </g>
  );
  return (
    <FigFrame title="접근상태를 가르는 수평거리" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 290" role="img" aria-label={`전선로를 길이 방향에서 본 그림. 수평거리 ${d} m, 지지물 높이 ${H} m. ${VERDICT[state]}`}>
            {band(0, 3, state === 'second', '제2차')}
            {band(3, H, state === 'first', '제1차')}
            <line x1={4} y1={GROUND} x2={356} y2={GROUND} stroke="var(--muted)" strokeWidth={1.5} />
            <rect x={X(d)} y={Y(y1)} width={22} height={(y1 - y0) * S} fill="var(--muted)" fillOpacity={0.45} stroke="currentColor" strokeWidth={1.2} />
            {names.map((n, k) => <text key={n} x={nameX + wide / 2} y={nameY + 14 * k} textAnchor="middle" fontSize="12">{n}</text>)}
            <path d={arc} fill="none" stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="6 4" />
            <line x1={POLE} y1={GROUND} x2={POLE} y2={Y(H)} stroke="currentColor" strokeWidth={5} />
            <circle cx={POLE} cy={Y(H)} r={5} fill="var(--accent)" />
            <text x={POLE - 7} y={Y(H) - 18} textAnchor="end" fontSize="12" fill="var(--accent)">가공전선</text>
            <line x1={30} y1={GROUND} x2={30} y2={Y(H)} stroke="var(--muted)" strokeWidth={1.2} />
            <text x={18} y={Y(H / 2)} fontSize="12">H</text>
            <line x1={X(0)} y1={GROUND + 30} x2={X(d)} y2={GROUND + 30} stroke="currentColor" strokeWidth={1.5} />
            <line x1={X(0)} y1={GROUND + 25} x2={X(0)} y2={GROUND + 35} stroke="currentColor" strokeWidth={1.5} />
            <line x1={X(d)} y1={GROUND + 25} x2={X(d)} y2={GROUND + 35} stroke="currentColor" strokeWidth={1.5} />
            <text x={Math.max(96, X(d / 2))} y={GROUND + 49} textAnchor="middle" fontSize="12">{`수평거리 ${d} m`}</text>
          </svg>
          <Seg label="전선이 시설물의 어느 쪽인가" options={[{ value: 'above', label: '전선이 위쪽' }, { value: 'beside', label: '옆쪽' }, { value: 'below', label: '아래쪽' }]} value={side} onChange={setSide} />
          <Slider label="수평거리" min={0} max={18} step={0.5} value={d} onChange={setD} format={(v) => `${v} m`} />
          <Slider label="높이 H" min={8.4} max={14.4} step={1} value={H} onChange={setH} format={(v) => `${v.toFixed(1)} m`} />
          <p className="fig-note"><strong>{VERDICT[state]}</strong>. {WHY[state]}. 굽은 점선은 지지물이 쓰러질 때 꼭대기가 지나는 길이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
