import { useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { HBar } from '../../../visuals/common/HBar';
import { Slider } from '../../../visuals/common/Slider';
import { Nodes, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { auto } from './special.math';

const V2 = 3300;
const I2 = 10;
const num = (v: number) => v.toLocaleString('en-US');
const fix = (v: number) => v.toFixed(1);
const SERIES = 'var(--accent)';
const COMMON = 'var(--m-copper)';

function Circuit({ clock, low }: { clock: Clock; low: number }) {
  useTime(clock);
  const x = auto(low, V2, I2);
  // 들어온 전류와 공통 권선의 전류는 보이는 자릿수에서 빼기가 맞게 적는다
  const input = Number(fix(x.input));
  const swing = -Math.cos(clock.phase * 2 * Math.PI) * 14;
  const tap = 44 + 104 * Math.max(0.16, 1 - low / V2);
  const kva = (v: number) => v / 1000;
  return (
    <svg className="viz-svg" viewBox="0 0 360 238" role="img" aria-label="한 권선의 가운데에 낸 탭으로 전압을 넣고 권선 전체에서 꺼내는 회로와, 자기용량과 부하용량의 막대">
      <Wire pts={[[30, tap], [170, tap]]} /><Wire pts={[[30, 160], [300, 160]]} /><Wire pts={[[170, 34], [170, 30], [300, 30], [300, 62]]} /><Wire pts={[[300, 128], [300, 160]]} /><Wire pts={[[170, 150], [170, 160]]} />
      <Sym kind="L" x={170} y={34} rot={90} len={tap - 34} color={SERIES} width={3} />
      <Sym kind="L" x={170} y={tap} rot={90} len={150 - tap} color={COMMON} width={3} />
      <Sym kind="Z" x={300} y={62} rot={90} len={66} />
      <Nodes at={[[170, tap], [170, 160]]} />
      <circle cx={30} cy={tap} r={3.5} fill="var(--surface)" stroke="currentColor" /><circle cx={30} cy={160} r={3.5} fill="var(--surface)" stroke="currentColor" />
      <Flow d={`M34 ${tap}H166`} at={swing * x.input / I2} />
      <Flow d={`M170 ${tap - 4}V30H300V58`} at={swing} />
      <Flow d="M300 132V160H176" at={swing} />
      <Flow d={`M170 ${tap + 4}V156`} at={swing * x.common / I2} />
      <Flow d="M164 160H34" at={swing * x.input / I2} />
      <Txt x={100} y={tap - 10} color="var(--flow)">{`I_1 = ${fix(input)} A`}</Txt>
      <Txt x={240} y={20} color="var(--flow)">{`I_2 = ${fix(I2)} A`}</Txt>
      <Txt x={188} y={(34 + tap) / 2 + 4} anchor="start" color={SERIES}>직렬 권선</Txt>
      <Txt x={188} y={(tap + 150) / 2} anchor="start" color={COMMON}>공통 권선</Txt>
      <Txt x={188} y={(tap + 150) / 2 + 16} anchor="start" color="var(--flow)">{`${fix(input - I2)} A`}</Txt>
      <Txt x={30} y={(tap + 160) / 2 + 4} anchor="start">{`V_1 = ${num(low)} V`}</Txt>
      <Txt x={313} y={90} anchor="start">V_2</Txt><Txt x={313} y={106} anchor="start">{`${num(V2)} V`}</Txt>
      <HBar x={74} y={180} name="자기용량" value={`${kva(x.self).toFixed(2)} kVA`} width={kva(x.self) * 6} color={SERIES} />
      <HBar x={74} y={206} name="부하용량" value={`${kva(x.whole).toFixed(2)} kVA`} width={kva(x.whole) * 6} color="var(--muted)" />
    </svg>
  );
}

/** 두 전압이 가까울수록 권선이 떠맡는 용량은 부하용량보다 훨씬 작다 */
export default function AutoCapacity() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(5, host);
  const [low, setLow] = useState(2970);
  const pct = Math.round((1 - low / V2) * 100);
  return (
    <FigFrame title="단권변압기의 자기용량" host={host}>
      {() => (
        <>
          <Circuit clock={clock} low={low} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
            <Slider label="낮은 쪽 V_1" min={1650} max={3135} step={165} value={low} onChange={setLow} format={(v) => `${num(v)} V`} />
            <p className="fig-note">전압의 차가 높은 쪽의 {pct}%라서 자기용량도 부하용량의 <strong>{pct}%</strong>다. 공통 권선에는 두 전류의 <strong>차</strong>만 흐른다.</p>
            <p className="fig-note">손실과 여자전류는 없다고 보았다. 점의 빠르기는 전류에 비례한다.{low > 2770 ? ' 직렬 권선의 길이는 보이도록 키웠다.' : ''}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
