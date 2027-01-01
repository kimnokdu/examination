import { useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { COLD, HOT, joule, peltier, shade, thomson, type Dir, type Heat } from './thermo.math';

type Effect = 'peltier' | 'thomson' | 'joule';
const EFFECTS = [{ value: 'peltier', label: '펠티에' }, { value: 'thomson', label: '톰슨' }, { value: 'joule', label: '줄열' }] as const;
const DIRS = [{ value: 1, label: '전류 그대로' }, { value: -1, label: '전류 거꾸로' }] as const;
const PERIOD = 20;
const color = (h: Heat) => (h === 'release' ? HOT : COLD);
const word = (h: Heat) => (h === 'release' ? '발열' : '흡열');

/** 열이 드나드는 화살표. (x, y) 는 도체 겉, (ux, uy) 는 바깥쪽 */
function HeatArrow({ x, y, ux, uy, heat, t }: { x: number; y: number; ux: number; uy: number; heat: Heat; t: number }) {
  const near = [x + ux * 4, y + uy * 4];
  const far = [x + ux * 30, y + uy * 30];
  const [a, b] = heat === 'release' ? [near, far] : [far, near];
  return (
    <>
      <Arrow x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} color={color(heat)} width={3.4} head={10} />
      <Flow d={`M${a[0] + uy * 7} ${a[1] + ux * 7}L${b[0] + uy * 7} ${b[1] + ux * 7}`} at={t * 15} gap={10} r={1.8} color={color(heat)} />
    </>
  );
}
function Loop({ dir, t }: { dir: Dir; t: number }) {
  const sides = [['left', 70], ['right', 290]] as const;
  return (
    <>
      <path d="M70 104V60H290V104" stroke="var(--m-copper)" strokeWidth={7} fill="none" />
      <path d="M70 104V148H290V104" stroke="var(--m-iron)" strokeWidth={7} fill="none" />
      <Flow d="M70 104V60H290V148H70Z" at={t * 30 * dir} />
      <rect x={152} y={134} width={56} height={28} rx={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.4} />
      <Arrow x1={180 - dir * 20} y1={46} x2={180 + dir * 20} y2={46} color="var(--flow)" width={2.6} />
      {sides.map(([side, x]) => {
        const h = peltier(dir, side);
        return (
          <g key={side}>
            <circle cx={x} cy={104} r={10} fill={color(h)} />
            <HeatArrow x={x + (side === 'left' ? -10 : 10)} y={104} ux={side === 'left' ? -1 : 1} uy={0} heat={h} t={t} />
          </g>
        );
      })}
      <g fontSize="12" fill="var(--text)">
        <text x={142} y={168} fontSize="14" fontWeight={700} textAnchor="middle">{dir > 0 ? '+' : '−'}</text>
        <text x={218} y={168} fontSize="14" fontWeight={700} textAnchor="middle">{dir > 0 ? '−' : '+'}</text>
        <text x={180} y={182} textAnchor="middle">직류 전원</text>
        <text x={104} y={80} fill="var(--m-copper)">금속 A</text>
        <text x={104} y={136} fill="var(--muted)">금속 B</text>
        {sides.map(([side, x]) => <text key={side} x={x + (side === 'left' ? 16 : -16)} y={109} fontSize="14" fontWeight={700} textAnchor={side === 'left' ? 'start' : 'end'} fill={color(peltier(dir, side))}>{`${word(peltier(dir, side))} 접점`}</text>)}
      </g>
    </>
  );
}
function Bar({ dir, t, even }: { dir: Dir; t: number; even: boolean }) {
  const heat = even ? joule(dir) : thomson(dir);
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={60 + i * 20} y={90} width={20.5} height={34} fill="var(--m-copper)" fillOpacity={even ? 0.5 : shade(i / 11)} />)}
      <path d="M20 107H60M300 107H340" stroke="var(--muted)" strokeWidth={2} fill="none" />
      <Flow d="M20 107H340" at={t * 30 * dir} />
      <Arrow x1={180 - dir * 20} y1={142} x2={180 + dir * 20} y2={142} color="var(--flow)" width={2.6} />
      {[90, 150, 210, 270].map((x) => <HeatArrow key={x} x={x} y={90} ux={0} uy={-1} heat={heat} t={t} />)}
      <g fontSize="12" fill="var(--text)">
        <text x={180} y={44} fontSize="14" fontWeight={700} textAnchor="middle" fill={color(heat)}>{`도선 전체에서 ${word(heat)}`}</text>
        <text x={60} y={174}>{even ? '왼쪽 끝' : '차가운 끝'}</text>
        <text x={300} y={174} textAnchor="end">{even ? '오른쪽 끝' : '뜨거운 끝'}</text>
        <text x={180} y={174} textAnchor="middle">{even ? '온도 같음' : '구리 한 가지'}</text>
      </g>
    </>
  );
}
function Picture({ clock, effect, dir }: { clock: Clock; effect: Effect; dir: Dir }) {
  useTime(clock);
  return (
    <svg className="viz-svg" viewBox="0 0 360 214" role="img" aria-label="전류를 흘릴 때 열이 드나드는 자리와 방향">
      {effect === 'peltier' ? <Loop dir={dir} t={clock.t} /> : <Bar dir={dir} t={clock.t} even={effect === 'joule'} />}
      <text x={180} y={206} fontSize="12" textAnchor="middle" fill="var(--text)">{effect === 'joule' ? '전류를 뒤집어도 발열이다' : '전류를 뒤집으면 흡열과 발열이 바뀐다'}</text>
    </svg>
  );
}

/** 펠티에와 톰슨의 열은 전류를 뒤집으면 흡열과 발열이 바뀌고, 줄열은 바뀌지 않는다 */
export default function Peltier() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const [effect, setEffect] = useState<Effect>('peltier');
  const [dir, setDir] = useState<Dir>(1);
  return (
    <FigFrame title="전류와 드나드는 열" host={host}>
      {() => (
        <div className="fig-body">
          <Seg label="효과" options={EFFECTS} value={effect} onChange={setEffect} />
          <Picture clock={clock} effect={effect} dir={dir} />
          <TimeBar clock={clock} format={(q) => `${(q * PERIOD).toFixed(1)}초`} />
          <Seg label="전류의 방향" options={DIRS} value={dir} onChange={setDir} />
          <p className="fig-note">화살표는 열이 드나드는 방향이고, 톰슨의 막대는 구리색이 선명할수록 뜨겁다. 그 효과의 열만 그렸으며 실제로는 줄열이 함께 난다.</p>
        </div>
      )}
    </FigFrame>
  );
}
