import { Arrow } from '../../../visuals/common/Arrow';
import { Round, Sym, Txt, Wire, Nodes } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { rlDivider } from './transient.math';

type View = 'before' | 'start' | 'end' | 'tau';
const [E, R1, R2, L] = [18, 3, 6, 0.4];
const START = rlDivider(E, R1, R2, L, 0);
const END = rlDivider(E, R1, R2, L, 1000);

const STEPS: { title: string; text: string; p: { view: View } }[] = [
  { title: '닫기 전', text: '스위치가 열려 있다. 코일에는 전류가 없다. $i_L(0^-)=0$ 이다.', p: { view: 'before' } },
  { title: '닫은 직후', text: '코일 전류는 갑자기 바뀌지 않아 0 그대로다. 그 순간 코일 자리는 **끊어진 곳**이다. 전류 2 A가 $R_1$, $R_2$ 로만 흐른다.', p: { view: 'start' } },
  { title: '오랜 뒤', text: '전류가 더 변하지 않아 코일 전압이 0이다. 코일 자리는 **도선**이다. $R_2$ 는 단락되고 6 A가 코일로 흐른다.', p: { view: 'end' } },
  { title: '빠르기를 정하는 저항', text: '전원을 도선으로 바꾸고 코일 자리에서 들여다본다. $R_1$, $R_2$ 는 병렬이라 2 Ω이다. $\\tau=L/R_{th}=0.2$ s다.', p: { view: 'tau' } },
];

const Now = ({ x1, y1, x2, y2, text, tx, ty }: { x1: number; y1: number; x2: number; y2: number; text: string; tx: number; ty: number }) => (
  <>
    <Arrow x1={x1} y1={y1} x2={x2} y2={y2} color="var(--flow)" />
    <Txt x={tx} y={ty} color="var(--flow)">{text}</Txt>
  </>
);

/** 처음에는 코일을 끊고, 오랜 뒤에는 잇고, 빠르기는 코일에서 본 저항으로 정한다 */
export default function SwitchCircuit() {
  const { p, guide } = useGuided(STEPS);
  const view = p.view;
  const s = view === 'end' ? END : START;
  const flowing = view === 'start' || view === 'end';
  return (
    <FigFrame title="스위치를 넣은 직후와 오랜 뒤">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 190" role="img" aria-label="18 V 전원과 3 Ω, 그 뒤에 6 Ω과 0.4 H 코일이 병렬인 회로">
            {view === 'tau' ? (
              <>
                <Wire pts={[[36, 40], [36, 150]]} />
                <Txt x={44} y={100} anchor="start">도선</Txt>
              </>
            ) : (
              <>
                <Wire pts={[[36, 40], [36, 80]]} />
                <Round x={36} y={96} mark="E" label="18 V" lx={56} ly={100} />
                <Txt x={14} y={88}>+</Txt>
                <Txt x={14} y={114}>−</Txt>
                <Wire pts={[[36, 112], [36, 150]]} />
              </>
            )}
            <Sym kind={view === 'before' ? 'S' : 'ON'} x={36} y={40} len={60} />
            <Sym kind="R" x={96} y={40} len={80} label="R_1 = 3 Ω" />
            <Wire pts={[[176, 40], [272, 40]]} />
            <Sym kind="R" x={200} y={40} rot={90} len={110} label="R_2 = 6 Ω" lx={212} ly={99} />
            {view === 'start' || view === 'tau' ? (
              <>
                <Wire pts={[[272, 40], [272, 66]]} />
                <Wire pts={[[272, 124], [272, 150]]} />
                <circle cx={272} cy={66} r={3.5} fill="var(--surface)" stroke="currentColor" strokeWidth={1.6} />
                <circle cx={272} cy={124} r={3.5} fill="var(--surface)" stroke="currentColor" strokeWidth={1.6} />
                <Txt x={282} y={99} anchor="start">{view === 'tau' ? '여기서 본다' : '끊김'}</Txt>
              </>
            ) : view === 'end' ? (
              <>
                <Wire pts={[[272, 40], [272, 150]]} width={2.6} />
                <Txt x={282} y={99} anchor="start">도선</Txt>
              </>
            ) : <Sym kind="L" x={272} y={40} rot={90} len={110} label="L = 0.4 H" lx={288} ly={99} />}
            <Wire pts={[[272, 150], [36, 150]]} />
            <Nodes at={[[200, 40], [200, 150]]} />
            {flowing && <Now x1={60} y1={22} x2={90} y2={22} text={`${s.i1.toFixed(0)} A`} tx={76} ty={14} />}
            {view === 'start' && <Now x1={186} y1={56} x2={186} y2={88} text="2 A" tx={168} ty={76} />}
            {view === 'end' && <Now x1={288} y1={50} x2={288} y2={80} text="6 A" tx={308} ty={69} />}
            {view === 'tau' && <Txt x={180} y={176}>{`R_{th} = R_1 ∥ R_2 = ${START.rth} Ω`}</Txt>}
            {view === 'before' && <Txt x={180} y={176}>i_L = 0</Txt>}
            {flowing && <Txt x={180} y={176}>{`i_L = ${s.iL.toFixed(0)} A, 코일 전압 ${s.v.toFixed(0)} V`}</Txt>}
          </svg>
          <div className="fig-body">
            <Guide {...guide} />
          </div>
        </>
      )}
    </FigFrame>
  );
}
