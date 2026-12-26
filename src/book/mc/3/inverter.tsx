import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Flow } from '../../../motion/Flow';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Nodes, Sym, Wire } from '../../../visuals/common/symbols';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { squareAt } from './convert.math';

type LoadKind = 'R' | 'L';

/** 전류의 방향과 게이트를 받은 스위치에 따라 전류가 지나는 네 길 */
function route(vPlus: boolean, iPlus: boolean): { on: string[]; d: string } {
  if (vPlus && iPlus) return { on: ['Q_1', 'Q_2'], d: 'M35 80L35 25L120 25L120 100L270 100L270 175L35 175L35 120' };
  if (vPlus) return { on: ['D_1', 'D_2'], d: 'M35 120L35 175L270 175L270 160L240 160L240 115L270 115L270 100L120 100L120 85L150 85L150 40L120 40L120 25L35 25L35 80' };
  if (iPlus) return { on: ['D_4', 'D_3'], d: 'M35 120L35 175L120 175L120 160L150 160L150 115L120 115L120 100L270 100L270 85L240 85L240 40L270 40L270 25L35 25L35 80' };
  return { on: ['Q_3', 'Q_4'], d: 'M35 80L35 25L270 25L270 100L120 100L120 175L35 175L35 120' };
}

const ARMS = [
  { q: 'Q_1', d: 'D_1', x: 120, y: 40, dx: 150, plus: true },
  { q: 'Q_4', d: 'D_4', x: 120, y: 115, dx: 150, plus: false },
  { q: 'Q_3', d: 'D_3', x: 270, y: 40, dx: 240, plus: false },
  { q: 'Q_2', d: 'D_2', x: 270, y: 115, dx: 240, plus: true },
];

function Circuit({ load, u, at }: { load: LoadKind; u: number; at: number }) {
  const { v, i } = squareAt(load, u);
  const { on, d } = route(v > 0, i > 0);
  const look = (name: string) => (on.includes(name) ? { color: 'var(--flow)', width: 3 } : { color: 'currentColor', width: 1.6 });
  return (
    <svg className="viz-svg" viewBox="0 0 360 188" role="img" aria-label="스위치 넷과 환류 다이오드 넷으로 된 단상 인버터와 지금 전류가 흐르는 길">
      <Sym kind="E" x={35} y={80} rot={90} len={40} />
      <text x={23} y={104} fontSize="12" textAnchor="end" fill="var(--text)">V</text>
      <text x={47} y={83} fontSize="14" fill="var(--pole-n)">+</text>
      <Wire pts={[[35, 80], [35, 25], [270, 25]]} />
      <Wire pts={[[35, 120], [35, 175], [270, 175]]} />
      {[120, 270].map((x) => (
        <g key={x}>
          <Wire pts={[[x, 25], [x, 40]]} />
          <Wire pts={[[x, 85], [x, 115]]} />
          <Wire pts={[[x, 160], [x, 175]]} />
        </g>
      ))}
      {ARMS.map((a) => {
        const gated = a.plus === v > 0;
        const left = a.x === 120;
        return (
          <g key={a.q}>
            <Sym kind={gated ? 'ON' : 'S'} x={a.x} y={a.y} rot={90} len={45} {...look(a.q)} />
            <Wire pts={[[a.x, a.y], [a.dx, a.y], [a.dx, a.y + 5]]} />
            <Sym kind="D" x={a.dx} y={a.y + 40} rot={270} len={35} {...look(a.d)} />
            <Wire pts={[[a.dx, a.y + 40], [a.dx, a.y + 45], [a.x, a.y + 45]]} />
            <text x={left ? a.x - 14 : a.x + 14} y={a.y + 27} fontSize="12" textAnchor={left ? 'end' : 'start'} fill={on.includes(a.q) ? 'var(--flow)' : 'var(--text)'}>{svgSub(a.q)}</text>
            <text x={left ? a.dx + 12 : a.dx - 12} y={a.y + 27} fontSize="12" textAnchor={left ? 'start' : 'end'} fill={on.includes(a.d) ? 'var(--flow)' : 'var(--muted)'}>{svgSub(a.d)}</text>
          </g>
        );
      })}
      <Wire pts={[[120, 100], [165, 100]]} />
      <Wire pts={[[225, 100], [270, 100]]} />
      {load === 'R' ? <Sym kind="R" x={165} y={100} len={60} /> : <><Sym kind="R" x={165} y={100} len={30} /><Sym kind="L" x={195} y={100} len={30} /></>}
      <Nodes at={[[120, 25], [120, 175], [120, 40], [120, 85], [120, 100], [120, 115], [120, 160], [270, 40], [270, 85], [270, 100], [270, 115], [270, 160]]} />
      <text x={195} y={120} fontSize="12" textAnchor="middle" fill="var(--text)">{load === 'R' ? '부하 R' : '부하 R, L'}</text>
      <Arrow x1={i > 0 ? 178 : 212} y1={82} x2={i > 0 ? 212 : 178} y2={82} color="var(--flow)" width={2.4} />
      <text x={195} y={72} fontSize="12" textAnchor="middle" fill="var(--flow)">{svgSub('i_o')}</text>
      <g fontSize="15" fontWeight="700" textAnchor="middle">
        <text x={133} y={96} fill={v > 0 ? 'var(--pole-n)' : 'var(--pole-s)'}>{v > 0 ? '+' : '−'}</text>
        <text x={257} y={96} fill={v > 0 ? 'var(--pole-s)' : 'var(--pole-n)'}>{v > 0 ? '−' : '+'}</text>
      </g>
      <Flow d={d} at={at} />
    </svg>
  );
}

