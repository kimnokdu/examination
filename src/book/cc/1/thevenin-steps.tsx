import { Arrow } from '../../../visuals/common/Arrow';
import { Nodes, Round, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { branches, open, output, rn, voc } from './resistive.math';

const origin = branches(12, 6);
const back = output(2);
const STEPS = [
  { title: '원래 회로', text: '가운데 2 Ω이 부하다. 부하를 바꿀 때마다 이 회로를 다시 풀지 않도록 부하를 뺀 나머지를 줄인다.', read: `A의 전압 ${origin.v} V · 부하 전류 ${origin.load} A` },
  { title: '부하를 뗀다', text: 'A와 B 사이가 열려 부하 전류는 0이다. 전류는 바깥 둘레로만 돈다. 두 전원의 차 6 V를 저항의 합 8 Ω으로 나눈다.', read: `6 V ÷ 8 Ω = ${open.first} A` },
  { title: '개방 전압을 잰다', text: '왼쪽 전원의 전압에서 왼쪽 4 Ω이 떨어뜨린 3 V를 뺀다. 오른쪽에서 재면 6 V에 3 V를 더한 값이다. 이것이 테브난 전압이다.', read: `V_{th} = 12 − 4 × ${open.first} = ${voc} V` },
  { title: '두 전원을 끈다', text: '전압원을 떼고 그 자리를 도선으로 잇는다. 4 Ω 두 개는 그대로 둔다. 부하도 아직 떼어 둔 채다.', read: '12 V와 6 V를 모두 0 V로' },
  { title: '남은 저항을 합친다', text: '두 4 Ω은 모두 한 끝이 A에, 다른 끝이 도선을 따라 B에 닿는다. 세워 그리면 병렬임이 보인다. 합성 저항이 테브난 저항이다.', read: `R_{th} = 4 × 4 ÷ (4 + 4) = ${rn} Ω` },
  { title: '부하를 다시 단다', text: '개방 전압과 합성 저항을 직렬로 잇고 2 Ω을 단다. 전류는 9 V를 4 Ω으로 나눈 값이다. 부하의 전압과 전류가 첫 장면과 같다.', read: `A의 전압 ${back.v} V · 부하 전류 ${back.i} A` },
].map((s, p) => ({ ...s, p: { at: p } }));

const L = 'var(--ph-a)', R = 'var(--ph-b)', LOAD = 'var(--ph-c)', NEW = 'var(--accent)';

/** 부하를 떼고 전원을 끄는 차례를 밟으면 전원 둘과 저항 둘이 전원 하나와 저항 하나로 줄어든다. */
export default function TheveninSteps() {
  const { step, p: { at }, guide } = useGuided(STEPS);
  return <FigFrame title="테브난 회로로 줄이는 차례">
    {() => <>
      <svg className="viz-svg" viewBox="0 0 360 232" role="img" aria-label={`${step.title}. ${step.read}`}>
        {at < 4 && <>
          {[0, 1].map((j) => {
            const x = j ? 318 : 42, color = j ? R : L;
            return <g key={j}>
              <Sym kind="R" x={j ? 180 : 42} y={42} len={138} color={color} label="4 Ω" />
              <Wire pts={[[x, 42], [x, 84]]} />
              {at < 3
                ? <Sym kind="E" x={x} y={84} rot={90} len={58} color={color} label={j ? '6 V' : '12 V'} lx={j ? 293 : 67} anchor={j ? 'end' : 'start'} />
                : <><Wire pts={[[x, 84], [x, 142]]} color={NEW} width={3} /><Txt x={j ? 304 : 56} y={117} anchor={j ? 'end' : 'start'} color={NEW}>도선</Txt></>}
              <Wire pts={[[x, 142], [x, 180], [180, 180]]} />
            </g>;
          })}
          <Nodes at={[[180, 42], [180, 180]]} />
          <Txt x={180} y={24}>A</Txt>
          <Txt x={180} y={200}>B</Txt>
          {at === 0 && <Sym kind="R" x={180} y={42} rot={90} len={138} color={LOAD} label="2 Ω" />}
          {at === 1 && <>
            <Txt x={180} y={115} color={LOAD}>개방</Txt>
            {[0, 1].map((j) => <g key={j}>
              <Arrow x1={j ? 318 : 42} x2={j ? 318 : 42} y1={j ? 150 : 172} y2={j ? 172 : 150} color="var(--flow)" />
              <Txt x={j ? 304 : 56} y={165} anchor={j ? 'end' : 'start'} color="var(--flow)">{open.first + ' A'}</Txt>
            </g>)}
          </>}
          {at === 2 && <>
            <Wire pts={[[180, 42], [180, 97]]} color={NEW} dash="4 3" />
            <Round x={180} y={111} mark="V" label={voc + ' V'} color={NEW} />
            <Wire pts={[[180, 125], [180, 180]]} color={NEW} dash="4 3" />
            <Txt x={194} y={66} color="var(--pole-n)">+</Txt>
            <Txt x={194} y={164} color="var(--pole-s)">−</Txt>
          </>}
        </>}
        {at === 4 && <>
          <Wire pts={[[90, 42], [290, 42]]} />
          <Wire pts={[[90, 180], [290, 180]]} />
          {[90, 180].map((x, j) => <Sym key={x} kind="R" x={x} y={42} rot={90} len={138} color={j ? R : L} label="4 Ω" />)}
          <Nodes at={[[180, 42], [180, 180], [290, 42], [290, 180]]} />
        </>}
        {at === 5 && <>
          <Sym kind="R" x={70} y={42} len={130} color={NEW} label={rn + ' Ω'} />
          <Wire pts={[[200, 42], [290, 42]]} />
          <Wire pts={[[70, 42], [70, 82]]} />
          <Sym kind="E" x={70} y={82} rot={90} len={58} color={NEW} label={voc + ' V'} lx={95} />
          <Wire pts={[[70, 140], [70, 180], [290, 180]]} />
          <Sym kind="R" x={290} y={42} rot={90} len={138} color={LOAD} label="2 Ω" />
          <Nodes at={[[290, 42], [290, 180]]} />
        </>}
        {at > 3 && <>
          <Txt x={290} y={24}>A</Txt>
          <Txt x={290} y={200}>B</Txt>
        </>}
        <Txt x={180} y={223} size={13} color={NEW}>{step.read}</Txt>
      </svg>
      <div className="fig-body">
        <Guide {...guide} />
        <p className="fig-note">긴 판이 +극이다. 둘째 장면의 화살표는 방향만 나타낸다.</p>
      </div>
    </>}
  </FigFrame>;
}
