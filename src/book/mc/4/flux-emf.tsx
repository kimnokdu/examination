import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Waves, type Wave } from '../../../motion/Waves';
import type { Clock } from '../../../motion/clock';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { coreFlux, inducedEmf, primaryMmf, primaryVoltage, secondaryMmf, windingDot } from './flux-emf.math';

const LEGS = [
  { x: 112, axis: 1, rows: [62, 80, 98, 116] },
  { x: 248, axis: -1, rows: [74, 104] },
] as const;

function Core({ clock, load }: { clock: Clock; load: number }) {
  useTime(clock);
  const wt = clock.phase * 2 * Math.PI;
  const phi = coreFlux(wt);
  const mmf = [primaryMmf(wt, load), secondaryMmf(wt, load)];
  const half = 22 * phi; // 자속 화살표의 절반 길이(부호가 방향)
  const flux = (x: number, y: number, dx: number, dy: number) => (Math.abs(half) < 3 ? null
    : <Arrow x1={x - dx * half} y1={y - dy * half} x2={x + dx * half} y2={y + dy * half} color="var(--ph-b)" width={3} head={9} />);
  return (
    <svg className="viz-svg" viewBox="0 0 360 182" role="img" aria-label="철심의 두 다리에 감은 1차와 2차 권선, 철심 속 자속, 두 권선의 전류와 기자력">
      <path d="M94 16H266V164H94ZM130 46V134H230V46Z" fill="var(--m-steel)" fillOpacity={0.25} fillRule="evenodd" stroke="var(--muted)" strokeWidth={1.4} />
      {flux(112, 90, 0, -1)}{flux(180, 31, 1, 0)}{flux(248, 90, 0, 1)}{flux(180, 149, -1, 0)}
      {LEGS.map((leg, k) => leg.rows.map((y) => ([-1, 1] as const).map((side) => {
        const x = leg.x + side * 27;
        const i = mmf[k];
        const dot = Math.abs(i) < 0.06 ? 0 : windingDot(i, leg.axis, side);
        return (
          <g key={`${k}${y}${side}`}>
            <circle cx={x} cy={y} r={7.5} fill="var(--surface)" stroke="var(--m-copper)" strokeWidth={2} />
            {dot === 1 && <circle cx={x} cy={y} r={1.2 + 2.3 * Math.min(1, Math.abs(i))} fill="var(--flow)" />}
            {dot === -1 && <path d={`M${x - 4} ${y - 4}L${x + 4} ${y + 4}M${x - 4} ${y + 4}L${x + 4} ${y - 4}`} stroke="var(--flow)" strokeWidth={0.8 + 1.6 * Math.min(1, Math.abs(i))} />}
          </g>
        );
      })))}
      {/* 기자력: 1차는 위가 +, 2차는 아래가 + */}
      {([[50, -1], [310, 1]] as const).map(([x, sign], k) => (Math.abs(mmf[k]) < 0.06 ? null
        : <Arrow key={k} x1={x} y1={90 - sign * 30 * mmf[k]} x2={x} y2={90 + sign * 30 * mmf[k]} color="var(--flow)" width={3} head={9} />))}
      <text x={50} y={34} fontSize="13" textAnchor="middle" fill="var(--flow)">{svgSub('N_1i_1')}</text>
      <text x={310} y={34} fontSize="13" textAnchor="middle" fill="var(--flow)">{svgSub('N_2i_2')}</text>
      <text x={50} y={178} fontSize="12" textAnchor="middle">1차 권선</text>
      <text x={310} y={178} fontSize="12" textAnchor="middle">2차 권선</text>
      <text x={180} y={94} fontSize="13" textAnchor="middle" fill="var(--ph-b)">자속 φ</text>
    </svg>
  );
}

/** 변압기 철심의 자속, 유도기전력, 두 권선의 전류를 시간에 따라 본다 */
export default function FluxEmf() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [load, setLoad] = useState(0);
  const waves = useMemo<Wave[]>(() => [
    { label: 'v₁', color: 'var(--text)', f: primaryVoltage },
    { label: 'φ', color: 'var(--ph-b)', f: coreFlux },
    { label: 'e₁, e₂', color: 'var(--ph-a)', f: inducedEmf },
    { label: 'i₂', color: 'var(--flow)', f: (wt) => 0.6 * secondaryMmf(wt, 1), dash: true, off: !load },
  ], [load]);
  return (
    <FigFrame title="자속과 유도기전력" host={host}>
      {() => (
        <>
          <Core clock={clock} load={load} />
          <Waves clock={clock} waves={waves} height={106} label="1차 전압, 자속, 유기기전력의 파형" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상 ωt" />
            <Seg label="2차 쪽" options={[{ value: 0, label: '무부하(2차를 연다)' }, { value: 1, label: '저항 부하' }]} value={load} onChange={setLoad} />
            <p className="fig-note">{load
              ? '두 기자력 화살표가 거의 같은 길이로 같은 쪽을 본다. 철심 고리를 따라 돌면 서로 반대라 지워지고 작은 여자분만 남는다. 둘이 0에 가까운 순간에는 그 여자분 때문에 어긋나 보인다.'
              : '2차에는 전압만 생기고 전류가 없다. 1차에는 작은 여자전류만 흐른다. 그림은 철손분을 빼고 자속을 만드는 몫만 그렸다.'} 파형끼리 높이를 견주지는 않는다. 두 권선은 보기 쉽게 다른 다리에 나누어 그렸다. 실제로는 누설을 줄이려고 겹쳐 감는다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
