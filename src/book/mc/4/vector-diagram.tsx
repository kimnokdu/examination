import { Arrow } from '../../../visuals/common/Arrow';
import { svgSub } from '../../../visuals/common/sub';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { layout, ORIGIN, type C } from './vector-diagram.math';

const STEPS = [
  { title: '부하에서 출발', text: '환산한 2차 단자전압 $V_2\'$ 를 오른쪽으로 눕힌다. 지상 부하의 전류 $I_2\'$ 는 아래로 처진다(늦다).', p: { upto: 1, m: 1, theta: 37 } },
  { title: '2차 쪽 강하를 더한다', text: '$r_2\'$ 의 강하는 전류와 나란하고, $x_2\'$ 의 강하는 전류보다 90° 앞선다. 둘을 이어 붙인 끝이 $E_1$ 이다.', p: { upto: 2, m: 1, theta: 37 } },
  { title: '자속과 여자전류', text: '자속 $\\phi$ 는 $E_1$ 보다 90° 늦다. 여자전류 $I_0$ 는 자속 쪽의 자화전류에 $E_1$ 쪽의 철손전류를 더한 것이다.', p: { upto: 3, m: 1, theta: 37 } },
  { title: '1차 전류', text: '1차 전류는 $I_1=I_0+I_2\'$ 다. 부하전류에 여자전류를 벡터로 더한다. 점선은 $I_0$ 끝에 옮겨 놓은 $I_2\'$ 다.', p: { upto: 4, m: 1, theta: 37 } },
  { title: '1차 전압', text: '$E_1$ 의 끝에 $r_1$ 의 강하($I_1$ 과 나란함)와 $x_1$ 의 강하(90° 앞섬)를 이으면 전원 전압 $V_1$ 이다.', p: { upto: 5, m: 1, theta: 37 } },
];

/** 부하와 역률을 바꾸면 벡터도의 어느 부분이 어떻게 돌아가는가 */
export default function VectorDiagram() {
  const { p, change, guide } = useGuided(STEPS);
  const n = p.upto;
  const { v2, d2, e, d1, v1, i0, i2, i1, phi, names } = layout(p.m, p.theta, n);
  const arrow = (to: C, color: string, from: C = ORIGIN, width = 2.4, dashed = false) => (Math.hypot(to[0] - from[0], to[1] - from[1]) < 0.5 ? null
    : <Arrow x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} color={color} width={width} dashed={dashed} head={9} />);
  return (
    <FigFrame title="변압기의 벡터도(1차로 환산)">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 268" role="img" aria-label="2차 단자전압에서 시작해 강하를 더해 1차 전압을 만드는 벡터도">
            {arrow(v2, 'var(--text)')}
            {n >= 2 && (
              <>
                {arrow(e, 'var(--text)', undefined, 1.4, true)}
                {arrow(d2, 'var(--ph-a)', v2)}
                {arrow(e, 'var(--ph-c)', d2)}
              </>
            )}
            {n < 4 && p.m > 0 && arrow(i2, 'var(--flow)')}
            {n >= 3 && (
              <>
                {arrow(phi, 'var(--ph-b)')}
                {arrow(i0, 'var(--flow)')}
              </>
            )}
            {n >= 4 && (
              <>
                {arrow(i1, 'var(--flow)', i0, 1.6, true)}
                {arrow(i1, 'var(--flow)')}
              </>
            )}
            {n >= 5 && (
              <>
                {arrow(d1, 'var(--ph-a)', e)}
                {arrow(v1, 'var(--ph-c)', d1)}
                {arrow(v1, 'var(--text)')}
              </>
            )}
            {names.map(({ text, spot: [x, y, anchor], color }) => <text key={text} x={x} y={y} fontSize="13" textAnchor={anchor} fill={color}>{svgSub(text)}</text>)}
          </svg>
          <div className="fig-body">
            {n >= 2 && <p className="legend-row"><span><i style={{ background: 'var(--ph-a)' }} />{n < 5 ? '저항의 강하(전류와 나란함)' : '저항의 강하 r₂′ 다음 r₁'}</span><span><i style={{ background: 'var(--ph-c)' }} />{n < 5 ? '리액턴스의 강하(90° 앞섬)' : '리액턴스의 강하 x₂′ 다음 x₁'}</span></p>}
            <Guide {...guide} />
            <details className="fig-more">
              <summary>직접 바꿔 보기</summary>
              <Slider label="부하율 m" min={0} max={1} step={0.05} value={p.m} onChange={(m) => change({ m })} format={(x) => x.toFixed(2)} />
              <Slider label="역률각 θ" min={-60} max={60} step={1} value={p.theta} onChange={(theta) => change({ theta })} format={(x) => (x === 0 ? '0° (역률 1)' : x > 0 ? `${x}° 지상` : `${-x}° 진상`)} />
            </details>
            <p className="fig-note">알아보기 쉽게 강하와 여자전류를 실제보다 크게 그렸다. 전압과 전류는 눈금이 서로 다르다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
