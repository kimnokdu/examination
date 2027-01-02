import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { alarmed, MEDICAL } from './special.math';

/** 의료 IT 계통의 절연저항이 줄면 지락 전류가 흐르기 전에 알리는 것을 본다 */
export default function InsulationAlarm() {
  const [kilo, setKilo] = useState(200);
  const bad = alarmed(kilo);
  return (
    <FigFrame title="의료 IT 계통의 절연감시장치">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 190" role="img" aria-label={`절연저항 ${kilo} kΩ: ${bad ? '노란색 표시와 음향 경보' : '녹색 표시'}`}>
            <text x={12} y={18} fontSize="12" fill="var(--text)">절연변압기(2차 비접지)</text>
            <circle cx={36} cy={54} r={16} fill="none" stroke="var(--text)" strokeWidth={2} />
            <circle cx={54} cy={54} r={16} fill="none" stroke="var(--text)" strokeWidth={2} />
            <path d="M70 46 H250 M70 62 H250" stroke="var(--flow)" strokeWidth={2} fill="none" />
            <rect x={250} y={36} width={98} height={36} rx={5} fill="var(--surface)" stroke="var(--muted)" />
            <text x={299} y={59} textAnchor="middle" fontSize="12" fill="var(--text)">의료기기</text>
            <path d="M160 62 V80" stroke="var(--muted)" strokeWidth={1.5} />
            <path d="M160 80 L151 85 L169 93 L151 101 L169 109 L160 114 V126" fill="none" stroke={bad ? 'var(--bad)' : 'var(--muted)'} strokeWidth={2} />
            <text x={184} y={103} fontSize="13" fontWeight={700} fill={bad ? 'var(--bad)' : 'var(--text)'}>{`절연저항 ${kilo} kΩ`}</text>
            <path d="M144 126 H176 M150 132 H170 M156 138 H164" stroke="var(--muted)" strokeWidth={2} />
            <circle cx={60} cy={164} r={11} fill={bad ? 'var(--bg)' : 'var(--wire-green)'} stroke="var(--text)" />
            <text x={78} y={168} fontSize="12" fill="var(--text)">정상(녹색)</text>
            <circle cx={170} cy={164} r={11} fill={bad ? 'var(--wire-yellow)' : 'var(--bg)'} stroke="var(--text)" />
            <text x={188} y={168} fontSize="12" fill="var(--text)">이상(노란색)</text>
            <text x={348} y={168} textAnchor="end" fontSize="13" fontWeight={700} fill={bad ? 'var(--bad)' : 'var(--muted)'}>{bad ? '경보음' : '조용'}</text>
          </svg>
          <div className="fig-body">
            <Slider label="절연저항" min={10} max={300} step={10} value={kilo} onChange={setKilo} format={(v) => `${v} kΩ`} />
            <p className="fig-note" style={{ minHeight: '3.4em' }}>{bad ? `${MEDICAL.alarm} kΩ까지 줄었으므로 표시하고 소리를 내어 알린다.` : `${MEDICAL.alarm} kΩ보다 크면 녹색이다. 막대를 ${MEDICAL.alarm} kΩ까지 내려 보자.`}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
