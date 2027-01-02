import { useMemo, useRef, useState } from 'react';
import { RichText } from '../../../components/RichText';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Waves, type Wave } from '../../../motion/Waves';
import { Arrow } from '../../../visuals/common/Arrow';
import { polar } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { instant, type Feed } from './series-motor.math';

const TEXT: Record<Feed, string> = {
  dc: '직류는 전류도 자속도 그대로다. 토크가 한쪽으로 **고르다.**',
  ac: '반주기마다 전류의 점과 가위표가 바뀌고 **극도 함께** 바뀐다. 힘은 늘 같은 쪽이다. 토크는 0과 최댓값 사이에서 맥동하고 평균은 **최댓값의 반**이다.',
  mixed: '자극은 직류로 묶어 두고 전기자에만 교류를 넣은 것이다. 반주기마다 힘이 거꾸로 되어 **평균 토크가 0**이다.',
};
const [CX, CY, RC] = [180, 105, 58];
const ANGLES = [-40, 0, 40, 140, 180, 220];

function Section({ feed, clock }: { feed: Feed; clock: Clock }) {
  useTime(clock);
  const { i, phi, T } = instant(feed, clock.phase * 2 * Math.PI);
  const at = (r: number, d: number) => polar(CX, CY, r, d);
  const pole = (mid: number) => { const [a, b, c, d] = [at(124, mid - 50), at(124, mid + 50), at(94, mid + 50), at(94, mid - 50)]; return `M${a}A124 124 0 0 0 ${b}L${c}A94 94 0 0 1 ${d}Z`; };
  const left = phi >= 0 ? 'n' : 's';
  const right = phi >= 0 ? 's' : 'n';
  const sweep = 250 * Math.abs(T);
  const way = Math.sign(T);
  const [s0, s1] = [90 - (way * sweep) / 2, 90 + (way * sweep) / 2];
  const [p0, p1] = [at(28, s0), at(28, s1)];
  const tip = at(28, s1 + way * 24);
  const [q0, q1] = [at(21, s1), at(35, s1)];
  return (
    <svg className="viz-svg" viewBox="0 0 360 210" role="img" aria-label="두 자극 사이의 전기자. 도체의 전류 방향과 공극의 자속, 도체가 받는 힘">
      <path d={pole(180)} fill={`var(--pole-${left})`} fillOpacity={0.25 + 0.6 * Math.abs(phi)} />
      <path d={pole(0)} fill={`var(--pole-${right})`} fillOpacity={0.25 + 0.6 * Math.abs(phi)} />
      {Math.abs(phi) > 0.03 && <><text x={34} y={CY + 6} textAnchor="middle" fontSize="18" fill={`var(--pole-${left})`}>{left.toUpperCase()}</text><text x={326} y={CY + 6} textAnchor="middle" fontSize="18" fill={`var(--pole-${right})`}>{right.toUpperCase()}</text></>}
      <circle cx={CX} cy={CY} r={70} fill="var(--m-iron)" fillOpacity={0.18} stroke="var(--muted)" />
      {[-25, 25, 155, 205].map((d) => {
        const out = (Math.abs(d) < 90 ? 1 : -1) * phi;
        const mid = at(82.5, d);
        const h = 9 * out;
        const u = polar(0, 0, 1, d);
        return Math.abs(phi) > 0.08 && <Arrow key={d} x1={mid[0] - u[0] * h} y1={mid[1] - u[1] * h} x2={mid[0] + u[0] * h} y2={mid[1] + u[1] * h} color="var(--ph-b)" width={2.2} head={8} />;
      })}
      {ANGLES.map((d) => {
        const [x, y] = at(RC, d);
        const out = (Math.abs(d) < 90 ? 1 : -1) * i;
        const u = polar(0, 0, 1, d + 90); // 시계 반대 방향의 둘레 방향
        const f = 22 * T;
        const s = 8 * way;
        return (
          <g key={d}>
            {Math.abs(T) > 0.06 && <Arrow x1={x + u[0] * s} y1={y + u[1] * s} x2={x + u[0] * (s + f)} y2={y + u[1] * (s + f)} color="var(--force)" width={3} head={9} />}
            <circle cx={x} cy={y} r={7.5} fill="var(--surface)" stroke="var(--flow)" strokeWidth={1.8} />
            {out > 0.03 && <circle cx={x} cy={y} r={1 + 2.4 * out} fill="var(--flow)" />}
            {out < -0.03 && <path d={`M${x - 4.6} ${y - 4.6}L${x + 4.6} ${y + 4.6}M${x - 4.6} ${y + 4.6}L${x + 4.6} ${y - 4.6}`} stroke="var(--flow)" strokeWidth={0.6 - 1.8 * out} />}
          </g>
        );
      })}
      {sweep > 12 && <><path d={`M${p0}A28 28 0 ${sweep > 180 ? 1 : 0} ${way > 0 ? 0 : 1} ${p1}`} fill="none" stroke="var(--force)" strokeWidth={4} /><path d={`M${q0}L${q1}L${tip}Z`} fill="var(--force)" /></>}
    </svg>
  );
}

/** 전기자 전류와 자속이 함께 뒤집히면 토크는 뒤집히지 않는다 */
export default function AcTorque() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(5, host);
  const [feed, setFeed] = useState<Feed>('ac');
  const waves = useMemo<Wave[]>(() => [
    { label: '전기자 전류', color: 'var(--flow)', f: (w) => instant(feed, w).i },
    { label: '자속', color: 'var(--ph-b)', f: (w) => 0.8 * instant(feed, w).phi, dash: true },
    { label: '토크', color: 'var(--force)', f: (w) => 0.9 * instant(feed, w).T, fill: true },
  ], [feed]);
  return (
    <FigFrame title="교류로도 한쪽으로 돈다" host={host}>
      {() => (
        <div className="fig-body">
          <Seg label="전원" options={[{ value: 'dc', label: '직류' }, { value: 'ac', label: '교류(직권)' }, { value: 'mixed', label: '계자만 직류' }]} value={feed} onChange={setFeed} />
          <Section feed={feed} clock={clock} />
          <Waves clock={clock} waves={waves} label="전기자 전류, 자속, 토크의 한 주기 파형" height={128} />
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
          <p className="fig-note"><RichText text={TEXT[feed]} /> 가운데 굽은 화살표가 합한 토크다. 세 곡선은 눈금이 서로 다르다.</p>
        </div>
      )}
    </FigFrame>
  );
}
