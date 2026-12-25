import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { ballField, DOTS, dotAt, inside, onSurface, slab } from './charge-relax.math';

type Mode = 'extra' | 'field';
const MODES = [{ value: 'extra', label: '전하를 더 넣었을 때' }, { value: 'field', label: '밖에서 전계를 걸 때' }] as const;
/** 시계 한 바퀴가 τ 의 몇 배인가 */
const SPAN = 6;
const [CX, CY, R] = [180, 148, 58];

function Electron({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={5.5} fill="var(--pole-s)" />
      <path d={`M${x - 3} ${y} H${x + 3}`} stroke="#fff" strokeWidth={1.6} />
    </g>
  );
}

/** 남는 음전하(전자)가 처음에 속에 고르게 있다가 겉면으로 간다. 속의 화살표만 짧아진다 */
function Extra({ u }: { u: number }) {
  const around = Array.from({ length: 8 }, (_, i) => (i / 8) * 2 * Math.PI + Math.PI / 8);
  // 음전하의 전계는 가운데를 향한다. 겉면 바로 밖의 세기를 34 px 로 그린다
  const arrow = (rr: number, a: number, key: string) => {
    const len = 34 * ballField(rr, u);
    const [x, y] = [CX + R * rr * Math.cos(a), CY - R * rr * Math.sin(a)];
    return len < 5 ? null : <Arrow key={key} x1={x + (len / 2) * Math.cos(a)} y1={y - (len / 2) * Math.sin(a)} x2={x - (len / 2) * Math.cos(a)} y2={y + (len / 2) * Math.sin(a)} color="var(--accent)" width={1.8} head={7} />;
  };
  return (
    <>
      <circle cx={CX} cy={CY} r={R} fill="var(--m-copper)" fillOpacity={0.22} stroke="var(--m-copper)" strokeWidth={2.5} />
      {Array.from({ length: DOTS }, (_, i) => { const [x, y] = dotAt(i, u); return <Electron key={i} x={CX + R * x} y={CY - R * y} />; })}
      {around.map((a, i) => arrow(0.62, a, `in${i}`))}
      {around.map((a, i) => arrow(1.42, a, `out${i}`))}
      <text x={14} y={22} fontSize="13">속에 남은 전하 {Math.round(100 - 100 * onSurface(u))}%</text>
      <text x={14} y={42} fontSize="13">겉면에 모인 전하 {Math.round(100 * onSurface(u))}%</text>
      <text x={14} y={274} fontSize="12" fill="var(--accent)">화살표: 전계(길수록 세다)</text>
      <text x={346} y={274} fontSize="12" textAnchor="end" fill="var(--pole-s)">점: 남는 전자</text>
    </>
  );
}

/** 평등 전계 속의 도체판: 전자 구름이 통째로 조금 밀려 양쪽 겉면에만 전하가 드러난다 */
function Field({ u }: { u: number }) {
  const s = slab(u);
  const [x0, x1, y0, y1] = [96, 264, 58, 198];
  const shift = 16 * s.induced;
  const cols = 7, rows = 5;
  const dx = (x1 - x0) / cols, dy = (y1 - y0) / rows;
  const sites = Array.from({ length: cols * rows }, (_, i) => [x0 + (0.5 + (i % cols)) * dx, y0 + (0.5 + Math.floor(i / cols)) * dy]);
  const bar = (y: number, len: number, color: string, label: string) => (
    <g>
      {Math.abs(len) >= 2 && <Arrow x1={180 - len / 2} y1={y} x2={180 + len / 2} y2={y} color={color} width={3} head={9} />}
      <text x={14} y={y + 4} fontSize="12" fill={color}>{label}</text>
      <text x={346} y={y + 4} fontSize="12" textAnchor="end" fill={color}>{minus(Math.round(len))}%</text>
    </g>
  );
  return (
    <>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="var(--m-copper)" fillOpacity={0.18} stroke="var(--m-copper)" strokeWidth={2} />
      {sites.map(([x, y], i) => <path key={`ion${i}`} d={`M${x - 9} ${y} H${x + 9} M${x} ${y - 9} V${y + 9}`} stroke="var(--pole-n)" strokeWidth={2.2} />)}
      {sites.map(([x, y], i) => <Electron key={`e${i}`} x={x - shift} y={y} />)}
      {[78, 128, 178].map((y) => (
        <g key={y}>
          <Arrow x1={22} y1={y} x2={68} y2={y} color="var(--accent)" width={2} head={9} />
          <Arrow x1={292} y1={y} x2={338} y2={y} color="var(--accent)" width={2} head={9} />
        </g>
      ))}
      <text x={22} y={44} fontSize="13" fill="var(--accent)">밖에서 건 전계</text>
      <text x={346} y={28} fontSize="12" textAnchor="end" fill="var(--pole-n)">+ 제자리의 원자핵</text>
      <text x={346} y={44} fontSize="12" textAnchor="end" fill="var(--pole-s)">점: 자유전자</text>
      <text x={x0} y={y1 + 18} fontSize="13" textAnchor="middle" fill="var(--pole-s)">−</text>
      <text x={x1} y={y1 + 18} fontSize="13" textAnchor="middle" fill="var(--pole-n)">+</text>
      <text x={180} y={y1 + 18} fontSize="12" textAnchor="middle" fill="var(--muted)">도체 속 전계</text>
      {bar(236, 100 * s.outer, 'var(--accent)', '밖에서 건 것')}
      {bar(256, -100 * s.induced, 'var(--muted)', '유도 전하의 것')}
      {bar(276, 100 * s.net, 'var(--text)', '둘을 더한 것')}
    </>
  );
}

/** 도체 속에 전계가 남아 있는 동안 전하가 움직이고, 0 이 되면 남는 전하는 겉면에만 있다 */
export default function ChargeRelax() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(9, host);
  const [mode, setMode] = useState<Mode>('extra');
  useTime(clock);
  const u = clock.phase * SPAN;
  return (
    <FigFrame title="전하가 겉면으로 모인다" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 288" role="img" aria-label={mode === 'extra' ? '도체 속의 남는 전자가 겉면으로 옮겨 가며 속의 전계가 사라지는 그림' : '평등 전계 속 도체판의 전자가 밀려 속의 전계가 지워지는 그림'}>
            {mode === 'extra' ? <Extra u={u} /> : <Field u={u} />}
          </svg>
          <Seg label="경우" options={MODES} value={mode} onChange={(v) => { setMode(v); clock.seek(0); }} />
          <TimeBar clock={clock} format={(q) => `${(q * SPAN).toFixed(1)}τ`} />
          <p className="fig-note">{mode === 'extra'
            ? `속의 전계는 처음의 ${Math.round(100 * inside(u))}%다. 겉면 밖의 화살표는 그대로다. 감싼 전하의 양이 같기 때문이다.`
            : `도체 속의 전계는 처음의 ${Math.round(100 * inside(u))}%다. 양쪽 겉면에 드러난 전하가 거꾸로 향하는 전계를 만들어 지운다.`}
            {' '}τ는 전계가 약 37%로 줄어드는 시간이다. 구리에서는 순식간이라 아주 느리게 늘여 보였다.</p>
        </div>
      )}
    </FigFrame>
  );
}
