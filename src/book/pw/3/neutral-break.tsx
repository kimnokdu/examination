import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Nodes, Round, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { threeWire } from './neutral-break.math';

const BROKEN = [{ value: false, label: '중성선 이어짐' }, { value: true, label: '중성선 끊어짐' }] as const;
const BAL = [{ value: false, label: '밸런서 없음' }, { value: true, label: '밸런서 있음' }] as const;
const [A, N, B] = [24, 92, 160];
const one = (v: number) => minus((Math.abs(v) < 0.05 ? 0 : v).toFixed(1));

/** 중성선이 끊어지면 두 부하가 직렬이 되어 가벼운 쪽의 전압이 오른다. 밸런서는 그것을 되돌린다 */
export default function NeutralBreak() {
  const [p1, setP1] = useState(2);
  const [p2, setP2] = useState(0.5);
  const [broken, setBroken] = useState(false);
  const [balancer, setBalancer] = useState(false);
  const s = threeWire(p1, p2, broken, balancer);
  const high = Math.max(s.v1, s.v2) > 100.5;
  const say = high ? '가벼운 쪽 부하에 100 V보다 높은 전압이 걸린다.'
    : balancer ? '밸런서가 두 전압을 똑같이 붙잡는다.'
      : broken ? '두 부하가 같으면 끊어져도 전압은 그대로다.' : '중성선이 가운데 전위를 붙잡는다.';
  return (
    <FigFrame title="단상 3선식의 중성선이 끊어지면">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 186" role="img" aria-label="단상 3선식 회로. 변압기의 바깥 두 선과 중성선에 두 부하를 달았다">
            <Round x={32} y={(A + N) / 2} mark="~" />
            <Round x={32} y={(N + B) / 2} mark="~" />
            <Txt x={70} y={(A + N) / 2 + 4}>100 V</Txt>
            <Txt x={70} y={(N + B) / 2 + 4}>100 V</Txt>
            <Wire pts={[[32, (A + N) / 2 - 14], [32, A], [296, A]]} />
            <Wire pts={[[32, (N + B) / 2 + 14], [32, B], [296, B]]} />
            <Wire pts={[[32, (A + N) / 2 + 14], [32, (N + B) / 2 - 14]]} />
            {broken ? (
              <>
                <Wire pts={[[32, N], [112, N]]} />
                <Wire pts={[[138, N], [296, N]]} />
                <path d={`M118 ${N - 8}L132 ${N + 8}M132 ${N - 8}L118 ${N + 8}`} stroke="var(--bad)" strokeWidth={2.4} fill="none" />
              </>
            ) : <Wire pts={[[32, N], [296, N]]} />}
            <Txt x={94} y={N - 5}>n</Txt>
            <Sym kind="Z" x={296} y={A} rot={90} len={N - A} color="var(--ph-a)" />
            <Sym kind="Z" x={296} y={N} rot={90} len={B - N} color="var(--ph-a)" />
            {[[(A + N) / 2, s.v1, p1, s.i1], [(N + B) / 2, s.v2, p2, s.i2]].map(([y, v, p, i]) => (
              <g key={y}>
                <Txt x={312} y={y - 12} anchor="start">{`${one(v)} V`}</Txt>
                <Txt x={312} y={y + 4} anchor="start" color="var(--muted)">{`${p} kW`}</Txt>
                <Txt x={312} y={y + 20} anchor="start" color="var(--flow)">{`${one(i)} A`}</Txt>
              </g>
            ))}
            {balancer && (
              <>
                <Sym kind="L" x={216} y={A} rot={90} len={N - A} color="var(--ph-b)" />
                <Sym kind="L" x={216} y={N} rot={90} len={B - N} color="var(--ph-b)" />
                <Nodes at={[[216, A], [216, N], [216, B]]} />
                {/* 두 권선의 전류: 위 부하가 크면 가운데 마디에서 바깥 선 쪽으로 */}
                {([[(A + N) / 2, -1], [(N + B) / 2, 1]] as const).map(([y, out]) => {
                  const d = out * (s.balance < 0 ? -12 : 12);
                  return (
                    <g key={y}>
                      {Math.abs(s.balance) >= 0.05 && <Arrow x1={233} y1={y - d} x2={233} y2={y + d} color="var(--flow)" />}
                      <Txt x={241} y={y + 4} anchor="start" color="var(--flow)">{`${one(Math.abs(s.balance))} A`}</Txt>
                    </g>
                  );
                })}
                <Txt x={204} y={(A + N) / 2 + 26} anchor="end" color="var(--ph-b)">밸런서</Txt>
              </>
            )}
            <Arrow x1={104} y1={A - 9} x2={132} y2={A - 9} color="var(--flow)" />
            <Txt x={140} y={A - 5} anchor="start" color="var(--flow)">{`${one(s.outer[0])} A`}</Txt>
            <Arrow x1={132} y1={B + 10} x2={104} y2={B + 10} color="var(--flow)" />
            <Txt x={140} y={B + 14} anchor="start" color="var(--flow)">{`${one(s.outer[1])} A`}</Txt>
            {!broken && Math.abs(s.neutral) >= 0.05 && (
              <Arrow x1={s.neutral > 0 ? 176 : 146} y1={N + 10} x2={s.neutral > 0 ? 146 : 176} y2={N + 10} color="var(--flow)" />
            )}
            {!broken && <Txt x={161} y={N + 28} color="var(--flow)">{`${one(Math.abs(s.neutral))} A`}</Txt>}
          </svg>
          <div className="fig-body">
            <Seg label="중성선" options={BROKEN} value={broken} onChange={setBroken} />
            <Seg label="밸런서" options={BAL} value={balancer} onChange={setBalancer} />
            <Slider label="위 부하" min={0.5} max={2} step={0.5} value={p1} onChange={setP1} format={(v) => `${v} kW`} />
            <Slider label="아래 부하" min={0.5} max={2} step={0.5} value={p2} onChange={setP2} format={(v) => `${v} kW`} />
            <p className="fig-note">{say} 부하의 kW는 100 V에서의 값이고, 저항으로 보았다. 선의 저항은 뺐다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
