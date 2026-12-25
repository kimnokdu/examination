import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Slider } from '../../../visuals/common/Slider';
import { Nodes, Round, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { RAD, terminalVoltage } from './sync-machine.math';

/** X_sI 가운데 누설리액턴스의 몫(보기 좋게 정한 값) */
const LEAK = 0.2;
const [OX, OY, U] = [22, 148, 190];
const pct = (v: number) => Math.round(v * 100);
type C = [number, number];

/** 계자를 그대로 두어도 부하의 역률에 따라 단자전압이 내리거나 오른다. 그 까닭이 리액턴스의 강하 하나로 보인다 */
export default function SyncImpedance() {
  const [x, setX] = useState(0.4);
  const [theta, setTheta] = useState(35);
  const th = theta * RAD;
  const { v, delta } = terminalVoltage(x, th);
  const go = ([px, py]: C, len: number, a: number): C => [px + len * Math.cos(a), py - len * Math.sin(a)];
  const o: C = [OX, OY];
  const up = Math.PI / 2 - th;
  const tipV = go(o, v * U, 0);
  // 역률각이 ±90°에 가까우면 E 와 V, 강하가 한 줄에 겹친다. E 를 띄우고, 강하가 V 위로 되돌아오는 진상에서는 강하도 둘 사이로 띄운다
  const near = Math.max(0, (Math.abs(theta) - 60) / 30);
  const lift = near * (theta < 0 ? 16 : 8);
  const base: C = [tipV[0], tipV[1] - (theta < 0 ? near * 8 : 0)];
  const tipL = go(base, x * LEAK * U, up);
  const tipX = go(base, x * U, up);
  const e0: C = [OX, OY - lift];
  const tipE = go(e0, U, delta);
  const tipI = go(o, x * 120, -th);
  const nameE = go(e0, U * 0.5, delta);
  // 강하의 이름은 화살표의 전류 쪽 옆에 둔다
  const beside = (t: number): C => { const [px, py] = go(go(base, x * U * t, up), 15, -th); return [px, py + 4]; };
  const split = x >= 0.3;
  const vec = ([x1, y1]: C, [x2, y2]: C, color: string, width = 2.4, dashed = false) => <Arrow x1={x1} y1={y1} x2={x2} y2={y2} color={color} width={width} dashed={dashed} head={9} />;
  const arc = [-14, 40].map((a) => go(o, U, a * RAD).map((q) => q.toFixed(1)).join(' '));
  const more = pct(v) - 100;
  return (
    <FigFrame title="동기임피던스와 단자전압">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 84" role="img" aria-label="기전력 E에 반작용 리액턴스와 누설리액턴스가 직렬로 이어진 1상의 등가회로">
            <Wire pts={[[60, 30], [60, 22], [90, 22]]} />
            <Round x={60} y={44} mark="~" label="E" lx={38} anchor="end" />
            <Sym kind="L" x={90} y={22} len={70} color="var(--ph-c)" label="X_a" ly={11} />
            <Sym kind="L" x={160} y={22} len={70} color="var(--muted)" label="X_l" ly={11} />
            <Wire pts={[[230, 22], [300, 22], [300, 28]]} />
            <Sym kind="Z" x={300} y={28} rot={90} len={34} label="부하" />
            <Wire pts={[[300, 62], [300, 72], [60, 72], [60, 58]]} />
            <Arrow x1={256} y1={13} x2={286} y2={13} color="var(--flow)" />
            <Txt x={294} y={17} color="var(--flow)">I</Txt>
            <Nodes at={[[250, 22], [250, 72]]} />
            <Txt x={250} y={51}>V</Txt>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 240" role="img" aria-label="단자전압에 리액턴스 강하를 더해 기전력이 되는 벡터도">
            <path d={`M${arc[0]}A${U} ${U} 0 0 0 ${arc[1]}`} fill="none" stroke="var(--line)" strokeWidth={1.4} strokeDasharray="4 4" />
            {vec(o, tipV, 'var(--text)')}
            {vec(base, tipL, 'var(--muted)')}
            {vec(tipL, tipX, 'var(--ph-c)')}
            {vec(e0, tipE, 'var(--text)', 1.5, true)}
            {vec(o, tipI, 'var(--flow)')}
            <Txt x={nameE[0] - 10 * Math.sin(delta)} y={nameE[1] - 9} size={13}>E</Txt>
            <Txt x={OX + v * U * (theta < 0 ? 0.45 : 0.72)} y={OY + 17} size={13}>V</Txt>
            <Txt x={tipI[0] + 12 * Math.cos(th)} y={tipI[1] + 14 * Math.sin(th) + (theta === 0 ? 17 : 4)} size={13} color="var(--flow)">I</Txt>
            {split && <Txt x={beside(LEAK / 2)[0]} y={beside(LEAK / 2)[1]} size={13} color="var(--muted)">X_lI</Txt>}
            <Txt x={beside(split ? 0.65 : 0.5)[0]} y={beside(split ? 0.65 : 0.5)[1]} size={13} color={split ? 'var(--ph-c)' : 'var(--muted)'}>{split ? 'X_aI' : 'X_sI'}</Txt>
            <text x={14} y={14} fontSize="13" fontWeight={700} fill="var(--text)">{`단자전압 V = E의 ${pct(v)}%${more === 0 ? '' : more < 0 ? `, ${-more}% 낮다` : `, ${more}% 높다`}`}</text>
          </svg>
          <div className="fig-body">
            <Slider label="역률각 θ" min={-90} max={90} step={5} value={theta} onChange={setTheta} format={(a) => (a === 0 ? '역률 1' : `${Math.abs(a)}° ${a > 0 ? '지상' : '진상'}`)} />
            <Slider label="X_sI의 크기" min={0.1} max={0.6} step={0.05} value={x} onChange={setX} format={(a) => `E의 ${pct(a)}%`} />
            <p className="fig-note">E의 길이는 점선 호로 늘 같다(계자전류 일정). 전기자 저항은 작아서 뺐다. 누설의 몫 20%와 막대의 범위는 보기 좋게 정한 값이고, 역률각이 90°에 가까우면 겹치는 화살표를 조금 띄워 그렸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
