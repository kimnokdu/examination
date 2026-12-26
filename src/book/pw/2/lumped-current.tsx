import { useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { Ground, Sym, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { lineCurrent, PARTS, shunts, type Model } from './two-port.math';

const [X0, X1, TOP, GND] = [34, 326, 26, 92];
const px = (at: number) => X0 + at * (X1 - X0);
const [GY0, GY1] = [30, 116];
const gy = (v: number) => GY1 - v * (GY1 - GY0);

function Circuit({ clock, model }: { clock: Clock; model: Model }) {
  useTime(clock);
  const swing = 9 * Math.sin(clock.phase * 2 * Math.PI);
  const list = shunts(model);
  // 콘덴서가 놓인 자리에서 직렬 전선을 토막으로 나눈다
  const cuts = [0, ...list.map((c) => c.at), 1];
  const pct = (v: number) => Math.round(v * 100);
  return (
    <svg className="viz-svg" viewBox="0 0 360 120" role="img" aria-label="무부하 선로의 콘덴서를 지나 흐르는 충전전류">
      <Wire pts={[[X0 - 14, TOP], [X1 + 14, TOP]]} />
      <Wire pts={[[X0 - 14, GND], [X1 + 14, GND]]} />
      <Ground x={180} y={GND} />
      {cuts.slice(1).map((b, i) => {
        const a = cuts[i];
        const now = i === 0 ? 1 : lineCurrent(model, a);
        const from = i === 0 ? X0 - 14 : px(a);
        const to = i === cuts.length - 2 ? X1 + 14 : px(b);
        return to - from > 6 && now > 0.001 && <Flow key={i} d={`M${from} ${TOP}H${to}`} at={swing * now} gap={11} r={2.4} />;
      })}
      {list.map((c) => (
        <g key={c.at}>
          <Sym kind="C" x={px(c.at)} y={TOP} rot={90} len={GND - TOP} />
          <Flow d={`M${px(c.at)} ${TOP}V${GND}`} at={swing * c.share} gap={11} r={2.4} />
          {model !== 'real' && <text x={px(c.at) + (c.at === 1 ? -16 : 16)} y={66} fontSize="13" textAnchor={c.at === 1 ? 'end' : 'start'} fill="var(--flow)">{`${pct(c.share)}%`}</text>}
        </g>
      ))}
      <text x={X0 - 14} y={16} fontSize="12" fill="var(--text)">송전단</text>
      <text x={X1 + 14} y={16} fontSize="12" textAnchor="end" fill="var(--text)">수전단(열림)</text>
      {model === 'real' && <text x={180} y={16} fontSize="12" textAnchor="middle" fill="var(--muted)">{`${PARTS}토막으로 나타냄`}</text>}
    </svg>
  );
}

/** T회로와 π회로는 선로에 고르게 퍼진 정전용량을 한 곳이나 두 곳에 몰아 놓은 것이라, 직렬 리액턴스를 지나는 충전전류가 평균으로는 같고 자리마다는 다르다 */
export default function LumpedCurrent() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(3, host);
  const [model, setModel] = useState<Model>('real');
  const steps = model === 'real'
    ? Array.from({ length: PARTS + 1 }, (_, i) => ({ a: i === 0 ? 0 : (i - 0.5) / PARTS, b: i === PARTS ? 1 : (i + 0.5) / PARTS, v: 1 - i / PARTS }))
    : model === 'pi' ? [{ a: 0, b: 1, v: 0.5 }] : [{ a: 0, b: 0.5, v: 1 }, { a: 0.5, b: 1, v: 0 }];
  const d = steps.map((s, i) => `${i ? 'L' : 'M'}${px(s.a).toFixed(1)} ${gy(s.v)}H${px(s.b).toFixed(1)}`).join('');
  return (
    <FigFrame title="충전전류는 어디를 지나나" host={host}>
      {() => (
        <>
          <Circuit clock={clock} model={model} />
          <svg className="viz-svg" viewBox="0 0 360 150" role="img" aria-label="거리에 따른 직렬 전류의 크기">
            <path d={`M${X0} ${GY0 - 6}V${GY1}H${X1}`} fill="none" stroke="var(--muted)" />
            <line x1={X0} y1={gy(1)} x2={X1} y2={gy(0)} stroke="var(--muted)" strokeWidth={1.6} strokeDasharray="5 4" />
            <path d={d} fill="none" stroke="var(--flow)" strokeWidth={2.6} />
            <text x={X0 - 5} y={gy(1) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">100</text>
            <text x={X0 - 5} y={gy(0.5) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">50</text>
            <text x={X0 - 5} y={gy(0) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">0</text>
            <text x={X0} y={15} fontSize="12" fill="var(--text)">전선을 따라 흐르는 충전전류 [%]</text>
            <text x={X0} y={134} fontSize="11" fill="var(--muted)">송전단</text>
            <text x={X1} y={134} fontSize="11" textAnchor="end" fill="var(--muted)">수전단</text>
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
            <Seg label="회로" options={[{ value: 'real', label: '고르게 퍼짐' }, { value: 'pi', label: 'π회로' }, { value: 't', label: 'T회로' }]} value={model} onChange={(v) => setModel(v as Model)} />
            <p className="fig-note">
              {model === 'real' && '콘덴서를 지날 때마다 전류가 조금씩 빠져나간다. 점선은 끝없이 잘게 나눈 선로다.'}
              {model === 'pi' && '절반은 송전단에서 곧바로 땅으로 가고, 절반만 선로 전체를 지난다.'}
              {model === 't' && '충전전류 모두가 선로의 앞 절반을 지나 한가운데에서 땅으로 간다.'}
              {' 점이 흔들리는 폭이 전류의 크기다. 선로를 따라 전압이 거의 같다고 본 어림이다.'}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
