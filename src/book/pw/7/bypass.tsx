import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import type { Clock } from '../../../motion/clock';
import { useClock, useTime } from '../../../motion/useClock';
import { Flow } from '../../../motion/Flow';
import { Sym, Txt, Wire, Nodes } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { after, state } from './bypass.math';

const STEPS = [
  { title: '평소', text: '전류는 DS1, 차단기, DS2를 지난다. 바이패스 단로기 BS는 열려 있다. 이제 차단기를 점검하려 한다.', p: { k: 0 } },
  { title: '바이패스를 넣는다', text: 'BS의 양 끝은 차단기를 거쳐 이미 이어져 전압 차가 거의 없다. 그래서 단로기로 넣어도 된다. 전류가 두 길로 갈린다.', p: { k: 1 } },
  { title: '차단기를 연다', text: '전류는 바이패스로 모두 옮겨 간다. 부하는 정전되지 않는다. 바이패스에는 이 동안 차단기의 보호가 없다.', p: { k: 2 } },
  { title: '부하 쪽 DS2를 연다', text: '차단기가 열려 있어 DS2에는 전류가 없다. 절차를 맞추려고 부하 쪽부터 연다.', p: { k: 3 } },
  { title: '전원 쪽 DS1을 연다', text: '차단기의 양쪽이 전원에서 떨어졌다. 검전하고 접지한 뒤 점검한다.', p: { k: 4 } },
  { title: '되돌리기', text: '접지를 푼 뒤 DS1, DS2의 차례로 넣는다. 차단기가 열려 있으니 전류가 흐르지 않는다.', p: { k: 6 } },
  { title: '차단기를 넣고 BS를 연다', text: '차단기를 넣으면 다시 두 길이 된다. 그 뒤 BS를 열면 전류는 차단기 길로 옮겨 가고 처음 상태가 된다.', p: { k: 8 } },
];

const Y = 118;
const TOP = 44;

function Dots({ clock, d }: { clock: Clock; d: string }) {
  useTime(clock);
  return <Flow d={d} at={clock.phase * 90} r={3.2} />;
}

/** 바이패스를 먼저 넣고 차단기를 열면 부하를 정전시키지 않고 차단기를 뗄 수 있다 */
export default function Bypass() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(2, host);
  const { p, guide } = useGuided(STEPS);
  const s = after(p.k);
  const st = state(s);
  const live = (on: boolean) => ({ color: on ? 'var(--text)' : 'var(--muted)', dash: on ? undefined : '5 4', width: on ? 2.2 : 1.4 });
  const sw = (x: number, y: number, closed: boolean, label: string, hot: boolean) => (
    <Sym kind={closed ? 'ON' : 'S'} x={x} y={y} len={44} color={hot ? 'var(--text)' : 'var(--muted)'} label={`${label} ${closed ? '닫힘' : '열림'}`} ly={y + 24} />
  );
  return (
    <FigFrame title="바이패스로 차단기를 떼어 내기" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 170" role="img" aria-label={`바이패스가 있는 차단기 회로. 차단기 ${s.cb ? '닫힘' : '열림'}, 바이패스 ${s.by ? '닫힘' : '열림'}`}>
            <line x1={20} y1={28} x2={20} y2={150} stroke="var(--text)" strokeWidth={5} />
            <Txt x={20} y={164}>모선</Txt>
            <Wire pts={[[22, Y], [52, Y]]} {...live(true)} />
            {sw(52, Y, s.ds1, 'DS1', true)}
            <Wire pts={[[96, Y], [143, Y]]} {...live(st.live.A)} />
            {/* 차단기는 채운 네모가 닫힘, 빈 네모가 열림이다. 전류의 구슬은 뒤에 그려 네모 위로 지나간다 */}
            <Wire pts={[[143, Y], [150, Y]]} {...live(st.live.A)} />
            <Wire pts={[[180, Y], [187, Y]]} {...live(st.live.B)} />
            <rect x={150} y={Y - 14} width={30} height={24} rx={4} fill={s.cb ? 'var(--text)' : 'var(--surface)'} stroke={st.live.A || st.live.B ? 'var(--text)' : 'var(--muted)'} strokeWidth={2} />
            <Txt x={165} y={Y + 24} color={st.live.A || st.live.B ? 'var(--text)' : 'var(--muted)'}>{`CB ${s.cb ? '닫힘' : '열림'}`}</Txt>
            <Wire pts={[[187, Y], [234, Y]]} {...live(st.live.B)} />
            {sw(234, Y, s.ds2, 'DS2', st.live.B || st.live.L)}
            <Wire pts={[[278, Y], [318, Y]]} {...live(st.live.L)} />
            <Wire pts={[[36, Y], [36, TOP], [143, TOP]]} {...live(true)} />
            {sw(143, TOP, s.by, 'BS', true)}
            <Wire pts={[[187, TOP], [300, TOP], [300, Y]]} {...live(st.live.L)} />
            <Nodes at={[[36, Y], [300, Y]]} />
            <rect x={318} y={Y - 16} width={30} height={32} rx={4} fill="none" stroke="var(--text)" strokeWidth={1.6} />
            <Txt x={333} y={Y + 32}>부하</Txt>
            {st.main && <Dots clock={clock} d={`M22 ${Y}L318 ${Y}`} />}
            {st.bypass && <Dots clock={clock} d={`M36 ${Y}L36 ${TOP}L300 ${TOP}L300 ${Y}L318 ${Y}`} />}
          </svg>
          <div className="fig-body">
            <p className="legend-row">
              <span><i style={{ background: 'var(--flow)' }} />전류</span>
              <span><i style={{ background: 'var(--text)' }} />전압이 걸린 선</span>
              <span><i className="dash" style={{ background: 'var(--muted)' }} />전압이 없는 선</span>
            </p>
            <TimeBar clock={clock} format={(q) => `${(q * 2).toFixed(1)}초`} />
            <Guide {...guide} />
          </div>
        </>
      )}
    </FigFrame>
  );
}
