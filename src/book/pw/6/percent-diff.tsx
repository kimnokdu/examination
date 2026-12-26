import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Flow } from '../../../motion/Flow';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { diffAt, MIN_PICK, SLOPE } from './protect.math';

const PERIOD = 6;
const PLACES = [{ value: true, label: '안쪽 고장' }, { value: false, label: '바깥 고장' }];
const S = makeScale({ x0: 40, x1: 346, y0: 24, y1: 126 }, [0, 10], [0, 10]);
const r2 = (v: number) => Math.round(v * 100) / 100;

function Drawing({ clock, through, err, inside }: { clock: Clock; through: number; err: number; inside: boolean }) {
  useTime(clock);
  const d = diffAt(clock.phase, through, err / 100, inside, 'ratio');
  // 화면의 수는 반올림한 값끼리 셈이 맞게 한다
  const i1 = r2(d.shown.i1);
  const i2 = r2(d.shown.i2);
  const id = r2(Math.abs(i1 - i2));
  const at = clock.phase * PERIOD * 40;
  const line = (p: string, width = 1.5) => <path d={p} fill="none" stroke="var(--text)" strokeWidth={width} />;
  const flow = (p: string, size: number) => size > 0 && <Flow d={p} at={at} r={2.8} />;
  const Y = 34;
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 170" role="img" aria-label="전원, 차단기, 변류기, 변압기와 비율차동 계전기">
        {line(`M10 ${Y} H350`)}
        {flow(`M10 ${Y} H${inside ? 180 : 318}`, i1)}
        {[34, 310].map((x) => <rect key={x} x={x - 8} y={Y - 8} width={16} height={16} fill={d.open ? 'var(--surface)' : 'var(--text)'} stroke="var(--text)" strokeWidth={2} />)}
        {[166, 194].map((x) => <circle key={x} cx={x} cy={Y} r={20} fill="none" stroke="var(--text)" strokeWidth={1.8} />)}
        {[84, 276].map((x) => <circle key={x} cx={x} cy={Y} r={9} fill="none" stroke="var(--text)" strokeWidth={1.8} />)}
        <text x={34} y={14} fontSize="12" textAnchor="middle">{d.open ? '열림' : 'CB'}</text>
        <text x={310} y={14} fontSize="12" textAnchor="middle">{d.open ? '열림' : 'CB'}</text>
        <text x={84} y={14} fontSize="12" textAnchor="middle">CT</text>
        <text x={276} y={14} fontSize="12" textAnchor="middle">CT</text>
        <path d={inside ? 'M184 8 L172 32 H183 L174 58' : 'M342 8 L330 32 H341 L332 58'} fill="none" stroke="var(--bad)" strokeWidth={2.6} />
        {line('M84 43 V96 H276 V43')}
        {line('M180 96 V126', d.trip ? 3 : 1.5)}
        {flow('M84 43 V96 H180', i1)}
        {flow(inside ? 'M276 43 V96 H180' : 'M180 96 H276 V43', i2)}
        {flow('M180 96 V126', id)}
        <rect x={118} y={126} width={124} height={34} rx={4} fill="var(--surface)" stroke={d.trip ? 'var(--warn)' : 'var(--text)'} strokeWidth={d.trip ? 3.5 : 1.6} />
        <text x={180} y={148} fontSize="12" textAnchor="middle">{d.trip ? '계전기 동작' : '계전기 부동작'}</text>
        <text x={132} y={86} fontSize="12" textAnchor="middle" fill="var(--flow)">{svgSub(`i_1 = ${i1}`)}</text>
        <text x={230} y={86} fontSize="12" textAnchor="middle" fill="var(--flow)">{svgSub(`i_2 = ${i2}`)}</text>
        <text x={190} y={116} fontSize="12" fill="var(--flow)">{svgSub(`I_d = ${id}`)}</text>
      </svg>
      <svg className="viz-svg" viewBox="0 0 360 160" role="img" aria-label="가로축은 억제전류, 세로축은 차전류인 동작 영역 그래프">
        <Axes s={S} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 2, 4, 6, 8, 10]} xLabel="억제전류" yLabel="차전류" />
        <path d={S.path((x) => Math.max(MIN_PICK, SLOPE * x), 0, 10, 200)} fill="none" stroke="var(--text)" strokeWidth={2.4} />
        <line x1={S.x(0)} y1={S.y(MIN_PICK)} x2={S.x(10)} y2={S.y(MIN_PICK)} stroke="var(--muted)" strokeDasharray="4 3" />
        <text x={S.x(6.6)} y={S.y(8)} fontSize="12">동작 영역</text>
        <text x={S.x(10) - 4} y={S.y(4.1)} fontSize="12" textAnchor="end">30 % 선</text>
        <circle cx={S.x(d.open ? 0 : d.ir)} cy={S.y(d.open ? 0 : d.id)} r={5} fill="var(--flow)" />
      </svg>
      <p className="fig-note" style={{ minHeight: '6.4em' }}>
        {htmlSub(`고장 때 I_d = ${r2(Math.abs(r2(d.i1) - r2(d.i2)))}, 동작에 필요한 값은 ${r2(d.limit)}이다.`)}<br />
        <strong>비율차동: {d.ratio ? '동작' : '부동작'}</strong>. 단순 차동({MIN_PICK}에 고정): {d.plain ? (inside ? '동작.' : '동작해 버린다(오동작).') : '부동작.'}<br />
        {d.open ? '차단기가 열려 전류가 모두 0이 되었다.' : d.trip ? '곧 두 차단기를 연다.' : '차단기는 닫힌 채다.'}
      </p>
    </>
  );
}

/** 비율차동은 통과하는 전류가 클수록 동작에 필요한 차전류도 커져, 바깥 고장의 변류기 오차에 속지 않는다 */
export default function PercentDiff() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const [inside, setInside] = useState(false);
  const [through, setThrough] = useState(8);
  const [err, setErr] = useState(10);
  return (
    <FigFrame title="비율차동 계전" host={host}>
      {() => (
        <>
          <Drawing clock={clock} through={through} err={err} inside={inside} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => (q < 0.5 ? '고장' : '그 뒤')} />
            <Seg label="고장 위치" options={PLACES} value={inside} onChange={setInside} />
            <Slider label="전류 배수" min={0.5} max={10} step={0.5} value={through} onChange={setThrough} format={(v) => `${v}배`} />
            <Slider label="CT 오차" min={0} max={15} step={1} value={err} onChange={setErr} format={(v) => `${v}%`} />
            <p className="fig-note">전류는 정격을 1로 본 값이고, 변압비는 맞춰 두었다. 오차는 오른쪽 CT가 덜 내놓는 몫이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
