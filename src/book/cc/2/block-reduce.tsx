import { Guide, useGuided } from '../../Guide';
import { useEase } from '../../../motion/useEase';
import { htmlSub } from '../../../visuals/common/sub';
import { Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { reduced, SAMPLE } from './blocks.math';
import { Block, Signal, Sum, Takeoff } from './parts/diagram';

const VALUES = reduced(SAMPLE);
const STEPS = [
  { title: '겹친 고리', text: '위의 궤환선과 아래의 궤환선이 서로 엇갈린다. 어느 쪽도 다른 쪽 안에 들어 있지 않아 바로 합칠 수 없다.', p: { at: 0 } },
  { title: '인출점을 뒤로', text: '$H_1$ 의 인출점을 $G_3$ 뒤로 옮긴다. 이제 $G_3$ 배가 된 신호를 뽑으므로 $\\dfrac{1}{G_3}$ 을 곱해 되돌린다.', p: { at: 1 } },
  { title: '안쪽 궤환', text: '아래 고리가 통째로 안에 들어왔다. $G_2G_3$ 과 $H_2$ 의 부궤환을 한 블록으로 합친다.', p: { at: 2 } },
  { title: '직렬', text: '차례로 놓인 두 블록은 곱한다. 남은 것은 궤환 하나다.', p: { at: 3 } },
  { title: '마지막 궤환', text: '$\\dfrac{G}{1+GH}$ 를 한 번 더 쓰면 블록 하나가 된다. 분모에 두 고리가 $G_1G_2H_1$, $G_2G_3H_2$ 로 남는다.', p: { at: 4 } },
];
const Y = 74;

/** 엇갈린 두 고리는 인출점을 옮겨 하나를 안으로 넣으면 안쪽부터 차례로 한 블록이 된다는 것을 알게 된다 */
export default function BlockReduce() {
  const { p, guide } = useGuided(STEPS);
  const { at } = p;
  const [tap] = useEase([at === 0 ? 219 : 306], 0.9);
  const single = at >= 3;
  return (
    <FigFrame title="블록선도 줄이기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 156" role="img" aria-label={`블록선도를 줄이는 ${at + 1}번째 장면. ${STEPS[at].title}`}>
            {at < 4 ? (
              <>
                <Signal pts={[[8, Y], [34, Y]]} />
                <Sum x={43} y={Y} />
                <Txt x={20} y={Y - 6}>R</Txt>
                <Signal pts={[[314, Y], [352, Y]]} />
                <Txt x={340} y={Y - 6}>C</Txt>
                <Txt x={28} y={Y + 16}>+</Txt>
                <Txt x={56} y={Y - 14} size={14}>−</Txt>
                <Takeoff x={tap} y={Y} />
                <Signal pts={[[tap, Y], [tap, 22], [201, 22]]} />
                <Block x={179} y={22} w={44} num="H_1" den={at === 0 ? undefined : 'G_3'} />
                <Signal pts={[[157, 22], [43, 22], [43, Y - 9]]} />
              </>
            ) : null}
            {at < 2 && (
              <>
                <Signal pts={[[52, Y], [72, Y]]} />
                <Block x={94} y={Y} w={44} num="G_1" />
                <Signal pts={[[116, Y], [128, Y]]} />
                <Sum x={137} y={Y} />
                <Txt x={122} y={Y - 6}>+</Txt>
                <Txt x={149} y={Y + 24} size={14}>−</Txt>
                <Signal pts={[[146, Y], [157, Y]]} />
                <Block x={179} y={Y} w={44} num="G_2" />
                <Signal pts={[[201, Y], [242, Y]]} />
                <Block x={264} y={Y} w={44} num="G_3" />
                <Wire pts={[[286, Y], [314, Y]]} width={1.6} />
                <Takeoff x={306} y={Y} />
                <Signal pts={[[306, Y], [306, 130], [216, 130]]} />
                <Block x={194} y={130} w={44} num="H_2" />
                <Signal pts={[[172, 130], [137, 130], [137, Y + 9]]} />
                {at === 1 && <circle cx={219} cy={Y} r={4} fill="none" stroke="var(--muted)" strokeDasharray="2 2" />}
              </>
            )}
            {at === 2 && (
              <>
                <Signal pts={[[52, Y], [76, Y]]} />
                <Block x={98} y={Y} w={44} num="G_1" />
                <Signal pts={[[120, Y], [150, Y]]} />
                <Block x={220} y={Y} w={140} num="G_2G_3" den="1 + G_2G_3H_2" color="var(--accent)" />
                <Wire pts={[[290, Y], [314, Y]]} width={1.6} />
              </>
            )}
            {at === 3 && (
              <>
                <Signal pts={[[52, Y], [100, Y]]} />
                <Block x={180} y={Y} w={160} num="G_1G_2G_3" den="1 + G_2G_3H_2" color="var(--accent)" />
                <Wire pts={[[260, Y], [314, Y]]} width={1.6} />
              </>
            )}
            {at === 4 && (
              <>
                <Signal pts={[[8, Y], [66, Y]]} />
                <Txt x={30} y={Y - 6}>R</Txt>
                <Block x={180} y={Y} w={226} h={46} num="G_1G_2G_3" den="1 + G_1G_2H_1 + G_2G_3H_2" color="var(--accent)" />
                <Signal pts={[[293, Y], [352, Y]]} />
                <Txt x={330} y={Y - 6}>C</Txt>
              </>
            )}
          </svg>
          <p className="fig-note" style={{ textAlign: 'center' }}>
            {htmlSub(`G_1=2, G_2=3, G_3=4, H_1=0.5, H_2=0.25를 넣으면 이 장면의 C/R = ${VALUES[at].toFixed(3)}`)}
          </p>
          <Guide {...guide} />
        </div>
      )}
    </FigFrame>
  );
}
