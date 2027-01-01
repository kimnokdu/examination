import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Ground, Nodes, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { ARMS, distance, HIDDEN, LENGTH, needle } from './cable.math';

const [NEAR, FAR, TOP, LOW, MID] = [122, 330, 42, 158, 100];
const DIRECT = 'var(--accent)';
const ROUND = 'var(--ph-b)';
const m = (v: number) => v.toLocaleString('en-US');

/** 비례변을 움직여 검류계를 영에 맞추면, 파 보지 않고도 두 저항의 비에서 고장 거리가 나온다 */
export default function FaultLoop() {
  const [cable, setCable] = useState(0);
  const [P, setP] = useState(25);
  const x = HIDDEN[cable];
  const lean = needle(P, x);
  const found = lean === 0;
  const at = NEAR + ((FAR - NEAR) * x) / LENGTH;
  const a = ((lean - 90) * Math.PI) / 180;
  const meter = [NEAR, MID + 12] as const;
  return (
    <FigFrame title="검류계를 영에 맞춰 고장점 찾기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 230" role="img" aria-label={found ? `평형이다. 고장점은 ${distance(P)} m` : `검류계 바늘이 ${lean > 0 ? '오른쪽' : '왼쪽'}으로 기울었다`}>
            <Wire pts={[[24, MID], [24, TOP], [40, TOP]]} />
            <Wire pts={[[24, MID], [24, LOW], [40, LOW]]} />
            <Sym kind="R" x={40} y={TOP} len={60} color={DIRECT} />
            <Sym kind="R" x={40} y={LOW} len={60} color={ROUND} />
            <Wire pts={[[100, TOP], [NEAR, TOP], [NEAR, MID - 22]]} />
            <Wire pts={[[100, LOW], [NEAR, LOW], [NEAR, MID + 22]]} />
            <Txt x={70} y={TOP - 16} size={13} color={DIRECT}>{`P = ${P} Ω`}</Txt>
            <Txt x={70} y={LOW + 26} size={13} color={ROUND}>{`Q = ${ARMS - P} Ω`}</Txt>
            <Sym kind="E" x={24} y={MID} len={40} />
            <Ground x={64} y={MID} />
            <Txt x={46} y={MID - 17}>전원</Txt>

            <circle cx={NEAR} cy={MID} r={22} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.8} />
            <path d={`M${NEAR} ${MID - 20}L${NEAR} ${MID - 15}`} stroke="var(--text)" strokeWidth={2} />
            <path d={`M${meter[0]} ${meter[1]}L${(meter[0] + 26 * Math.cos(a)).toFixed(1)} ${(meter[1] + 26 * Math.sin(a)).toFixed(1)}`} stroke={found ? 'var(--ok)' : 'var(--bad)'} strokeWidth={2.4} />
            <circle cx={meter[0]} cy={meter[1]} r={2.6} fill="var(--text)" />
            <Txt x={NEAR + 28} y={MID + 5} anchor="start" size={13}>검류계</Txt>

            {found ? (
              <>
                <path d={`M${NEAR} ${TOP}L${at} ${TOP}`} stroke={DIRECT} strokeWidth={5} />
                <path d={`M${NEAR} ${LOW}L${FAR} ${LOW}L${FAR} ${TOP}L${at} ${TOP}`} fill="none" stroke={ROUND} strokeWidth={5} />
                <circle cx={at} cy={TOP} r={6} fill="var(--bad)" />
                <Ground x={at} y={TOP + 6} color="var(--bad)" />
                <Txt x={at} y={TOP + 42} size={13} color="var(--bad)">고장점</Txt>
              </>
            ) : (
              <>
                <path d={`M${NEAR} ${TOP}L${FAR} ${TOP}`} stroke="var(--muted)" strokeWidth={5} />
                <path d={`M${NEAR} ${LOW}L${FAR} ${LOW}L${FAR} ${TOP}`} fill="none" stroke="var(--muted)" strokeWidth={5} />
                <Txt x={250} y={TOP + 24} size={13} color="var(--bad)">어딘가 땅과 통한다</Txt>
              </>
            )}
            <Nodes at={[[24, MID], [NEAR, TOP], [NEAR, LOW]]} />
            <Txt x={228} y={TOP - 16} size={13}>{`고장선 ${m(LENGTH)} m`}</Txt>
            <Txt x={228} y={LOW + 26} size={13}>{`건전선 ${m(LENGTH)} m`}</Txt>
            <Txt x={FAR - 10} y={MID + 5} anchor="end" size={13}>먼 끝을 잇는다</Txt>
            <Txt x={180} y={220} size={14}>{found ? `평형: ${m(2 * LENGTH)} × ${P} ÷ ${ARMS} = ${distance(P)} m` : `바늘이 ${lean > 0 ? '오른쪽' : '왼쪽'}: P가 ${lean > 0 ? '모자란다' : '넘친다'}`}</Txt>
          </svg>
          <Seg label="케이블" options={HIDDEN.map((_, value) => ({ value, label: `케이블 ${value + 1}` }))} value={cable} onChange={setCable} />
          <Slider label="비례변 P" min={5} max={48} step={1} value={P} onChange={setP} format={(v) => `${v} Ω`} />
          <p className="fig-note">P를 늘리면 그만큼 Q가 준다. 두 선은 재료와 굵기가 같고, 먼 끝을 이은 선의 저항은 무시했다.</p>
        </div>
      )}
    </FigFrame>
  );
}
