import { Arrow } from '../../../visuals/common/Arrow';
import { svgSub } from '../../../visuals/common/sub';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { C } from './induction.math';
import { layout, ORIGIN } from './motor-phasor.math';

const STEPS = [
  { title: '2차의 전류', text: '$E_1$ 을 오른쪽으로 눕힌다. 2차 전류 $I_2\'$ 는 누설리액턴스 때문에 $E_1$ 보다 $\\theta_2$ 만큼 늦다(아래로 처진다).', p: { upto: 1, s: 0.05 } },
  { title: '2차의 강하', text: '$E_1$ 은 두 강하의 합이다. $r_2\'/s$ 의 강하는 전류와 나란하고 $x_2\'$ 의 강하는 90° 앞선다. 전류에 덮이지 않게 원점에서 조금 아래로 띄워 그렸다.', p: { upto: 2, s: 0.05 } },
  { title: '자속과 여자전류', text: '자속 $\\phi$ 는 $E_1$ 보다 90° 늦다. 공극 때문에 여자전류 $I_0$ 가 크고, 거의 자속 쪽을 향한다.', p: { upto: 3, s: 0.05 } },
  { title: '1차', text: '$I_1=I_0+I_2\'$ 다. $E_1$ 에 $r_1$ 과 $x_1$ 의 강하를 이으면 전원 전압 $V_1$ 이다. 점선은 $I_0$ 끝에 옮겨 놓은 $I_2\'$ 다.', p: { upto: 4, s: 0.05 } },
];

/** 슬립이 달라지면 2차 전류의 길이와 늦은 각, 1차 전류가 어떻게 되는가 */
export default function MotorPhasor() {
  const { p, change, guide } = useGuided(STEPS);
  const n = p.upto;
  const { arc, e1, o2, e2, d2, d1, v1, i2, i0, i1, phi, names } = layout(p.s, n);
  const arrow = (to: C, color: string, from: C = ORIGIN, width = 2.4, dashed = false) =>
    <Arrow x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} color={color} width={width} dashed={dashed} head={8} />;
  return (
    <FigFrame title="유도전동기의 벡터도">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 234" role="img" aria-label="E1을 기준으로 2차 전류, 여자전류, 1차 전류와 1차 전압을 그린 벡터도">
            {arrow(e1, 'var(--text)', undefined, n >= 2 ? 1.6 : 2.4, n >= 2)}
            {n >= 2 && <>{arrow(d2, 'var(--ph-a)', o2)}{arrow(e2, 'var(--ph-c)', d2)}</>}
            {n === 1 && (
              <>
                <path d={`M${ORIGIN[0]} ${ORIGIN[1]}L${arc.end[0]} ${arc.end[1]}`} stroke="var(--line)" strokeWidth={1.2} strokeDasharray="4 3" />
                <path d={`M${arc.from[0]} ${arc.from[1]}A${arc.r} ${arc.r} 0 0 1 ${arc.to[0]} ${arc.to[1]}`} fill="none" stroke="var(--muted)" strokeWidth={1.2} />
              </>
            )}
            {arrow(i2, 'var(--flow)')}
            {n >= 3 && <>{arrow(phi, 'var(--ph-b)')}{arrow(i0, 'var(--flow)')}</>}
            {n >= 4 && (
              <>
                {arrow(i1, 'var(--flow)', i0, 1.6, true)}
                {arrow(i1, 'var(--flow)')}
                {arrow(d1, 'var(--ph-a)', e1)}
                {arrow(v1, 'var(--ph-c)', d1)}
                {arrow(v1, 'var(--text)')}
              </>
            )}
            {names.map(({ text, spot: [x, y, anchor], color }) => <text key={text} x={x} y={y} fontSize="13" textAnchor={anchor} fill={color}>{svgSub(text)}</text>)}
          </svg>
          <div className="fig-body">
            {n >= 2 && <p className="legend-row"><span><i style={{ background: 'var(--ph-a)' }} />저항의 강하</span><span><i style={{ background: 'var(--ph-c)' }} />리액턴스의 강하</span></p>}
            <Guide {...guide} />
            <Slider label="슬립 s" min={0.02} max={0.12} step={0.01} value={p.s} onChange={(s) => change({ s })} format={(x) => x.toFixed(2)} />
            <p className="fig-note">누설과 여자전류를 실제보다 크게 잡았다. 2차의 두 강하는 조금 띄워 그렸다. 전압과 전류는 눈금이 다르다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
