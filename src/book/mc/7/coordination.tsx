import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { LIMIT } from './protect.math';
import { breakerTime, MCCB, MOTOR, motorLimit, relay, START_CURRENT, verdict } from './setting.math';

const lg = Math.log10;
const S = makeScale({ x0: 48, x1: 344, y0: 26, y1: 220 }, [lg(0.7), lg(60)], [-2, 4]);
const NAME = ['0.01', '0.1', '1', '10', '100', '1000', '10000'];

/** 열동계전기의 정정값은 기동전류의 모서리와 전동기가 견디는 곡선 사이에 들어야 한다 */
export default function Coordination() {
  const [set, setSet] = useState(1);
  const [time, setTime] = useState(4);
  const v = verdict(set, time);
  const good = v.rated && v.start && v.guard;
  const why = !v.rated ? '정격전류로 돌기만 해도 동작한다. 정정값이 너무 작다.'
    : !v.start && !v.guard ? '기동하다 떨어지고 전동기도 지키지 못한다.'
      : !v.start ? `기동전류를 ${v.at.toFixed(1)}초밖에 기다리지 않는다. 기동은 ${time}초라 도는 도중에 떨어진다.`
        : !v.guard ? '계전기보다 전동기가 먼저 한계에 닿는 전류가 있다. 정정값이 너무 크다.'
          : `기동은 지나가고(${v.at.toFixed(1)}초까지 기다린다), 전동기의 한계보다 먼저 동작한다.`;
  return (
    <FigFrame title="열동계전기를 어디에 맞출까">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 254" role="img" aria-label="전류와 시간의 로그 그래프에 그린 기동전류, 열동계전기, 전동기의 한계, 차단기의 곡선">
            <Axes s={S} xTicks={[1, 2, 6, 10, 25, 50].map(lg)} yTicks={[-2, -1, 0, 1, 2, 3, 4]} fmtX={(x) => String(Math.round(10 ** x))} fmtY={(y) => NAME[y + 2]} xLabel="전류(전동기 정격의 배수)" yLabel="시간(초)" />
            <path d={`M${S.x(lg(START_CURRENT))} ${S.y(-2)}L${S.x(lg(START_CURRENT))} ${S.y(lg(time))}L${S.x(0)} ${S.y(lg(time))}L${S.x(0)} ${S.y(4)}`} fill="none" stroke="var(--text)" strokeWidth={2.2} />
            <path d={S.path((x) => lg(motorLimit(10 ** x)), lg(MOTOR.limit) + 1e-4, lg(MCCB.instant), 300)} fill="none" stroke="var(--force)" strokeWidth={2.4} strokeDasharray="7 4" />
            <path d={S.path((x) => lg(relay(10 ** x, set)), lg(LIMIT * set) + 1e-4, lg(60), 300)} fill="none" stroke="var(--ph-a)" strokeWidth={2.8} />
            <path d={`${S.path((x) => lg(breakerTime(10 ** x)), lg(LIMIT * MCCB.rated) + 1e-4, lg(MCCB.instant) - 1e-6, 300)}L${S.x(lg(MCCB.instant))} ${S.y(lg(MCCB.time))}L${S.x(lg(60))} ${S.y(lg(MCCB.time))}`} fill="none" stroke="var(--accent)" strokeWidth={2.2} />
          </svg>
          <p className="legend-row">
            <span><i style={{ background: 'var(--text)' }} />기동과 운전</span>
            <span><i style={{ background: 'var(--ph-a)' }} />열동계전기</span>
            <span><i style={{ background: 'var(--force)' }} />전동기의 한계(파선)</span>
            <span><i style={{ background: 'var(--accent)' }} />차단기</span>
          </p>
          <Slider label="정정값" min={0.7} max={1.5} step={0.05} value={set} onChange={setSet} format={(x) => `${x.toFixed(2)}배`} />
          <Seg label="기동 시간" options={[{ value: 4, label: '기동 4초' }, { value: 8, label: '기동 8초' }]} value={time} onChange={setTime} />
          <p className="fig-note" aria-live="polite" style={{ minHeight: '4.8em' }}><strong style={{ color: good ? 'var(--ok)' : 'var(--bad)' }}>{good ? '알맞다. ' : '맞지 않다. '}</strong>{why}</p>
          <p className="fig-note">식어 있을 때의 한 가지 보기다. 기동전류는 기동이 끝날 때까지 6배로 두었다.</p>
        </div>
      )}
    </FigFrame>
  );
}
