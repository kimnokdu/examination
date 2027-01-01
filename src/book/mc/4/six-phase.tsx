import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { SIX, abs, arg, polar, sixWiring, type C, type Six } from './phase-convert.math';

/** 권선 전압 1 의 길이 */
const E = 55;
const [CX, CY] = [180, 118];
const COLORS = ['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'];
const at = (z: C): C => [CX + E * z[0], CY - E * z[1]];
const HOW: Record<Six, string> = {
  yy: '상마다 두 권선을 하나는 바로, 하나는 거꾸로 Y로 잇고 두 중성점을 묶는다. 중심에서 단자까지는 E다.',
  dd: '바로 감은 셋으로 Δ 하나, 거꾸로 이은 셋으로 Δ 하나를 만든다. 두 Δ는 서로 잇지 않는다. 중심에서 단자까지는 E/√3이다.',
  dia: '권선 하나의 양 끝을 마주 보는 두 단자로 낸다. 세 권선은 서로 잇지 않고, 가운데에서 떨어져 지나간다. 중심에서 단자까지는 E/2다.',
  ring: '권선 여섯을 차례로 이어 육각형 고리를 만든다. 꼭짓점이 단자다. 중심에서 단자까지는 E다.',
  fork: '안쪽 권선 끝마다 다른 두 상의 권선을 거꾸로 이어 두 갈래로 벌린다. 중심에서 단자까지는 √3E다.',
};

/** 3상 권선을 어떻게 이어도 거꾸로 이은 권선을 더하면 60° 간격의 단자 여섯이 나온다 */
export default function SixPhase() {
  const [kind, setKind] = useState<Six>('yy');
  const { windings, terminals, joints } = sixWiring(kind);
  // 위상이 뒤지는 차례(시계 방향). a상의 자리(90°)이거나 거기서 처음 만나는 단자가 1이다
  const lag = (z: C) => (Math.round(90 - arg(z)) + 360) % 360;
  const order = [...terminals].sort((a, b) => lag(a) - lag(b));
  return (
    <FigFrame title="3상에서 6상 만들기">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 236" role="img" aria-label="2차 권선을 이어 60도 간격의 단자 여섯을 만든 모양">
            <circle cx={CX} cy={CY} r={E * abs(terminals[0])} fill="none" stroke="var(--line)" />
            {windings.map((w, i) => {
              const [a, b] = [at(w.from), at(w.to)];
              return <Arrow key={`${kind}${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} color={COLORS[w.phase]} width={2.6} dashed={w.second} head={9} />;
            })}
            {joints.map((z, i) => { const [x, y] = at(z); return <circle key={i} cx={x} cy={y} r={3} fill="currentColor" />; })}
            {order.map((z, i) => {
              const [x, y] = polar(E * abs(z) + 13, arg(z));
              return <text key={i} x={CX + x} y={CY - y + 4} fontSize="13" textAnchor="middle">{i + 1}</text>;
            })}
          </svg>
          <div className="fig-body">
            <Seg label="결선" options={SIX} value={kind} onChange={setKind} />
            <p className="legend-row">
              {['a상', 'b상', 'c상'].map((name, i) => <span key={name}><i style={{ background: COLORS[i] }} />{name}</span>)}
              <span><i className="dash" style={{ background: 'var(--text)' }} />거꾸로 이은 권선</span>
            </p>
            <p className="fig-note">{HOW[kind]} E는 권선 하나의 전압이고, 화살표는 모두 이 길이다. 번호는 위상이 60°씩 뒤지는 차례다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
