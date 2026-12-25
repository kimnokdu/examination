import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Flow } from '../../../motion/Flow';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Nodes, Sym, Wire } from '../../../visuals/common/symbols';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { chopperAt, chopperGain, type ChopperKind } from './convert.math';

/** 스위치, 코일, 다이오드의 자리만 서로 바꾼 두 회로 */
function Circuit({ kind, k, u, at }: { kind: ChopperKind; k: number; u: number; at: number }) {
  const { on, iC } = chopperAt(kind, k, u);
  const down = kind === 'down';
  const lit = (yes: boolean) => ({ color: yes ? 'var(--flow)' : 'currentColor', width: yes ? 3 : 1.6 });
  const main = down
    ? on ? 'M40 70L40 35L320 35L320 145L40 145L40 110' : 'M150 145L150 35L320 35L320 145L150 145'
    : on ? 'M40 70L40 35L160 35L160 145L40 145L40 110' : 'M40 70L40 35L320 35L320 145L40 145L40 110';
  // 콘덴서의 길: 승압에서 스위치가 켜진 동안은 콘덴서가 부하에 전류를 주는 고리다
  const branch = !down && on ? 'M270 145L270 35L320 35L320 145L270 145' : iC > 0 ? 'M270 35L270 145' : 'M270 145L270 35';
  return (
    <svg className="viz-svg" viewBox="0 0 360 170" role="img" aria-label={`${down ? '강압' : '승압'} 초퍼 회로와 지금 전류가 흐르는 길`}>
      <Sym kind="E" x={40} y={70} rot={90} len={40} />
      <text x={28} y={94} fontSize="12" textAnchor="end" fill="var(--text)">{svgSub('V_i')}</text>
      <text x={52} y={74} fontSize="14" fill="var(--pole-n)">+</text>
      <Wire pts={[[40, 70], [40, 35], [70, 35]]} />
      <Wire pts={[[40, 110], [40, 145], [320, 145], [320, 120]]} />
      <Sym kind="C" x={270} y={60} rot={90} len={60} />
      <Sym kind="R" x={320} y={60} rot={90} len={60} />
      <Wire pts={[[270, 35], [270, 60]]} />
      <Wire pts={[[270, 120], [270, 145]]} />
      <Wire pts={[[270, 35], [320, 35], [320, 60]]} />
      <text x={286} y={84} fontSize="12" fill="var(--text)">C</text>
      <text x={334} y={94} fontSize="12" fill="var(--text)">R</text>
      <text x={295} y={24} fontSize="12" textAnchor="middle" fill="var(--text)">{svgSub('V_o')}</text>
      {down ? (
        <>
          <Sym kind={on ? 'ON' : 'S'} x={70} y={35} len={50} {...lit(on)} />
          <text x={95} y={18} fontSize="12" textAnchor="middle" fill="var(--text)">S</text>
          <Wire pts={[[120, 35], [180, 35]]} />
          <Wire pts={[[150, 35], [150, 65]]} />
          <Sym kind="D" x={150} y={115} rot={270} len={50} {...lit(!on)} />
          <Wire pts={[[150, 115], [150, 145]]} />
          <text x={137} y={94} fontSize="12" textAnchor="end" fill="var(--muted)">D</text>
          <Sym kind="L" x={180} y={35} len={60} />
          <text x={210} y={24} fontSize="12" textAnchor="middle" fill="var(--text)">L</text>
          <Wire pts={[[240, 35], [270, 35]]} />
          <Nodes at={[[150, 35], [150, 145], [270, 35], [270, 145]]} />
        </>
      ) : (
        <>
          <Sym kind="L" x={70} y={35} len={60} />
          <text x={100} y={24} fontSize="12" textAnchor="middle" fill="var(--text)">L</text>
          <Wire pts={[[130, 35], [190, 35]]} />
          <Wire pts={[[160, 35], [160, 65]]} />
          <Sym kind={on ? 'ON' : 'S'} x={160} y={65} rot={90} len={50} {...lit(on)} />
          <Wire pts={[[160, 115], [160, 145]]} />
          <text x={145} y={94} fontSize="12" textAnchor="end" fill="var(--text)">S</text>
          <Sym kind="D" x={190} y={35} len={50} {...lit(!on)} />
          <text x={215} y={20} fontSize="12" textAnchor="middle" fill="var(--muted)">D</text>
          <Wire pts={[[240, 35], [270, 35]]} />
          <Nodes at={[[160, 35], [160, 145], [270, 35], [270, 145]]} />
        </>
      )}
      <Flow d={main} at={at} />
      <Flow d={branch} at={at} />
      <Arrow x1={255} y1={iC > 0 ? 62 : 90} x2={255} y2={iC > 0 ? 90 : 62} color="var(--flow)" width={2.4} />
      <text x={254} y={108} fontSize="12" textAnchor="middle" fill="var(--flow)">{iC > 0 ? '충전' : '방전'}</text>
    </svg>
  );
}

