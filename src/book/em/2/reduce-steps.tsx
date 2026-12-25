import { Sym } from '../../../visuals/common/symbols';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';

const STEPS: { title: string; text: string; p: { stage: number } }[] = [
  { title: '처음 회로', p: { stage: 0 }, text: '30 V에 콘덴서 넷이 이어져 있다. 안쪽에서 한 덩이로 볼 수 있는 곳을 찾는다. C₂와 C₃은 두 끝이 같다. 병렬이다.' },
  { title: '병렬을 더한다', p: { stage: 1 }, text: '병렬은 용량을 더한다. 2 + 4 = 6 μF 하나로 바꾼다. 이제 이것과 C₁이 한 줄에 놓인다.' },
  { title: '직렬을 묶는다', p: { stage: 2 }, text: '직렬은 곱을 합으로 나눈다. 3 × 6 ÷ 9 = 2 μF. 남은 것은 C₄와 나란한 두 가지뿐이다.' },
  { title: '마지막 병렬', p: { stage: 3 }, text: '2 + 4 = 6 μF가 등가용량이다. 전원이 보낸 전하는 6 × 30 = 180 μC다.' },
  { title: '거꾸로 펼친다', p: { stage: 4 }, text: '병렬로 되돌린다. 두 가지에 모두 30 V가 걸린다. 위 가지는 2 × 30 = 60 μC, C₄는 120 μC다.' },
  { title: '직렬을 펼친다', p: { stage: 5 }, text: '직렬에는 같은 60 μC가 든다. C₁에 60 ÷ 3 = 20 V, 묶음에 60 ÷ 6 = 10 V가 걸린다.' },
  { title: '끝까지 펼친다', p: { stage: 6 }, text: '묶음의 10 V가 C₂와 C₃에 똑같이 걸린다. 전하는 20 μC와 40 μC이고, 더하면 60 μC다.' },
];

interface Cap { x: number; y: number; name: string; c: string; more?: string; on?: boolean }
/** 가로로 놓은 콘덴서. 이름은 위, 셈한 값은 아래 */
function Capacitor({ x, y, name, c, more, on }: Cap) {
  const color = on ? 'var(--accent)' : 'var(--text)';
  return (
    <g fontSize="12" fill={color}>
      <Sym kind="C" x={x - 25} y={y} len={50} color={color} width={on ? 2.6 : 1.8} />
      <text x={x} y={y - 16} textAnchor="middle">{svgSub(`${name}${c}`)}</text>
      {more && <text x={x} y={y + 25} textAnchor="middle">{more}</text>}
    </g>
  );
}

/** 섞어 이은 회로는 안쪽 덩이부터 하나로 바꾸고, 전압과 전하는 거꾸로 펼치며 나눈다 */
export default function ReduceSteps() {
  const { p, guide } = useGuided(STEPS);
  const k = p.stage;
  // 0: 넷, 1: 병렬을 묶은 뒤, 2: 직렬을 묶은 뒤, 3: 하나
  const view = [0, 1, 2, 3, 2, 1, 0][k];
  const wire = (d: string) => <path d={d} stroke="var(--muted)" strokeWidth={1.5} fill="none" />;
  return (
    <FigFrame title="한 덩이씩 줄이기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 220" role="img" aria-label="콘덴서를 차례로 합쳐 등가용량을 구하는 회로">
            {/* 아래쪽 전원. 긴 판이 + */}
            <path d="M174 178V202" stroke="var(--text)" strokeWidth={2.5} fill="none" />
            <path d="M186 184V196" stroke="var(--text)" strokeWidth={5} fill="none" />
            <text x={180} y={217} fontSize="12" textAnchor="middle" fill="var(--text)">30 V</text>
            {view === 3 ? (
              <>
                {wire('M174 190H40V40H155M205 40H320V190H186')}
                <Capacitor x={180} y={40} name="" c="6 μF" on more={k === 3 ? '30 V, 180 μC' : undefined} />
              </>
            ) : (
              <>
                {wire('M40 40V140M320 40V140M174 190H40V140M320 140V190H186')}
                {view === 2 ? (
                  <>
                    {wire('M40 40H155M205 40H320')}
                    <Capacitor x={180} y={40} name="" c="2 μF" on more={k === 4 ? '30 V, 60 μC' : undefined} />
                  </>
                ) : (
                  <>
                    {wire('M40 40H85')}
                    <Capacitor x={110} y={40} name="C_1 " c="3 μF" more={k >= 5 ? '20 V, 60 μC' : undefined} />
                    {view === 1 ? (
                      <>
                        {wire('M135 40H223M273 40H320')}
                        <Capacitor x={248} y={40} name="" c="6 μF" on more={k === 5 ? '10 V, 60 μC' : undefined} />
                      </>
                    ) : (
                      <>
                        {wire('M135 40H196M196 40H223M273 40H320M196 40V104H223M273 104H298V40')}
                        <Capacitor x={248} y={40} name="C_2 " c="2 μF" on={k === 0 || k === 6} more={k === 6 ? '10 V, 20 μC' : undefined} />
                        <Capacitor x={248} y={104} name="C_3 " c="4 μF" on={k === 0 || k === 6} more={k === 6 ? '10 V, 40 μC' : undefined} />
                      </>
                    )}
                  </>
                )}
                {wire('M40 140H155M205 140H320')}
                <Capacitor x={180} y={140} name="C_4 " c="4 μF" more={k >= 4 ? '30 V, 120 μC' : undefined} />
              </>
            )}
          </svg>
          <Guide {...guide} />
          <p className="fig-note">굵고 색이 다른 콘덴서가 이번에 합치거나 펼친 것이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
