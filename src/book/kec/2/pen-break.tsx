import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Sym } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { Line } from './parts/Line';
import { penCircuit } from './pen.math';

const BROKEN = [{ value: false, label: 'PEN 이어짐' }, { value: true, label: 'PEN 끊어짐' }] as const;
const AGAIN = [{ value: 0, label: '추가 접지 없음' }, { value: 100, label: '100 Ω' }, { value: 10, label: '10 Ω' }] as const;
const [YL, YN, YG] = [40, 96, 176];
const earth = (x: number) => `M${x - 11} ${YG}H${x + 11}M${x - 7} ${YG + 5}H${x + 7}M${x - 3} ${YG + 10}H${x + 3}`;

/** PEN 도체가 끊어지면 부하를 거친 전압이 외함에 올라온다. 설비 쪽에서 다시 접지해 두면 낮아진다 */
export default function PenBreak() {
  const [broken, setBroken] = useState(true);
  const [again, setAgain] = useState(0);
  const r = penCircuit(broken, again);
  const hot = r.touch > 50;
  return (
    <FigFrame title="TN-C에서 PEN 도체가 끊어지면">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 208" role="img" aria-label="TN-C 계통의 부하와 외함, PEN 도체">
            <path d={`M6 ${YG}H354`} stroke="var(--line)" strokeWidth={1.5} strokeDasharray="6 4" />
            <path d={`M34 ${YN}V${YG}`} stroke="var(--text)" strokeWidth={1.8} fill="none" />
            <path d={earth(34)} stroke="var(--text)" strokeWidth={1.8} fill="none" />
            <Sym kind="L" x={34} y={YL} rot={90} len={YN - YL} />
            <text x={26} y={72} fontSize="12" textAnchor="end" fill="var(--text)">전원</text>
            <Line kind="L1" d={`M34 ${YL}H266`} />
            <text x={66} y={YL - 8} fontSize="13" fill="var(--text)">L1 220 V</text>
            {broken ? <Line kind="PEN" d={`M34 ${YN}H120M146 ${YN}H266`} /> : <Line kind="PEN" d={`M34 ${YN}H266`} />}
            {broken && <path d={`M126 ${YN - 9}L140 ${YN + 9}M140 ${YN - 9}L126 ${YN + 9}`} stroke="var(--bad)" strokeWidth={3} fill="none" />}
            <text x={66} y={YN + 18} fontSize="13" fill="var(--text)">PEN</text>
            {again > 0 && (
              <>
                <Line kind="PEN" d={`M184 ${YN}V${YG - 2}`} />
                <rect x={177} y={124} width={14} height={28} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.8} />
                <path d={earth(184)} stroke="var(--text)" strokeWidth={1.8} fill="none" />
                <text x={172} y={142} fontSize="12" textAnchor="end" fill="var(--text)">{`${again} Ω`}</text>
              </>
            )}
            <rect x={232} y={24} width={66} height={106} rx={4} fill="none" stroke={hot ? 'var(--bad)' : 'var(--muted)'} strokeWidth={hot ? 3 : 2} />
            <Sym kind="Z" x={266} y={YL} rot={90} len={YN - YL} />
            <Line kind="PEN" d={`M216 ${YN}V118H232`} />
            <text x={265} y={20} fontSize="12" textAnchor="middle" fill="var(--text)">외함과 부하</text>
            <text x={330} y={74} fontSize="12" textAnchor="middle" fill="var(--text)">사람</text>
            {/* 외함에 손을 댄 사람 */}
            <g stroke="var(--text)" strokeWidth={2} fill="none">
              <circle cx={330} cy={92} r={8} />
              <path d={`M330 100V140L318 ${YG}M330 140L342 ${YG}M330 112L298 100`} />
            </g>
            <text x={265} y={150} fontSize="14" textAnchor="middle" fill={hot ? 'var(--bad)' : 'var(--text)'}>{`${Math.round(r.touch)} V`}</text>
            <text x={265} y={166} fontSize="12" textAnchor="middle" fill="var(--muted)">외함–대지</text>
            <text x={34} y={YG + 26} fontSize="12" textAnchor="middle" fill="var(--text)">전원 접지</text>
          </svg>
          <div className="fig-body">
            <Seg label="PEN 도체" options={BROKEN} value={broken} onChange={setBroken} />
            <Seg label="설비 쪽 추가 접지" options={AGAIN.map((o) => ({ value: o.value, label: o.label }))} value={again} onChange={setAgain} />
            <p className="fig-note" style={{ minHeight: '3.4em' }}>
              {!broken ? '부하 전류가 PEN으로 돌아간다. 외함에는 PEN의 전압강하만 걸린다.'
                : again === 0 ? '돌아갈 길이 없어 부하는 꺼지는데, 외함은 부하를 거쳐 L1의 전압 그대로다.'
                  : '추가 접지극과 대지로 돌아간다. 저항이 낮을수록 외함 전압이 낮다.'}
            </p>
            <p className="fig-note">부하 22 Ω, 전원 접지 10 Ω. 사람에게 흐르는 전류가 전압을 조금 낮추는 것은 셈에서 뺐다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
