import { svgSub } from '../../../../visuals/common/sub';
import { Flow } from '../../../../motion/Flow';

/** 시퀀스 회로의 부품. 전류가 흐르는 선은 굵고 점이 움직인다 */
export function Line({ d, live, at, color }: { d: string; live: boolean; at: number; color?: string }) {
  return (
    <g>
      <path d={d} fill="none" stroke={color ?? (live ? 'var(--flow)' : 'var(--muted)')} strokeWidth={live ? 4 : 1.4} strokeLinejoin="round" />
      {live && <Flow d={d} at={at} gap={14} r={1.3} color="var(--surface)" />}
    </g>
  );
}

const Label = ({ x, y, text, anchor = 'start' }: { x: number; y: number; text: string; anchor?: 'start' | 'middle' | 'end' }) => <text x={x} y={y} fontSize="12" textAnchor={anchor} fill="var(--text)">{svgSub(text)}</text>;

/**
 * 세로로 놓인 접점. 위 단자 (x, y−10), 아래 단자 (x, y+10).
 * kind a: 평소에 열림, b: 평소에 닫힘(위 단자에 받침이 있다). button 이면 왼쪽에 누름단추를 그린다
 */
export function Contact({ x, y, kind, closed, live, label, button, pressed, side = 'right' }: {
  x: number; y: number; kind: 'a' | 'b'; closed: boolean; live: boolean; label: string; button?: boolean; pressed?: boolean; side?: 'right' | 'left';
}) {
  const color = live ? 'var(--flow)' : 'var(--text)';
  const tip = kind === 'a' ? (closed ? [x, y - 10] : [x - 10, y - 6]) : closed ? [x - 7, y - 11] : [x - 12, y - 2];
  const mid = [(x + tip[0]) / 2, (y + 10 + tip[1]) / 2];
  const cap = x - (pressed ? 17 : 21);
  return (
    <g>
      {kind === 'b' && <path d={`M${x} ${y - 10}L${x - 9} ${y - 10}`} stroke={color} strokeWidth={live ? 3.4 : 1.6} />}
      <path d={`M${x} ${y + 10}L${tip[0]} ${tip[1]}`} stroke={color} strokeWidth={live ? 3.4 : 1.8} />
      <circle cx={x} cy={y - 10} r={2.4} fill={color} />
      <circle cx={x} cy={y + 10} r={2.4} fill={color} />
      {button && <path d={`M${mid[0]} ${mid[1]}L${cap} ${mid[1]}M${cap} ${mid[1] - 7}L${cap} ${mid[1] + 7}`} fill="none" stroke="var(--text)" strokeWidth={pressed ? 3.2 : 1.4} />}
      <Label x={side === 'right' ? x + 7 : x - 24} y={y + 4} text={label} anchor={side === 'right' ? 'start' : 'end'} />
    </g>
  );
}

/** 코일(릴레이, 접촉기, 타이머). 여자되면 테두리가 굵다 */
export function Coil({ x, y, live, label, r = 15 }: { x: number; y: number; live: boolean; label: string; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="var(--surface)" stroke={live ? 'var(--flow)' : 'var(--muted)'} strokeWidth={live ? 4 : 1.4} />
      <Label x={x} y={y + 4} text={label} anchor="middle" />
    </g>
  );
}

/** 표시등. 켜지면 속이 찬다 */
export function Lamp({ x, y, on, color, label }: { x: number; y: number; on: boolean; color: string; label: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={14} fill={on ? color : 'var(--surface)'} fillOpacity={on ? 0.45 : 1} stroke={color} strokeWidth={on ? 3.5 : 1.4} />
      <Label x={x} y={y + 4} text={label} anchor="middle" />
    </g>
  );
}
