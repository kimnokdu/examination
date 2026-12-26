import { useRef, useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Txt, Wire } from '../../../visuals/common/symbols';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { FigFrame } from '../../FigFrame';
import { current, density, upTo, type Shape } from './spread.math';

const OPTIONS = [{ value: 'end', label: '끝 집중' }, { value: 'even', label: '고름' }, { value: 'near', label: '앞 많음' }, { value: 'far', label: '뒤 많음' }] as const;
const PART = 24;
const [X0, X1] = [34, 326];
const px = (x: number) => X0 + x * (X1 - X0);
const plot = makeScale({ x0: X0, x1: X1, y0: 112, y1: 190 }, [0, 1], [0, 1]);
const two = (v: number) => v.toFixed(3);

/** 부하가 퍼져 있으면 뒤로 갈수록 전류가 줄어, 강하와 손실이 끝에 모인 때보다 작다 */
export default function LoadSpread() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(4, host);
  const t = useTime(clock);
  const [shape, setShape] = useState<Shape>('even');
  const [at, setAt] = useState(50);
  const x = at / 100;
  const { drop, loss } = upTo(shape, x);
  const all = upTo(shape, 1);
  return (
    <FigFrame title="부하가 선로에 퍼져 있으면" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 218" role="img" aria-label="송전단에서 뻗은 선로에 부하가 붙어 있고, 아래는 자리마다 흐르는 전류의 그래프">
            <Wire pts={[[X0, 34], [X1, 34]]} width={2} />
            <Txt x={X0} y={20} anchor="start">송전단</Txt>
            <Txt x={X1} y={20} anchor="end">끝</Txt>
            {Array.from({ length: PART }, (_, k) => {
              const a = k / PART;
              const i = current(shape, a + 0.5 / PART);
              // 전류가 클수록 점이 빨리 간다
              return <Flow key={k} d={`M${px(a)} 34L${px(a + 1 / PART)} 34`} at={t * 40 * i} gap={12} r={2} />;
            })}
            {shape === 'end'
              ? <Arrow x1={X1} y1={38} x2={X1} y2={78} color="var(--flow)" width={4} />
              : Array.from({ length: 10 }, (_, k) => {
                const a = (k + 0.5) / 10;
                return <Arrow key={k} x1={px(a)} y1={38} x2={px(a)} y2={38 + 20 * density(shape, a)} color="var(--flow)" head={6} />;
              })}
            <Txt x={180} y={20} color="var(--flow)">화살표: 부하의 분포</Txt>
            <path d={`${plot.path((v) => current(shape, v))}L${X1} 190L${X0} 190Z`} fill="var(--flow)" fillOpacity={0.12} stroke="none" />
            {x > 0 && <path d={`${plot.path((v) => current(shape, v), 0, x)}L${px(x)} 190L${X0} 190Z`} fill="var(--flow)" fillOpacity={0.25} stroke="none" />}
            <path d={plot.path((v) => current(shape, v))} fill="none" stroke="var(--flow)" strokeWidth={2.2} />
            <path d={`M${X0} 110V190H${X1}`} fill="none" stroke="var(--muted)" />
            <Txt x={X0 + 6} y={108} anchor="start" color="var(--flow)">선로의 전류 I(x)</Txt>
            <Txt x={X0 - 5} y={116} anchor="end" color="var(--muted)">1</Txt>
            <Txt x={X0} y={206} color="var(--muted)">0</Txt>
            <Txt x={X1} y={206} color="var(--muted)">1</Txt>
            <Txt x={180} y={214} color="var(--muted)">송전단에서의 거리 x</Txt>
            <line x1={px(x)} y1={112} x2={px(x)} y2={190} stroke="var(--text)" strokeDasharray="3 3" />
            <circle cx={px(x)} cy={34} r={4.5} fill="var(--text)" />
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} label="흐름" format={(q) => `${Math.round(q * 100)}%`} />
            <Seg label="부하의 분포" options={OPTIONS} value={shape} onChange={setShape} />
            <Slider label="보는 자리 x" min={0} max={100} step={5} value={at} onChange={setAt} format={(v) => (v / 100).toFixed(2)} />
            <p className="fig-note">
              <strong>{`x까지의 강하 ${two(drop)}, 손실 ${two(loss)}`}</strong><br />
              {`끝까지: 강하 ${two(all.drop)}, 손실 ${two(all.loss)}`}<br />
              전류가 모두 끝에 모인 선로의 값을 1로 본다. 진한 넓이가 x까지의 강하다. 화살표는 분포의 모양만, 점의 빠르기는 전류의 크기를 보인다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
