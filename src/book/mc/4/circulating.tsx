import { useMemo, useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Waves, type Wave } from '../../../motion/Waves';
import type { Clock } from '../../../motion/clock';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { SECOND, circulating, currentAt, emfA, emfB, gap, type Case } from './parallel.math';

const coil = (x: number) => `M${x} 26V40${[0, 1, 2, 3].map((i) => `A8 8 0 0 1 ${x} ${40 + 16 * (i + 1)}`).join('')}V118`;
/** 고리를 도는 길: A 의 위에서 B 를 거쳐 돌아온다 */
const LOOP = 'M90 26H270V118H90Z';
const CASES: readonly { value: Case; label: string }[] = [
  { value: 'same', label: '모두 같다' }, { value: 'ratio', label: '전압 5% 차' }, { value: 'polarity', label: '극성 반대' }, { value: 'shift', label: '각변위 30°' },
];

function Loop({ clock, c }: { clock: Clock; c: Case }) {
  useTime(clock);
  const wt = clock.phase * 2 * Math.PI;
  const flipped = c === 'polarity';
  return (
    <svg className="viz-svg" viewBox="0 0 360 146" role="img" aria-label="두 변압기의 2차 권선을 나란히 이은 고리와 그 안을 도는 순환전류">
      <path d="M90 26H270M90 118H270" fill="none" stroke="currentColor" strokeWidth={1.5} />
      <path d={coil(90)} fill="none" stroke="var(--m-copper)" strokeWidth={2.4} />
      <path d={coil(270)} fill="none" stroke="var(--m-copper)" strokeWidth={2.4} />
      <path d="M180 26V12M180 118V132" stroke="var(--muted)" strokeWidth={1.5} />
      {gap(c) > 1e-9 && <Flow d={LOOP} at={60 * currentAt(c, wt - Math.PI / 2)} />}
      <circle cx={78} cy={36} r={3.5} fill="currentColor" />
      <circle cx={282} cy={flipped ? 108 : 36} r={3.5} fill="currentColor" />
      <Arrow x1={60} y1={104} x2={60} y2={42} color="var(--ph-a)" width={2.4} />
      <Arrow x1={300} y1={flipped ? 42 : 104} x2={300} y2={flipped ? 104 : 42} color="var(--ph-c)" width={2.4} />
      <text x={52} y={76} fontSize="13" textAnchor="end" fill="var(--ph-a)">{svgSub('E_A')}</text>
      <text x={308} y={76} fontSize="13" fill="var(--ph-c)">{svgSub('E_B')}</text>
      <text x={130} y={76} fontSize="12" textAnchor="middle">1호기 A</text>
      <text x={232} y={76} fontSize="12" textAnchor="middle">2호기 B</text>
      <text x={188} y={12} fontSize="12" fill="var(--muted)">부하는 떼었다</text>
    </svg>
  );
}

/** 두 2차 전압의 크기, 방향, 위상 가운데 하나만 어긋나도 고리에 순환전류가 흐른다 */
export default function Circulating() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const [c, setC] = useState<Case>('ratio');
  const waves = useMemo<Wave[]>(() => [
    { label: 'A의 기전력', color: 'var(--ph-a)', f: emfA },
    { label: 'B의 기전력', color: 'var(--ph-c)', f: emfB(c), dash: true },
    { label: '둘의 차', color: 'var(--accent)', f: (wt) => emfA(wt) - emfB(c)(wt) },
  ], [c]);
  const i = circulating(c);
  return (
    <FigFrame title="순환전류" host={host}>
      {() => (
        <>
          <Loop clock={clock} c={c} />
          <Waves clock={clock} waves={waves} range={[-2.1, 2.1]} height={112} label="두 기전력과 그 차의 파형" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상 ωt" />
            <Seg label="두 변압기의 다른 점" options={CASES} value={c} onChange={setC} />
            <p className="fig-note">{c === 'same' ? '차전압이 늘 0이라 고리에 전류가 돌지 않는다.' : <>차전압은 전압의 {Math.round(100 * gap(c))}%, 순환전류는 정격전류의 <strong>{i < 1 ? `${Math.round(100 * i)}%` : `${i.toFixed(i % 1 < 0.01 ? 0 : 1)}배`}</strong>다{Math.abs(SECOND[c].k - 1) > 0 ? '(B의 전압이 95%)' : ''}.</>} 용량이 같고 %임피던스가 5%인 두 대다. 점의 흔들림 폭은 전류 크기에 맞추지 않았다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