function Wave({ load, u }: { load: LoadKind; u: number }) {
  const s = makeScale({ x0: 34, x1: 346, y0: 6, y1: 96 }, [0, 1], [-1.25, 1.25]);
  const v = (x: number) => squareAt(load, x).v;
  const i = (x: number) => squareAt(load, x).i;
  const now = squareAt(load, u);
  return (
    <svg className="viz-svg" viewBox="0 0 360 112" role="img" aria-label="출력 전압과 부하 전류의 파형">
      <line x1={34} y1={s.y(0)} x2={346} y2={s.y(0)} stroke="var(--line)" strokeWidth={1.4} />
      {[1, 0, -1].map((y) => <text key={y} x={29} y={s.y(y) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{y === 1 ? 'V' : y === 0 ? '0' : '−V'}</text>)}
      <path d={s.path(v, 0, 0.9999, 720)} fill="none" stroke="var(--text)" strokeWidth={2.4} />
      <path d={s.path(i, 0, 0.9999, 720)} fill="none" stroke="var(--flow)" strokeWidth={2.4} strokeDasharray={load === 'R' ? '6 5' : undefined} />
      <line x1={s.x(u)} y1={6} x2={s.x(u)} y2={96} stroke="var(--text)" strokeDasharray="3 3" />
      <circle cx={s.x(u)} cy={s.y(now.i)} r={4.5} fill="var(--flow)" stroke="var(--surface)" strokeWidth={1.5} />
      {[0, 180, 360].map((d) => <text key={d} x={s.x(d / 360)} y={109} fontSize="11" textAnchor={d === 0 ? 'start' : d === 360 ? 'end' : 'middle'} fill="var(--muted)">{`${d}°`}</text>)}
    </svg>
  );
}

function Run({ clock, load }: { clock: Clock; load: LoadKind }) {
  useTime(clock);
  const u = clock.phase;
  const { v, i } = squareAt(load, u);
  const diode = v > 0 !== i > 0;
  return (
    <>
      <Circuit load={load} u={u} at={clock.t * 50} />
      <Wave load={load} u={u} />
      <div>
        <p className="legend-row">
          <span><i style={{ background: 'var(--text)' }} /><bdi>{htmlSub('출력 전압 v_o')}</bdi></span>
          <span><i style={{ background: 'var(--flow)' }} /><bdi>{htmlSub('부하 전류 i_o')}</bdi></span>
        </p>
        <p className="fig-note" aria-live="polite">
          {htmlSub(diode
            ? `${v > 0 ? 'D_1·D_2' : 'D_3·D_4'}가 흘린다. 전류가 아직 반대여서 전원으로 되돌아간다.`
            : `${v > 0 ? 'Q_1·Q_2' : 'Q_3·Q_4'}가 흘린다. 전원의 전력이 부하로 간다.`)}
        </p>
      </div>
    </>
  );
}

/** 대각선의 스위치를 번갈아 켜면 부하에 교류가 걸리고, 코일이 있으면 전류가 늦게 뒤집혀 그동안 다이오드로 돈다는 것을 알게 된다 */
export default function Inverter() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [load, setLoad] = useState<LoadKind>('L');
  return (
    <FigFrame title="단상 인버터의 전류의 길" host={host}>
      {() => (
        <div className="fig-body">
          <Run clock={clock} load={load} />
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
          <Seg label="부하" options={[{ value: 'R', label: '저항 R' }, { value: 'L', label: '저항과 코일' }]} value={load} onChange={setLoad} />
          <p className="fig-note">닫힌 스위치는 게이트 신호를 받은 것이다. 코일의 L/R은 출력 주기의 6분의 1로 둔 모형이다. 전류는 V/R을 1로 보고 그렸다.</p>
        </div>
      )}
    </FigFrame>
  );
}
