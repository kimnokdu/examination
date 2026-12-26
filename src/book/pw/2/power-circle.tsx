import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { complex, type Complex } from '../../cc/1/complex.math';
import { receivingCircle, receivingPoint, sendingCircle, sendingPoint, type Circle } from './power-circle.math';

const V = 154;
const num = (v: number) => (Math.round(v) === 0 ? '0' : minus(Math.round(v)));

function Plot({ clock, r, both }: { clock: Clock; r: number; both: boolean }) {
  useTime(clock);
  const delta = Math.round(clock.phase * 360);
  const z = complex(r, r ? 48 : 50);
  const beta = (Math.atan2(z.im, z.re) * 180) / Math.PI;
  const rc = receivingCircle(V, V, z);
  const sc = sendingCircle(V, V, z);
  // 원이 찌그러지지 않게 가로세로 눈금이 같다
  const k = both ? 0.12 : 0.228;
  const [ox, oy] = [both ? 180 : 198, both ? 140 : 40];
  const xy = (p: Complex) => [ox + p.re * k, oy - p.im * k] as const;
  const arc = (point: (d: number) => Complex, to: number, from = 0) => {
    const n = Math.max(2, Math.ceil((to - from) / 4));
    return Array.from({ length: n + 1 }, (_, i) => {
      const [x, y] = xy(point(from + (i / n) * (to - from)));
      return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join('');
  };
  const circle = (c: Circle, color: string, point: (d: number) => Complex, dash?: string) => {
    const [cx, cy] = xy(c.center);
    const [px, py] = xy(point(delta));
    return (
      <g>
        <circle cx={cx} cy={cy} r={c.radius * k} fill="none" stroke="var(--line)" strokeWidth={1.2} />
        {delta > 0 && <path d={arc(point, Math.min(delta, beta))} fill="none" stroke={color} strokeWidth={2.4} strokeDasharray={dash} />}
        {delta > beta && <path d={arc(point, delta, beta)} fill="none" stroke={color} strokeWidth={1.2} strokeDasharray="2 4" />}
        <Arrow x1={ox} y1={oy} x2={cx} y2={cy} color="var(--muted)" width={3} head={9} />
        <Arrow x1={cx} y1={cy} x2={px} y2={py} color={color} width={1.8} head={8} />
        <circle cx={cx} cy={cy} r={3} fill={color} />
        <circle cx={px} cy={py} r={5} fill={color} />
      </g>
    );
  };
  const at = receivingPoint(rc, z, delta);
  const send = sendingPoint(sc, z, delta);
  const top = receivingPoint(rc, z, beta);
  const [tx, ty] = xy(top);
  return (
    <svg className="viz-svg" viewBox="0 0 360 290" role="img" aria-label="상차각이 커지며 전력원선도가 그려진다">
      <line x1={8} y1={oy} x2={352} y2={oy} stroke="var(--muted)" />
      <line x1={ox} y1={10} x2={ox} y2={282} stroke="var(--muted)" />
      <text x={352} y={oy - 8} fontSize="12" textAnchor="end" fill="var(--ph-a)">P [MW]</text>
      <text x={ox - 6} y={18} fontSize="12" textAnchor="end" fill="var(--ph-b)">Q [Mvar]</text>
      {circle(rc, 'var(--text)', (d) => receivingPoint(rc, z, d))}
      {both && circle(sc, 'var(--muted)', (d) => sendingPoint(sc, z, d), '6 4')}
      {!both && (
        <>
          <line x1={tx} y1={oy} x2={tx} y2={ty} stroke="var(--ph-a)" strokeDasharray="3 3" />
          <text x={tx - 4} y={oy - 8} textAnchor="end" fontSize="12" fill="var(--ph-a)">{`최대 ${num(top.re)}`}</text>
        </>
      )}
      <g fontSize="12" fill="var(--text)">
        <text x={8} y={both ? 22 : 250}>{delta > beta ? '수전단(불안정)' : '수전단'}</text>
        <text x={8} y={both ? 38 : 266} fill="var(--ph-a)">{svgSub(`P_r = ${num(at.re)}`)}</text>
        <text x={8} y={both ? 54 : 282} fill="var(--ph-b)">{svgSub(`Q_r = ${num(at.im)}`)}</text>
        {both && (
          <>
            <text x={352} y={250} textAnchor="end" fill="var(--muted)">송전단</text>
            <text x={352} y={266} textAnchor="end" fill="var(--ph-a)">{svgSub(`P_s = ${num(send.re)}`)}</text>
            <text x={352} y={282} textAnchor="end" fill="var(--ph-b)">{svgSub(`Q_s = ${num(send.im)}`)}</text>
          </>
        )}
      </g>
    </svg>
  );
}

/** 상차각이 커지면 운전점은 중심이 고정된 원을 따라 돌고, 저항이 있으면 중심이 세로축에서 벗어난다 */
export default function PowerCircle() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  const [r, setR] = useState(0);
  const [both, setBoth] = useState(false);
  return (
    <FigFrame title="전력원선도 그리기" host={host}>
      {() => (
        <>
          <Plot clock={clock} r={r} both={both} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `δ ${Math.round(q * 360)}°`} label="상차각" />
            <Seg label="저항" options={[{ value: 0, label: '저항 무시' }, { value: 14, label: '저항 있음' }]} value={r} onChange={setR} />
            <Seg label="원" options={[{ value: false, label: '수전단 원' }, { value: true, label: '두 원' }]} value={both} onChange={setBoth} />
            <p className="fig-note">{r ? '양 끝 154 kV, 한 선 14 + j48 Ω이다. ' : '양 끝 154 kV, 한 선 j50 Ω이다. '}원점에서 중심으로 가는 화살표는 그대로이고, 중심에서 나가는 화살표가 돈다. 원 전체를 보이려고 δ를 360°까지 돌렸다. 안정하게 운전하는 것은 최대 전력까지(저항이 없으면 δ 90°, 있으면 약 74°)다. 그 너머의 불안정한 구간은 가는 점선이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
