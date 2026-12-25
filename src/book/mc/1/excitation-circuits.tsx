import { useRef, useState } from 'react';
import { RichText } from '../../../components/RichText';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Nodes, Round, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';

type Kind = 'separate' | 'shunt' | 'series' | 'compound';
/** 부하전류 20 A, 분권 계자전류 2 A 인 기계 */
const [LOAD, FIELD] = [20, 2];
const TEXT: Record<Kind, string> = {
  separate: '**타여자**: 계자를 다른 직류전원에 잇는다. 전기자 전류는 모두 부하로 간다. $I_a=I$',
  shunt: '**분권**: 계자가 전기자, 부하와 **병렬**이다. 전기자 전류가 부하와 계자로 갈린다. $I_a=I+I_f$',
  series: '**직권**: 계자가 전기자, 부하와 **직렬**이다. 한 줄이므로 세 전류가 같다. $I_a=I=I_f$',
  compound: '**복권**: 분권계자와 직권계자를 함께 둔다. 그림은 분권계자를 전기자 바로 곁에 이은 **내분권**이다. $I_a=I+I_f$',
};
const [T, B, GX, FX, LX] = [44, 172, 66, 172, 304];

/** 전류의 방향을 나타내는 화살촉 */
const Tip = ({ x, y, rot }: { x: number; y: number; rot: number }) => <g transform={`translate(${x} ${y}) rotate(${rot})`}><path d="M7 0L-5 -6L-5 6Z" fill="var(--flow)" /></g>;

function Circuit({ kind, clock }: { kind: Kind; clock: Clock }) {
  useTime(clock);
  const shunt = kind === 'shunt' || kind === 'compound';
  const series = kind === 'series' || kind === 'compound';
  const Ia = LOAD + (shunt ? FIELD : 0);
  // 점의 빠르기는 전류에 비례한다
  const at = (i: number) => clock.t * i * 2.2;
  const SX = 206;
  return (
    <svg className="viz-svg" viewBox="0 0 360 200" role="img" aria-label="여자 방식에 따른 직류발전기의 접속">
      <Wire pts={[[GX, 94], [GX, T], [series ? SX : LX, T]]} />
      {series && <Wire pts={[[SX + 56, T], [LX, T]]} />}
      <Wire pts={[[LX, T], [LX, 80]]} />
      <Wire pts={[[LX, 136], [LX, B], [GX, B], [GX, 122]]} />
      <Sym kind="Z" x={LX} y={80} rot={90} len={56} />
      <Round x={GX} y={108} mark="G" />
      <Txt x={LX - 14} y={112} anchor="end">부하</Txt>
      {series && <Sym kind="L" x={SX} y={T} len={56} color="var(--ph-b)" label="직권계자" ly={T + 24} />}
      {shunt && <><Wire pts={[[FX, T], [FX, 80]]} /><Wire pts={[[FX, 136], [FX, B]]} /><Sym kind="L" x={FX} y={80} rot={90} len={56} color="var(--ph-b)" label="분권계자" lx={FX - 12} anchor="end" /><Nodes at={[[FX, T], [FX, B]]} /></>}
      {kind === 'separate' && <><Wire pts={[[FX, 80], [FX, 68], [232, 68], [232, 80]]} /><Wire pts={[[FX, 136], [FX, 148], [232, 148], [232, 136]]} /><Sym kind="L" x={FX} y={80} rot={90} len={56} color="var(--ph-b)" label="계자" lx={FX - 12} anchor="end" /><Sym kind="E" x={232} y={80} rot={90} len={56} /></>}
      <Flow d={`M${GX} 92V${T}H${shunt ? FX : LX}`} at={at(Ia)} />
      <Flow d={shunt ? `M${FX} ${T}H${LX}V${B}H${FX}` : `M${LX} ${T}V${B}H${GX}V124`} at={at(LOAD)} />
      {shunt && <><Flow d={`M${FX} ${T}V${B}`} at={at(FIELD)} /><Flow d={`M${FX} ${B}H${GX}V124`} at={at(Ia)} /></>}
      {kind === 'separate' && <Flow d={`M232 80V68H${FX}V148H232V136`} at={at(FIELD)} />}
      <Tip x={120} y={T} rot={0} /><Tip x={LX} y={64} rot={90} /><Tip x={120} y={B} rot={180} />
      {shunt && <Tip x={FX} y={66} rot={90} />}
      {kind === 'separate' && <Tip x={202} y={68} rot={180} />}
      <g fontSize="12">
        <Txt x={GX + 6} y={26} anchor="start" color="var(--flow)">{`I_a = ${Ia} A`}</Txt>
        <Txt x={LX + 36} y={26} anchor="end" color="var(--flow)">{`I = ${LOAD} A`}</Txt>
        {kind === 'separate' && <Txt x={200} y={164} color="var(--flow)">{`I_f = ${FIELD} A`}</Txt>}
        {shunt && <Txt x={FX + 14} y={164} anchor="start" color="var(--flow)">{`I_f = ${FIELD} A`}</Txt>}
      </g>
    </svg>
  );
}

/** 계자를 어디에 잇느냐가 전기자 전류와 부하전류의 관계를 정한다 */
export default function ExcitationCircuits() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [kind, setKind] = useState<Kind>('separate');
  return (
    <FigFrame title="계자를 잇는 네 가지 방법" host={host}>
      {() => (
        <div className="fig-body">
          <Seg label="여자 방식" options={[{ value: 'separate', label: '타여자' }, { value: 'shunt', label: '분권' }, { value: 'series', label: '직권' }, { value: 'compound', label: '복권' }]} value={kind} onChange={setKind} />
          <Circuit kind={kind} clock={clock} />
          <TimeBar clock={clock} format={(q) => `${(q * 8).toFixed(1)}초`} label="시간" />
          <p className="fig-note"><RichText text={TEXT[kind]} /> (점의 빠르기는 전류에 비례한다.)</p>
        </div>
      )}
    </FigFrame>
  );
}