function Wave({ kind, k, u }: { kind: ChopperKind; k: number; u: number }) {
  const down = kind === 'down';
  const gain = chopperGain(kind, k);
  const s = makeScale({ x0: 34, x1: 322, y0: 10, y1: 90 }, [0, 2], [0, down ? 1.25 : 4.25]);
  const c = makeScale({ x0: 34, x1: 322, y0: 108, y1: 168 }, [0, 2], [0, 1.45]);
  const vs = (x: number) => chopperAt(kind, k, x).vs;
  const iL = (x: number) => chopperAt(kind, k, x).iL;
  return (
    <svg className="viz-svg" viewBox="0 0 360 186" role="img" aria-label={down ? '스위치 뒤 전압과 코일 전류의 파형' : '스위치 양 끝 전압과 코일 전류의 파형'}>
      {[s, c].map((p, i) => <line key={i} x1={34} y1={p.y(0)} x2={322} y2={p.y(0)} stroke="var(--line)" strokeWidth={1.4} />)}
      <path d={s.path(vs, 0, 2, 800)} fill="none" stroke="var(--ph-c)" strokeWidth={2.4} />
      <line x1={34} y1={s.y(1)} x2={322} y2={s.y(1)} stroke="var(--muted)" strokeDasharray="4 3" />
      <line x1={34} y1={s.y(gain)} x2={322} y2={s.y(gain)} stroke="var(--text)" strokeWidth={1.2} strokeDasharray="8 3" />
      <text x={29} y={s.y(1) + 4} fontSize="12" textAnchor="end" fill="var(--muted)">{svgSub('V_i')}</text>
      <text x={327} y={s.y(gain) + 4} fontSize="12" fill="var(--text)">{svgSub('V_o')}</text>
      <path d={c.path(iL, 0, 2, 800)} fill="none" stroke="var(--flow)" strokeWidth={2.4} />
      <line x1={34} y1={c.y(1)} x2={322} y2={c.y(1)} stroke="var(--muted)" strokeDasharray="4 3" />
      <text x={29} y={c.y(1) + 4} fontSize="12" textAnchor="end" fill="var(--flow)">{svgSub('i_L')}</text>
      <text x={327} y={c.y(1) + 4} fontSize="12" fill="var(--muted)">평균</text>
      {[s, c].map((p, i) => <line key={i} x1={p.x(2 * u)} y1={p.box.y0} x2={p.x(2 * u)} y2={p.box.y1} stroke="var(--text)" strokeDasharray="3 3" />)}
      {[0, 1, 2].map((v) => <text key={v} x={c.x(v)} y={182} fontSize="11" textAnchor="middle" fill="var(--muted)">{v === 0 ? '0' : svgSub(v === 1 ? 'T_s' : '2T_s')}</text>)}
    </svg>
  );
}

function Run({ clock, kind, k }: { clock: Clock; kind: ChopperKind; k: number }) {
  useTime(clock);
  const u = clock.phase;
  const { on } = chopperAt(kind, k, 2 * u);
  return (
    <>
      <Circuit kind={kind} k={k} u={2 * u} at={clock.t * 50} />
      <Wave kind={kind} k={k} u={u} />
      <div>
        <p className="legend-row">
          <span><i style={{ background: 'var(--ph-c)' }} />{kind === 'down' ? '스위치 뒤 전압' : '스위치 양 끝 전압'}</span>
          <span><i style={{ background: 'var(--flow)' }} /><bdi>{htmlSub('코일 전류 i_L')}</bdi></span>
          <span><bdi>{on ? '스위치 켜짐' : '스위치 꺼짐'}</bdi></span>
        </p>
        <p className="fig-note" aria-live="polite">{htmlSub(`통류율 k = ${k.toFixed(2)}이면 V_o = ${chopperGain(kind, k).toFixed(2)}V_i다.`)}</p>
      </div>
    </>
  );
}

/** 스위치를 켜 두는 몫만 바꿔도 직류의 평균 전압이 낮아지거나(강압) 높아지고(승압), 코일 전류는 끊기지 않고 오르내린다는 것을 알게 된다 */
export default function Chopper() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [kind, setKind] = useState<ChopperKind>('down');
  const [k, setK] = useState(0.5);
  return (
    <FigFrame title="초퍼의 스위치와 출력" host={host}>
      {() => (
        <div className="fig-body">
          <Run clock={clock} kind={kind} k={k} />
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 200)}%`} label="시간" />
          <Slider label="통류율 k" min={0.2} max={0.75} step={0.05} value={k} onChange={setK} format={(v) => v.toFixed(2)} />
          <Seg label="회로" options={[{ value: 'down', label: '강압' }, { value: 'up', label: '승압' }]} value={kind} onChange={setKind} />
          <p className="fig-note">{htmlSub('이상적인 소자와 큰 콘덴서의 모형이다. T_s·R/L = 0.6으로 두고, 전류는 k마다 평균을 1로 맞추었다.')}</p>
        </div>
      )}
    </FigFrame>
  );
}
