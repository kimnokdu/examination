import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Flow } from '../../../motion/Flow';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Round } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { PAR_KNOTS, PAR_PERIOD, parallel } from './protect.math';
import { warp } from './relay.math';

const MODES = [{ value: true, label: 'N쪽에 방향계전' }, { value: false, label: '크기만 본다' }];
const [M, N] = [60, 300];
const [Y1, Y2] = [50, 130];
const r2 = (v: number) => Math.round(v * 100) / 100;

function Drawing({ clock, a, dir }: { clock: Clock; a: number; dir: boolean }) {
  useTime(clock);
  const p = parallel(a, warp(clock.phase, PAR_KNOTS), dir);
  const [i1, i2] = [r2(p.i[0]), r2(p.i[1])];
  const fx = 110 + 140 * a;
  const at = clock.phase * PAR_PERIOD * 40;
  const line = (d: string) => <path d={d} fill="none" stroke="var(--text)" strokeWidth={1.6} />;
  /** 차단기 k 의 가로 자리와 세로 자리, 모선에서 선로로 들어가는 쪽(+1 은 오른쪽) */
  const CB = [[90, Y1, 1], [270, Y1, -1], [90, Y2, 1], [270, Y2, -1]] as const;
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 180" role="img" aria-label="전원이 있는 모선 M과 모선 N을 잇는 두 회선과 네 차단기의 전류 방향">
        {line(`M32 90 H${M} M${M} ${Y1} H${N} M${M} ${Y2} H${N} M${N} 90 H340`)}
        <line x1={M} y1={32} x2={M} y2={148} stroke="var(--text)" strokeWidth={5} />
        <line x1={N} y1={32} x2={N} y2={148} stroke="var(--text)" strokeWidth={5} />
        <Round x={20} y={90} r={12} mark="~" />
        <text x={M} y={24} fontSize="12" textAnchor="middle">M</text>
        <text x={N} y={24} fontSize="12" textAnchor="middle">N</text>
        <text x={340} y={82} fontSize="12" textAnchor="end">부하</text>
        {p.i[0] > 0 && <Flow d={`M${M} ${Y1} H${fx}`} at={at} />}
        {p.i[1] > 0 && <Flow d={`M${N} ${Y1} H${fx}`} at={at} />}
        {p.i[2] > 0 && <Flow d={`M${M} ${Y2} H${N}`} at={at} />}
        {CB.map(([x, y, into], k) => {
          const i = p.i[k];
          const way = i > 0 ? into : -into;
          return (
            <g key={k}>
              <rect x={x - 8} y={y - 8} width={16} height={16} fill={p.open[k] ? 'var(--surface)' : 'var(--text)'} stroke="var(--text)" strokeWidth={2} />
              <text x={x} y={y - 14} fontSize="12" textAnchor="middle">{`${k + 1}${p.open[k] ? ' 열림' : ''}`}</text>
              {i !== 0 && <Arrow x1={x - 16 * way} y1={y + 15} x2={x + 16 * way} y2={y + 15} color="var(--flow)" width={3} head={10} />}
              <text x={x} y={y + 34} fontSize="12" textAnchor="middle" fill="var(--flow)">{r2(Math.abs(i))}</text>
            </g>
          );
        })}
        <path d={`M${fx + 6} ${Y1 - 24} L${fx - 5} ${Y1 - 1} H${fx + 4} L${fx - 6} ${Y1 + 22}`} fill="none" stroke="var(--bad)" strokeWidth={2.8} />
        <text x={180} y={104} fontSize="12" textAnchor="middle">1호선(위), 2호선(아래)</text>
        <text x={180} y={174} fontSize="12" textAnchor="middle" fill="var(--flow)">{`고장점 전류 ${p.fault === 0 ? 0 : r2(i1 + i2)}`}</text>
      </svg>
    </>
  );
}

function State({ clock, a, dir }: { clock: Clock; a: number; dir: boolean }) {
  useTime(clock);
  const p = parallel(a, warp(clock.phase, PAR_KNOTS), dir);
  return (
    <p className="fig-note" style={{ minHeight: '8em' }}>
      {!p.open[1] ? '2번과 4번에 흐르는 전류는 크기가 같다. 2번은 모선에서 선로로, 4번은 선로에서 모선으로 향한다.'
        : !p.open[0] ? (dir ? '선로 쪽을 향한 2번만 먼저 열었다. 건전한 2호선의 4번은 방향이 반대라 가만히 있었다.' : '크기만 보니 2번과 4번이 함께 열렸다. 모선 N으로 가는 두 길이 다 끊겨 부하가 정전된다.')
          : dir ? '1번도 열어 1호선만 떨어졌다. 모선 N은 2호선으로 계속 전기를 받는다.' : '1번이 열려 고장전류도 끊겼다. 건전한 2호선이 있는데도 부하는 정전된 채다.'}
    </p>
  );
}

/** 전원 반대쪽 끝의 두 차단기는 전류의 크기가 같아, 방향을 보아야 고장 난 회선만 고를 수 있다 */
export default function ParallelDirection() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PAR_PERIOD, host);
  const [a, setA] = useState(0.6);
  const [dir, setDir] = useState(true);
  return (
    <FigFrame title="병행 2회선의 방향 계전" host={host}>
      {() => (
        <>
          <Drawing clock={clock} a={a} dir={dir} />
          <div className="fig-body">
            <State clock={clock} a={a} dir={dir} />
            <TimeBar clock={clock} format={(q) => `${warp(q, PAR_KNOTS).toFixed(2)}초`} />
            <Slider label="고장점" min={0.2} max={0.9} step={0.1} value={a} onChange={(v) => setA(r2(v))} format={(v) => `M에서 ${Math.round(v * 100)}%`} />
            <Seg label="N쪽 계전기" options={MODES} value={dir} onChange={setDir} />
            <p className="fig-note">N쪽은 0.1초, M쪽은 0.5초에 여는 것으로 두었다. 전류는 크기를 견주는 값이고 부하전류는 뺐다. 화살표의 길이는 방향만 나타낸다. 시간은 실제 값이고 짧은 구간은 천천히 보인다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
