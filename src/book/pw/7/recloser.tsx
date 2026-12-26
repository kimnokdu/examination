import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import type { Clock } from '../../../motion/clock';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { COUNT, END, SHOTS, at, spans, type Fault } from './recloser.math';

const KINDS: { value: Fault; label: string }[] = [
  { value: 'passing', label: '분기선 순간고장' },
  { value: 'branch', label: '분기선 영구고장' },
  { value: 'trunk', label: '간선 영구고장' },
];
const Y = 34;
const x = (t: number) => 70 + (t / END) * 278;

function Box({ cx, cy, name, closed }: { cx: number; cy: number; name: string; closed: boolean }) {
  return (
    <g>
      <rect x={cx - 15} y={cy - 13} width={30} height={26} rx={4} fill={closed ? 'var(--text)' : 'var(--surface)'} stroke="var(--text)" strokeWidth={2} />
      <text className="on-fill" x={cx} y={cy + 5} textAnchor="middle" fontSize="13" fill={closed ? 'var(--surface)' : 'var(--text)'}>{name}</text>
    </g>
  );
}

function Picture({ clock, kind }: { clock: Clock; kind: Fault }) {
  useTime(clock);
  const t = clock.phase * END;
  const n = at(kind, t);
  const list = spans(kind);
  // 순간고장은 첫 번째로 끊긴 동안 사라진다
  const there = kind !== 'passing' || n.trips === 0;
  const trunk = n.recloser;
  const branch = n.recloser && n.sectionalizer;
  const line = (live: boolean) => ({ color: live ? 'var(--text)' : 'var(--muted)', dash: live ? undefined : '5 4', width: live ? 2.4 : 1.4 });
  const [fx, fy] = kind === 'trunk' ? [300, Y] : [196, 112];
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 134" role="img" aria-label={`변전소, 리클로저, 섹셔널라이저가 있는 배전선로. 리클로저 ${n.recloser ? '닫힘' : '열림'}, 섹셔널라이저 ${n.sectionalizer ? '닫힘' : '열림'}`}>
        <Wire pts={[[14, Y], [75, Y]]} {...line(true)} />
        <Wire pts={[[105, Y], [346, Y]]} {...line(trunk)} />
        <Wire pts={[[196, Y], [196, 57]]} {...line(trunk)} />
        <Wire pts={[[196, 83], [196, 126]]} {...line(branch)} />
        <Box cx={90} cy={Y} name="R" closed={n.recloser} />
        <Box cx={196} cy={70} name="S" closed={n.sectionalizer} />
        <Txt x={14} y={20} anchor="start">변전소</Txt>
        <Txt x={90} y={66}>리클로저</Txt>
        <Txt x={216} y={75} anchor="start">섹셔널라이저</Txt>
        <Txt x={346} y={20} anchor="end">간선</Txt>
        <Txt x={180} y={126} anchor="end">분기선</Txt>
        {there && <path d={`M${fx + 6} ${fy - 15}L${fx - 5} ${fy + 1}L${fx + 3} ${fy + 1}L${fx - 6} ${fy + 16}`} fill="none" stroke="var(--bad)" strokeWidth={3} strokeLinejoin="round" />}
        {there && <Txt x={fx + 14} y={fy + 14} anchor="start" color="var(--bad)">고장</Txt>}
      </svg>
      <svg className="viz-svg" viewBox="0 0 360 96" role="img" aria-label="시간에 따라 리클로저와 섹셔널라이저가 열리고 닫히는 띠">
        <Txt x={4} y={24} anchor="start">R 닫힘</Txt>
        <Txt x={4} y={56} anchor="start">S 닫힘</Txt>
        {list.map((s) => s.closed && <rect key={s.t0} x={x(s.t0)} y={12} width={x(s.t1) - x(s.t0)} height={16} fill={s.fault ? 'var(--bad)' : 'var(--muted)'} />)}
        {(() => {
          let end = END;
          for (let u = 0; u <= END; u += 0.05) if (!at(kind, u).sectionalizer) { end = u; break; }
          return <rect x={x(0)} y={44} width={x(end) - x(0)} height={16} fill="var(--muted)" />;
        })()}
        <line x1={x(0)} y1={28} x2={x(END)} y2={28} stroke="var(--line)" />
        <line x1={x(0)} y1={60} x2={x(END)} y2={60} stroke="var(--line)" />
        <line x1={x(t)} y1={6} x2={x(t)} y2={68} stroke="var(--text)" strokeWidth={1.5} />
        <Txt x={x(END)} y={86} anchor="end" color="var(--muted)">시간</Txt>
      </svg>
      <div className="fig-body">
        <p className="legend-row">
          <span><i style={{ background: 'var(--bad)' }} />고장전류가 흐름</span>
          <span><i style={{ background: 'var(--muted)' }} />닫힘(평소)</span>
        </p>
        <p className="legend-row">
          <span>R이 끊은 횟수 <output>{n.trips} / {SHOTS}</output></span>
          <span>S의 계수 <output>{n.count} / {COUNT}</output></span>
        </p>
        <p className="fig-note" style={{ minHeight: '4.8em' }}>
          {n.locked ? '리클로저가 열린 채 잠겼다. 간선 고장은 섹셔널라이저의 앞이라 S가 세지 않는다.'
            : !n.sectionalizer ? (n.recloser ? '섹셔널라이저가 분기선을 떼어 냈다. 간선은 다시 송전한다.' : '섹셔널라이저가 전압이 없는 동안 열었다. 다음 재폐로부터 간선은 다시 산다.')
              : n.fault ? '고장전류가 흐른다. 리클로저가 곧 끊는다.'
                : !n.recloser ? '리클로저가 열려 선로에 전압이 없다. 잠시 뒤 다시 넣는다.'
                  : n.trips ? '다시 넣었더니 고장이 없다. 그대로 송전한다.' : '평소의 송전 상태다.'}
        </p>
      </div>
    </>
  );
}

/** 섹셔널라이저는 고장전류를 끊지 않고 리클로저가 끊은 횟수를 세다가 전압이 없는 틈에 고장 구간을 떼어 낸다 */
export default function Recloser() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  const [kind, setKind] = useState<Fault>('branch');
  return (
    <FigFrame title="리클로저와 섹셔널라이저의 협조" host={host}>
      {() => (
        <>
          <Picture clock={clock} kind={kind} />
          <div className="fig-body">
            <Seg label="고장의 자리와 종류" options={KINDS} value={kind} onChange={(k) => { setKind(k); clock.seek(0); }} />
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)}%`} />
            <p className="fig-note">시간의 눈금은 보기 좋게 잡았다. 실제 동작 시간과 횟수는 정정에 따라 다르다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
