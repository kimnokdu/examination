import { useState } from 'react';
import { BarArrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { Round, Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { gridPower } from './special-cage.math';

const sc = makeScale({ x0: 34, x1: 346, y0: 26, y1: 150 }, [1692, 1908], [-20, 20]);
const ns = (rpm: number) => rpm / 1800;
/** 1 kW(kvar)의 화살표 길이 */
const PX = 4.4;
const one = (v: number) => Math.abs(v).toFixed(1);

/** 동기속도를 넘으면 유효전력은 방향이 뒤집히지만 무효전력은 그대로 전원에서 받는다 */
export default function InductionGenerator() {
  const [rpm, setRpm] = useState(1854);
  const g = gridPower(ns(rpm));
  const state = g.P < 0 ? '발전기: 축에서 받은 동력을 전원으로 보낸다.' : g.s < 0 ? '동기속도는 넘었지만 아직 손실을 채우지 못해 전원에서도 조금 받는다.' : g.s === 0 ? '동기속도: 토크는 없고, 손실과 여자에 쓸 몫만 받는다.' : '전동기: 전원에서 받아 축을 돌린다.';
  const mid = 196;
  const len = (v: number) => Math.abs(v) * PX;
  const [x0, x1] = [180 - len(g.P) / 2, 180 + len(g.P) / 2];
  const [q0, q1] = [180 - len(g.Q) / 2, 180 + len(g.Q) / 2];
  return (
    <FigFrame title="동기속도 앞뒤의 유도기">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 272" role="img" aria-label="회전속도에 따라 전원에서 받는 유효전력과 무효전력">
            <Axes s={sc} xTicks={[1700, 1750, 1800, 1850, 1900]} yTicks={[-20, -10, 0, 10, 20]} yLabel="전원에서 받는 전력 [kW, kvar]" />
            <path d={`M${sc.x(1692)} ${sc.y(0)}H${sc.x(1908)}`} stroke="var(--muted)" strokeWidth={1.2} />
            <path d={`M${sc.x(1800)} 26V150`} stroke="var(--text)" strokeWidth={1} strokeDasharray="4 3" />
            <path d={sc.path((n) => gridPower(ns(n)).P)} fill="none" stroke="var(--accent)" strokeWidth={2.6} />
            <path d={sc.path((n) => gridPower(ns(n)).Q)} fill="none" stroke="var(--ph-a)" strokeWidth={2.2} strokeDasharray="7 3" />
            <circle cx={sc.x(rpm)} cy={sc.y(g.P)} r={4.6} fill="var(--accent)" stroke="var(--bg)" strokeWidth={1.5} />
            <circle cx={sc.x(rpm)} cy={sc.y(g.Q)} r={4.6} fill="var(--ph-a)" stroke="var(--bg)" strokeWidth={1.5} />
            <Round x={40} y={mid + 22} r={17} mark="~" /><Txt x={40} y={mid + 58}>전원</Txt>
            <Round x={320} y={mid + 22} r={17} mark={g.P < 0 ? 'G' : 'M'} /><Txt x={320} y={mid + 58}>유도기</Txt>
            <BarArrow x1={g.P > 0 ? x0 : x1} x2={g.P > 0 ? x1 : x0} y={mid + 4} color="var(--accent)" width={5} head={13} />
            <Txt x={180} y={mid - 8} color="var(--accent)">{`유효전력 ${one(g.P)} kW`}</Txt>
            <BarArrow x1={q0} x2={q1} y={mid + 38} color="var(--ph-a)" width={5} head={13} />
            <Txt x={180} y={mid + 58} color="var(--ph-a)">{`무효전력 ${one(g.Q)} kvar`}</Txt>
          </svg>
          <div className="fig-body">
            <p className="legend-row"><span><i style={{ background: 'var(--accent)' }} />실선: 유효전력</span><span><i className="dash" style={{ background: 'var(--ph-a)' }} />점선: 무효전력</span></p>
            <p className="fig-note" style={{ minHeight: 0 }} aria-live="polite">{`슬립 ${minus(Number(g.s.toFixed(3)))}. ${state}`}</p>
            <Slider label="속도 [rpm]" min={1692} max={1908} step={6} value={rpm} onChange={setRpm} format={(v) => v.toLocaleString('ko-KR')} />
            <p className="fig-note">5-2절의 전동기(380 V, 60 Hz, 4극)를 전원에 이은 채 축을 밖에서 돌린 셈이다. 가로축은 회전속도 [rpm]이고 세로 점선이 동기속도다. 화살표의 길이가 전력의 크기다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
