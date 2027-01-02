import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Slider } from '../../../visuals/common/Slider';
import { Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { LOAD, primary } from './special.math';

const K = 1.6;
const [OX, OY] = [196, 124];
const FIRST = 'var(--accent)', SECOND = 'var(--ph-a)', THIRD = 'var(--ph-c)';

/** 3차에 건 콘덴서가 2차의 무효전력을 대신 내면 1차의 용량과 역률이 좋아진다 */
export default function ThreeWinding() {
  const [cap, setCap] = useState(30);
  const s = primary(cap);
  const end = OX + K * LOAD.p;
  const y = (q: number) => OY - K * q;
  const kind = s.q > 0 ? '지상' : s.q < 0 ? '진상' : '';
  return (
    <FigFrame title="3권선변압기의 용량 나누기">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 222" role="img" aria-label="3권선변압기의 1차, 2차, 3차와 세 피상전력의 벡터">
            <g fill="none" strokeWidth={3}>
              <circle cx={82} cy={70} r={24} stroke={FIRST} /><circle cx={66} cy={102} r={24} stroke={SECOND} /><circle cx={98} cy={102} r={24} stroke={THIRD} />
            </g>
            <Wire pts={[[82, 30], [82, 46]]} /><Wire pts={[[58, 125], [58, 144]]} /><Wire pts={[[106, 125], [106, 144]]} />
            <Txt x={82} y={22} color={FIRST}>{`1차 ${s.s.toFixed(0)} MVA`}</Txt>
            <Txt x={58} y={160} color={SECOND}>2차 부하</Txt><Txt x={58} y={177} color={SECOND}>80 MW</Txt><Txt x={58} y={194} color={SECOND}>지상 60 Mvar</Txt>
            <Txt x={124} y={160} color={THIRD}>3차 콘덴서</Txt><Txt x={130} y={177} color={THIRD}>{`진상 ${cap} Mvar`}</Txt>
            <line x1={OX - 6} y1={OY} x2={346} y2={OY} stroke="var(--line)" strokeWidth={1.4} />
            <Txt x={OX - 4} y={18} anchor="start" color="var(--muted)">지상 무효전력 ↑</Txt>
            <Txt x={346} y={212} anchor="end" color="var(--muted)">유효전력 →</Txt>
            <Arrow x1={OX} y1={OY} x2={end} y2={y(LOAD.q)} color={SECOND} width={2.4} />
            {cap > 0 && <Arrow x1={end} y1={y(LOAD.q)} x2={end} y2={y(s.q)} color={THIRD} width={2.8} />}
            <Arrow x1={OX} y1={OY} x2={end} y2={y(s.q)} color={FIRST} width={3.6} head={12} />
          </svg>
          <div className="fig-body">
            <p className="legend-row">
              <span><i style={{ background: FIRST }} />1차(굵은 화살표)</span><span><i style={{ background: SECOND }} />2차 부하</span><span><i style={{ background: THIRD }} />3차 콘덴서</span>
            </p>
            <Slider label="3차 콘덴서" min={0} max={100} step={10} value={cap} onChange={setCap} format={(v) => `${v} Mvar`} />
            <p className="fig-note" aria-live="polite">1차의 무효전력은 {kind && `${kind} `}{Math.abs(s.q)} Mvar, 역률은 <strong>{Math.round(s.pf * 100)}%</strong>다. {cap < 60 ? '콘덴서를 늘리면 1차의 부담이 더 준다.' : cap === 60 ? '2차의 무효전력을 3차가 모두 내서 1차의 용량이 가장 작다.' : '넘치게 넣어 1차의 용량이 다시 커진다.'}</p>
            <p className="fig-note">변압기 안의 손실과 무효전력은 뺐다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
