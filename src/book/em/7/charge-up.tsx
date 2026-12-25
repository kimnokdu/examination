import { useRef } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { at, FINAL, HALF, RL } from './energy.math';

const s = makeScale({ x0: 34, x1: 186, y0: 22, y1: 108 }, [0, 2 * HALF], [0, 2.2]);
const curve = s.path((x) => at(x).i, 0, 2 * HALF, 200);
/** 막대의 길이: 1 J 가 몇 칸인지 */
const PER_J = 7.4;
const one = (v: number) => v.toFixed(1);

function Picture({ clock }: { clock: Clock }) {
  useTime(clock);
  const x = clock.phase * 2 * HALF;
  const now = at(x);
  // 합이 맞게: 전원과 코일을 먼저 반올림하고 열은 그 차로 적는다
  const [source, coil] = [Number(one(now.source)), Number(one(now.coil))];
  const heat = source - coil;
  const share = now.i / FINAL;
  const rows = [
    { name: '전원이 준', v: source, color: 'var(--accent)' },
    { name: '저항의 열', v: heat, color: 'var(--ph-a)' },
    { name: '코일 속', v: coil, color: 'var(--ph-b)' },
  ];
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 236" role="img" aria-label="코일에 흐르는 전류의 그래프, 전류에 비례하는 코일 속 자속, 전원이 준 에너지와 저항의 열, 코일에 쌓인 에너지의 막대">
        <Axes s={s} xTicks={[]} yTicks={[0, 1, 2]} yLabel="전류 i [A]" />
        <line x1={s.x(HALF)} y1={s.y(0)} x2={s.x(HALF)} y2={s.y(2.2)} stroke="var(--text)" strokeDasharray="3 4" />
        <text x={s.x(HALF / 2)} y={124} fontSize="12" textAnchor="middle" fill="var(--muted)">전원을 이음</text>
        <text x={s.x(HALF * 1.5)} y={124} fontSize="12" textAnchor="middle" fill="var(--muted)">전원을 뺌</text>
        <path d={curve} fill="none" stroke="var(--flow)" strokeWidth={2.2} />
        <circle cx={s.x(x)} cy={s.y(now.i)} r={4.5} fill="var(--flow)" />
        {/* 코일과 그 속의 자속: 화살표 길이는 전류에 비례한다 */}
        {Array.from({ length: 6 }, (_, k) => <ellipse key={k} cx={231 + k * 19} cy={66} rx={8} ry={30} fill="none" stroke="var(--m-copper)" strokeWidth={3} />)}
        {[-13, 0, 13].map((dy) => {
          const len = 120 * share;
          const [a, b] = [278 - len / 2, 278 + len / 2];
          const h = Math.min(8, len * 0.5);
          return len > 3 ? (
            <g key={dy}>
              <line x1={a} y1={66 + dy} x2={b - h} y2={66 + dy} stroke="var(--ph-b)" strokeWidth={2.4} />
              <path d={`M${b} ${66 + dy}L${b - h} ${61 + dy}L${b - h} ${71 + dy}Z`} fill="var(--ph-b)" />
            </g>
          ) : null;
        })}
        <text x={278} y={124} fontSize="12" textAnchor="middle" fill="var(--ph-b)">코일 속의 자속</text>
        {rows.map((r, k) => {
          const y = 140 + k * 33;
          return (
            <g key={r.name}>
              <text x={6} y={y + 14} fontSize="12" fill="var(--text)">{r.name}</text>
              <rect x={74} y={y} width={Math.max(0, r.v * PER_J)} height={20} fill={r.color} />
              <text x={82 + Math.max(0, r.v * PER_J)} y={y + 14} fontSize="12" fill="var(--text)">{one(r.v)} J</text>
            </g>
          );
        })}
      </svg>
      <p className="fig-note">
        i = <strong>{now.i.toFixed(2)} A</strong>. {one(source)} = {one(heat)} + {one(coil)} [J].{' '}
        {now.on ? '전원이 준 것의 일부가 코일 속 자계에 남는다.' : '전원은 더 주지 않고, 코일에 남았던 것이 저항의 열이 된다.'}
      </p>
    </>
  );
}

/** 전류를 늘리는 동안 전원이 준 에너지의 일부는 열이 되지 않고 코일에 남았다가, 전류가 줄 때 돌아나온다 */
export default function ChargeUp() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  return (
    <FigFrame title="코일에 에너지가 쌓이고 나오는 과정" host={host}>
      {() => (
        <div className="fig-body">
          <Picture clock={clock} />
          <TimeBar clock={clock} format={(q) => `${(q * 2 * HALF * (RL.L / RL.R)).toFixed(1)} s`} label="시간" />
          <p className="fig-note">전원 {RL.V} V, 저항 {RL.R} Ω, 코일 {RL.L} H. 시정수 L/R은 0.4 s이고, 3배 느리게 보인다.</p>
        </div>
      )}
    </FigFrame>
  );
}
