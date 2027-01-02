import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Ground } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { caseVoltage, touchVoltage } from './bonding.math';

const BOND = [{ value: false, label: '본딩 없음' }, { value: true, label: '본딩 있음' }] as const;

/** 두 금속을 이으면 땅에 대한 전위가 올라가도 두 손 사이의 전압은 사라진다는 것을 알게 된다 */
export default function Bonding() {
  const [amps, setAmps] = useState(5);
  const [ohm, setOhm] = useState(10);
  const [bonded, setBonded] = useState(false);
  const v = caseVoltage(amps, ohm);
  const touch = touchVoltage(amps, ohm, bonded);
  const pipe = bonded ? v : 0;
  return (
    <FigFrame title="등전위본딩이 없애는 것">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 250" role="img" aria-label="누전된 외함과 수도관을 함께 만지는 사람">
            <text x={60} y={20} fontSize="12" textAnchor="middle">기기 외함(누전)</text>
            <text x={60} y={38} fontSize="12" fontWeight={700} textAnchor="middle" fill="var(--bad)">{`${v} V`}</text>
            <rect x={28} y={48} width={64} height={84} rx={4} fill="none" stroke="var(--bad)" strokeWidth={2.6} />
            <text x={306} y={20} fontSize="12" textAnchor="middle">금속 수도관</text>
            <text x={306} y={38} fontSize="12" fontWeight={700} textAnchor="middle">{`${pipe} V`}</text>
            <rect x={298} y={48} width={16} height={130} rx={6} fill="var(--m-iron)" />
            <circle cx={180} cy={66} r={13} fill="none" stroke="var(--text)" strokeWidth={2} />
            <path d="M180 79 V134 M180 134 L164 178 M180 134 L196 178 M92 96 H298" fill="none" stroke="var(--text)" strokeWidth={2} />
            <text x={180} y={44} fontSize="12" textAnchor="middle">{`두 손 사이 ${touch} V`}</text>
            <line x1={10} y1={178} x2={350} y2={178} stroke="var(--muted)" strokeWidth={1.4} />
            <text x={350} y={172} fontSize="11" textAnchor="end" fill="var(--muted)">지표면</text>
            <path d="M60 132 V206" fill="none" stroke="var(--text)" strokeWidth={1.8} />
            <Ground x={60} y={206} />
            <text x={60} y={240} fontSize="11" textAnchor="middle" fill="var(--muted)">{`접지저항 ${ohm} Ω`}</text>
            <path d="M46 150 V194" fill="none" stroke="var(--bad)" strokeWidth={2.4} />
            <path d="M46 200 L41 190 L51 190 Z" fill="var(--bad)" />
            <text x={36} y={166} fontSize="11" textAnchor="end" fill="var(--bad)">{`${amps} A`}</text>
            {bonded && (
              <>
                <path d="M84 132 V212 H306 V178" fill="none" stroke="var(--wire-green)" strokeWidth={3.4} />
                <path d="M84 132 V212 H306 V178" fill="none" stroke="var(--wire-yellow)" strokeWidth={3.4} strokeDasharray="7 7" />
                <text x={246} y={144} fontSize="12" textAnchor="middle" fill="var(--bad)">손과 발 사이</text>
                <text x={246} y={161} fontSize="12" fontWeight={700} textAnchor="middle" fill="var(--bad)">{`최대 ${v} V`}</text>
                <text x={196} y={232} fontSize="12" textAnchor="middle">본딩 도체(녹색-노란색)</text>
              </>
            )}
          </svg>
          <Seg label="등전위본딩" options={BOND} value={bonded} onChange={setBonded} />
          <Slider label="고장전류" min={1} max={10} step={1} value={amps} onChange={setAmps} format={(x) => `${x} A`} />
          <Slider label="접지저항" min={5} max={20} step={1} value={ohm} onChange={setOhm} format={(x) => `${x} Ω`} />
          <p className="fig-note">먼 대지를 0 V, 본딩 도체의 전압강하를 0 으로 둔 단순한 모형이다. 관은 본딩이 없으면 0 V, 손과 발 사이는 발밑 바닥이 먼 대지와 같은 0 V 일 때의 값이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
