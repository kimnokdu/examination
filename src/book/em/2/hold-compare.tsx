import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { apart, ledger, type Hold } from './energy.math';

const HOLDS = [{ value: 'Q', label: '전원을 뗌 (Q 일정)' }, { value: 'V', label: '전원을 이음 (V 일정)' }] as const;
const num = (v: number) => String(Number(v.toFixed(2)));

/** 같은 판을 벌려도 전하를 지키느냐 전압을 지키느냐에 따라 에너지는 늘기도 줄기도 한다 */
export default function HoldCompare() {
  const [hold, setHold] = useState<Hold>('Q');
  const [k, setK] = useState(2);
  const v = apart(k, hold);
  const l = ledger(k, hold);
  const moved = num(l.hand);
  const s = makeScale({ x0: 34, x1: 344, y0: 24, y1: 164 }, [1, 3], [0, 3]);
  const same = hold === 'Q';
  return (
    <FigFrame title="전하 일정과 전압 일정">
      {() => (
        <div className="fig-body">
          <Seg label="전원" options={HOLDS} value={hold} onChange={setHold} />
          <svg className="viz-svg" viewBox="0 0 360 260" role="img" aria-label="간격에 따른 저장 에너지와 힘의 그래프, 그리고 그때의 네 가지 값">
            <Axes s={s} xTicks={[1, 1.5, 2, 2.5, 3]} yTicks={[0, 1, 2, 3]} xLabel="간격(처음의 배)" yLabel="처음의 배" />
            <path d={s.path((x) => apart(x, hold).W)} fill="none" stroke="var(--accent)" strokeWidth={2.6} />
            <path d={s.path((x) => apart(x, hold).F)} fill="none" stroke="var(--force)" strokeWidth={2.6} strokeDasharray="6 4" />
            <circle cx={s.x(k)} cy={s.y(v.W)} r={5} fill="var(--accent)" />
            <circle cx={s.x(k)} cy={s.y(v.F)} r={5} fill="var(--force)" />
            <g fontSize="13">
              <text x={200} y={18} fill="var(--accent)">{`에너지 ${num(v.W)}배`}</text>
              <text x={356} y={18} textAnchor="end" fill="var(--force)">{`힘 ${num(v.F)}배`}</text>
              {([['정전용량 C', v.C], ['전하 Q', v.Q], ['전압 V', v.V], ['전계 E', v.E]] as const).map(([name, x], i) => (
                <g key={name} fill="var(--text)">
                  <text x={i % 2 ? 196 : 24} y={222 + 22 * Math.floor(i / 2)}>{name}</text>
                  <text x={i % 2 ? 336 : 164} y={222 + 22 * Math.floor(i / 2)} textAnchor="end">{`${num(x)}배`}</text>
                </g>
              ))}
            </g>
          </svg>
          <Slider label="간격" min={1} max={3} step={0.1} value={k} onChange={setK} format={(x) => `${x.toFixed(1)}배`} />
          <p className="fig-note">
            실선은 저장 에너지, 끊긴 선은 힘이다. 처음 에너지를 1로 보면{' '}
            {k === 1 ? '아직 벌리지 않아 오간 에너지가 없다.'
              : same ? `저장 에너지의 증가와 손이 한 일이 똑같이 ${moved}이다.`
                : `손이 한 일도, 저장 에너지가 줄어든 것도 ${moved}이다. 이 두 몫이 모두 전원으로 돌아갔다.`}
          </p>
        </div>
      )}
    </FigFrame>
  );
}
