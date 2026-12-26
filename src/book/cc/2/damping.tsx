import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Txt } from '../../../visuals/common/symbols';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { damping, overshoot, peakTime, percent, poles, second, type Damping } from './response.math';

const END = 10;
const KIND: Record<Damping, string> = { undamped: '무제동', under: '부족제동', critical: '임계제동', over: '과제동' };
const num = (v: number) => minus(Number(v.toFixed(2)));
/** s 평면의 눈금 하나(1 rad/s)의 화면 길이. 가로와 세로가 같아야 각과 거리가 맞는다 */
const U = 17;
const [OX, OY] = [156, 68];

/** 감쇠비가 극점의 자리를 옮기고, 그에 따라 흔들림과 오버슈트가 달라지며, 고유각주파수는 빠르기만 바꾼다는 것을 알게 된다 */
export default function DampingFigure() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  useTime(clock);
  const [zeta, setZeta] = useState(0.3);
  const [wn, setWn] = useState(2);
  const s = makeScale({ x0: 34, x1: 344, y0: 20, y1: 134 }, [0, END], [0, 2]);
  const c = (t: number) => second(zeta, wn * t);
  const now = clock.phase * END;
  const kind = damping(zeta);
  const ps = poles(zeta, wn);
  const tp = peakTime(zeta, wn);
  const mp = overshoot(zeta);
  /** 극점의 선이 음의 실수축과 이루는 각(라디안) */
  const theta = Math.acos(Math.min(1, zeta));
  const cross = ([re, im]: [number, number]) => {
    const [x, y] = [OX + re * U, OY - im * U];
    return `M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x - 5} ${y + 5}L${x + 5} ${y - 5}`;
  };
  return (
    <FigFrame title="감쇠비와 응답, 극점의 자리" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 168" role="img" aria-label={`감쇠비 ${zeta}, 고유각주파수 ${wn}인 2차계의 단위 계단 응답`}>
            <Axes s={s} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 0.5, 1, 1.5, 2]} yLabel="c(t)" xLabel="t (s)" />
            <line x1={34} y1={s.y(1)} x2={344} y2={s.y(1)} stroke="var(--text)" strokeWidth={1.6} strokeDasharray="6 4" />
            <path d={s.path(c, 0, END, 400)} fill="none" stroke="var(--ph-a)" strokeWidth={2.8} />
            {tp !== null && tp <= END && zeta > 0 && <circle cx={s.x(tp)} cy={s.y(1 + mp)} r={4} fill="none" stroke="var(--text)" strokeWidth={1.6} />}
            <circle cx={s.x(now)} cy={s.y(c(now))} r={5} fill="var(--ph-a)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 142" role="img" aria-label="s 평면의 극점 두 개">
            <rect x={OX - 8.4 * U} y={OY - 3.4 * U} width={8.4 * U} height={6.8 * U} fill="var(--ph-b)" opacity={0.1} />
            <line x1={OX - 8.4 * U} y1={OY} x2={OX + 1.2 * U} y2={OY} stroke="var(--muted)" />
            <line x1={OX} y1={OY - 3.6 * U} x2={OX} y2={OY + 3.6 * U} stroke="var(--muted)" />
            <Txt x={OX - 8.4 * U + 4} y={OY - 8} anchor="start" color="var(--muted)">실축</Txt>
            <Txt x={OX + 16} y={OY - 3.6 * U + 10} color="var(--muted)">jω</Txt>
            {zeta <= 1 && <path d={`M${OX} ${OY - wn * U}A${wn * U} ${wn * U} 0 0 0 ${OX} ${OY + wn * U}`} fill="none" stroke="var(--muted)" strokeDasharray="4 3" />}
            {zeta < 1 && ps.map(([re, im]) => <line key={im} x1={OX} y1={OY} x2={OX + re * U} y2={OY - im * U} stroke="var(--muted)" />)}
            {kind === 'under' && <Txt x={OX - wn * U - 5} y={OY - 6} anchor="end">−ω_n</Txt>}
            {kind === 'under' && wn >= 2 && theta >= 0.5 && (
              <g>
                <path d={`M${OX - 13} ${OY}A13 13 0 0 1 ${OX - 13 * zeta} ${OY - 13 * Math.sin(theta)}`} fill="none" stroke="var(--text)" strokeWidth={1.2} />
                <Txt x={OX - 23 * Math.cos(theta / 2)} y={OY - 23 * Math.sin(theta / 2) + 4}>θ</Txt>
              </g>
            )}
            {(kind === 'critical' ? [ps[0]] : ps).map((p, i) => <path key={i} d={cross(p)} fill="none" stroke="var(--text)" strokeWidth={2.6} />)}
            {kind === 'critical' && <circle cx={OX - wn * U} cy={OY} r={9} fill="none" stroke="var(--text)" strokeWidth={1.4} />}
            {[-6, -4, -2].map((v) => <Txt key={v} x={OX + v * U} y={OY + 3.4 * U + 13} color="var(--muted)">{minus(v)}</Txt>)}
            <Txt x={196} y={26} anchor="start" size={13}>{`${KIND[kind]} (ζ = ${zeta})`}</Txt>
            <Txt x={196} y={52} anchor="start">{kind === 'under' ? `극점 ${num(ps[0][0])} ± j${num(ps[0][1])}` : kind === 'undamped' ? `극점 ± j${num(wn)}` : kind === 'critical' ? `겹친 극점 ${num(-wn)}` : `극점 ${num(ps[0][0])}, ${num(ps[1][0])}`}</Txt>
            <Txt x={196} y={78} anchor="start">{kind === 'undamped' ? '흔들림이 줄지 않는다' : `오버슈트 ${percent(mp)} %`}</Txt>
            <Txt x={196} y={104} anchor="start">{tp === null ? '꼭대기 없음' : `첫 꼭대기 ${tp.toFixed(2)} s${tp > END ? ' (그림 밖)' : ''}`}</Txt>
          </svg>
          <TimeBar clock={clock} format={(q) => `${(q * END).toFixed(1)} s`} label="시각" />
          <Seg label="꼴" options={[{ value: 0, label: '무제동' }, { value: 0.3, label: '부족' }, { value: 1, label: '임계' }, { value: 1.5, label: '과제동' }]} value={zeta} onChange={setZeta} />
          <Slider label="감쇠비 ζ" min={0} max={1.5} step={0.05} value={zeta} onChange={(v) => setZeta(Number(v.toFixed(2)))} />
          <Slider label="고유 ω_n" min={1} max={3} step={0.5} value={wn} onChange={setWn} format={(v) => `${v} rad/s`} />
        </div>
      )}
    </FigFrame>
  );
}
