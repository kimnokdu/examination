import { Arrow } from '../../../visuals/common/Arrow';
import { svgSub } from '../../../visuals/common/sub';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { phasors, polarC, type C } from './vector-diagram.math';

const [U, A] = [206, 92]; // 전압 1(V₂′)과 전류 1(전부하)의 길이
const STEPS = [
  { title: '부하에서 출발', text: '환산한 2차 단자전압 $V_2\'$ 를 오른쪽으로 눕힌다. 지상 부하의 전류 $I_2\'$ 는 아래로 처진다(늦다).', p: { upto: 1, m: 1, theta: 37 } },
  { title: '2차 쪽 강하를 더한다', text: '$r_2\'$ 의 강하는 전류와 나란하고, $x_2\'$ 의 강하는 전류보다 90° 앞선다. 둘을 이어 붙인 끝이 $E$ 다.', p: { upto: 2, m: 1, theta: 37 } },
  { title: '자속과 여자전류', text: '자속 $\\phi$ 는 $E$ 보다 90° 늦다. 여자전류 $I_0$ 는 자속 쪽의 자화전류에 $E$ 쪽의 철손전류를 더한 것이다.', p: { upto: 3, m: 1, theta: 37 } },
  { title: '1차 전류', text: '1차 전류는 $I_1=I_0+I_2\'$ 다. 부하전류에 여자전류를 벡터로 더한다. 점선은 $I_0$ 끝에 옮겨 놓은 $I_2\'$ 다.', p: { upto: 4, m: 1, theta: 37 } },
  { title: '1차 전압', text: '$E$ 의 끝에 $r_1$ 의 강하($I_1$ 과 나란함)와 $x_1$ 의 강하(90° 앞섬)를 이으면 전원 전압 $V_1$ 이다.', p: { upto: 5, m: 1, theta: 37 } },
];

const [CX, CY] = [38, 140];

/** 부하와 역률을 바꾸면 벡터도의 어느 부분이 어떻게 돌아가는가 */
export default function VectorDiagram() {
  const { p, change, guide } = useGuided(STEPS);
  const v = phasors(p.m, p.theta);
  const n = p.upto;
  const at = (z: C, scale: number, from: C = [CX, CY]): C => [from[0] + z[0] * scale, from[1] - z[1] * scale];
  const arrow = (to: C, color: string, from: C = [CX, CY], width = 2.4, dashed = false) => (Math.hypot(to[0] - from[0], to[1] - from[1]) < 0.5 ? null
    : <Arrow x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} color={color} width={width} dashed={dashed} head={9} />);
  const name = (text: string, [x, y]: C, color: string, anchor: 'start' | 'middle' | 'end' = 'start') => <text x={x} y={y} fontSize="13" textAnchor={anchor} fill={color}>{svgSub(text)}</text>;
  const v2 = at(v.v2, U);
  const d2 = at(v.dr2, U, v2);
  const e = at(v.e, U);
  const d1 = at(v.dr1, U, e);
  const v1 = at(v.v1, U);
  const i0 = at(v.i0, A);
  const i2 = at(v.i2, A);
  const i1 = at(v.i1, A);
  const phi = at(polarC(1, v.fluxDeg), 78);
  // I₁ 의 이름: 끝이 축 아래면 오른쪽 아래, 축 바로 위면 E 의 점선과 축 사이, 높이 서면 왼쪽 위
  const i1Spot: C = i1[1] > CY ? [i1[0] + 5, i1[1] + 9] : i1[1] > CY - 22 ? [i1[0] + 6, CY - 5] : [i1[0] - 3, i1[1] - 11];
  const near = p.m < 0.3; // I₁ 과 I₀ 가 거의 겹친다
  return (
    <FigFrame title="변압기의 벡터도(1차로 환산)">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 268" role="img" aria-label="2차 단자전압에서 시작해 강하를 더해 1차 전압을 만드는 벡터도">
            {arrow(v2, 'var(--text)')}
            {name('V_2′', [CX + 0.82 * U, CY + 17], 'var(--text)', 'middle')}
            {n >= 2 && (
              <>
                {arrow(e, 'var(--text)', undefined, 1.4, true)}
                {arrow(d2, 'var(--ph-a)', v2)}
                {arrow(e, 'var(--ph-c)', d2)}
                {name('E', CY - e[1] > 32 ? [CX + 0.7 * (e[0] - CX), CY - 4] : [e[0] - 4, CY + 20], 'var(--text)', 'middle')}
              </>
            )}
            {n < 4 && p.m > 0 && (
              <>
                {arrow(i2, 'var(--flow)')}
                {p.m >= 0.3 && name('I_2′', [i2[0] + 5, i2[1] + (i2[1] > CY + 4 ? 5 : i2[1] > CY - 4 ? 16 : -10)], 'var(--flow)')}
              </>
            )}
            {n >= 3 && (
              <>
                {arrow(phi, 'var(--ph-b)')}
                {name('φ', [phi[0], phi[1] + 15], 'var(--ph-b)', 'middle')}
                {arrow(i0, 'var(--flow)')}
                {(n < 4 || !near) && name('I_0', [i0[0], i0[1] + 19], 'var(--flow)', 'middle')}
              </>
            )}
            {n >= 4 && (
              <>
                {arrow(i1, 'var(--flow)', i0, 1.6, true)}
                {arrow(i1, 'var(--flow)')}
                {name(near ? 'I_1≈I_0' : 'I_1', i1Spot, 'var(--flow)', i1[1] > CY - 22 ? 'start' : 'end')}
              </>
            )}
            {n >= 5 && (
              <>
                {arrow(d1, 'var(--ph-a)', e)}
                {arrow(v1, 'var(--ph-c)', d1)}
                {arrow(v1, 'var(--text)')}
                {name('V_1', [v1[0] + 4, v1[1] - 8], 'var(--text)', 'middle')}
              </>
            )}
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
