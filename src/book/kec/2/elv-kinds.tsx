import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Ground, Sym } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { Line } from './parts/Line';

type Kind = 'SELV' | 'PELV' | 'FELV';
const OPTIONS = [{ value: 'SELV', label: 'SELV' }, { value: 'PELV', label: 'PELV' }, { value: 'FELV', label: 'FELV' }] as const;

const SAY: Record<Kind, readonly [string, string, string, string]> = {
  SELV: ['안전절연변압기 등. 다른 회로와 보호 분리', '대지와 절연한다(접지하지 않는다)', '대지·보호도체에 접속하지 않는다', '보호도체에 접속하지 않는다'],
  PELV: ['안전절연변압기 등. 다른 회로와 보호 분리', '접지한다', '접지한다', '다른 전압 계통과 섞이지 않게 한다'],
  FELV: ['적어도 단순 분리(단권변압기는 안 됨)', '조문이 따로 정하지 않았다', '1차 회로의 보호도체에 접속한다', '보호도체에 접속한다'],
};
const NAMES = ['전원', '2차 회로', '외함', '콘센트'] as const;

/** SELV, PELV, FELV 에서 분리의 정도와 접지하는 곳이 어떻게 다른지 보인다 */
export default function ElvKinds() {
  const [kind, setKind] = useState<Kind>('SELV');
  const strong = kind !== 'FELV';
  return (
    <FigFrame title="특별저압의 세 가지">
      {() => (
        <div className="fig-body">
          <Seg label="특별저압" options={OPTIONS} value={kind} onChange={setKind} />
          <svg className="viz-svg" viewBox="0 0 360 188" role="img" aria-label={`${kind} 회로의 변압기 분리와 접지`}>
            <text x={16} y={16} fontSize="12" fill="var(--text)">1차 회로</text>
            <text x={206} y={16} fontSize="12" fill="var(--text)">2차: 특별저압</text>
            <Line kind="L1" d="M16 40H120" />
            <Line kind="N" d="M16 90H120" />
            <Line kind="PE" d="M16 134H104" />
            <text x={16} y={34} fontSize="12" fill="var(--text)">L</text>
            <text x={16} y={84} fontSize="12" fill="var(--text)">N</text>
            <text x={16} y={128} fontSize="12" fill="var(--text)">PE</text>
            <Sym kind="L" x={120} y={40} rot={90} len={50} />
            <Sym kind="L" x={168} y={90} rot={270} len={50} />
            {strong
              ? <path d="M141 34V96M147 34V96" stroke="var(--accent)" strokeWidth={2.4} fill="none" />
              : <path d="M144 34V96" stroke="var(--text)" strokeWidth={1.4} fill="none" />}
            <text x={144} y={112} fontSize="12" textAnchor="middle" fill={strong ? 'var(--accent)' : 'var(--text)'}>{strong ? '보호 분리' : '단순 분리'}</text>
            <path d="M168 40H292M168 90H292" stroke="var(--text)" strokeWidth={2} fill="none" />
            <rect x={258} y={28} width={62} height={74} rx={4} fill="none" stroke="var(--muted)" strokeWidth={2} />
            <Sym kind="Z" x={292} y={40} rot={90} len={50} />
            <text x={328} y={68} fontSize="12" fill="var(--text)">외함</text>
            {kind === 'PELV' && (
              <g>
                <circle cx={212} cy={90} r={3} fill="var(--text)" />
                <Line kind="PE" d="M212 90V142" />
                <Line kind="PE" d="M270 102V142" />
                <Ground x={212} y={142} />
                <Ground x={270} y={142} />
                <text x={241} y={180} fontSize="12" textAnchor="middle" fill="var(--text)">접지</text>
              </g>
            )}
            {kind === 'FELV' && (
              <g>
                <Line kind="PE" d="M104 134H270V102" />
                <text x={187} y={152} fontSize="12" textAnchor="middle" fill="var(--text)">1차 회로의 PE에</text>
              </g>
            )}
            {kind === 'SELV' && <text x={270} y={122} fontSize="12" textAnchor="middle" fill="var(--text)">잇지 않는다</text>}
          </svg>
          <p className="fig-note" style={{ minHeight: '8em' }}>
            {NAMES.map((n, i) => <span key={n}><b>{n}</b>: {SAY[kind][i]}<br /></span>)}
          </p>
        </div>
      )}
    </FigFrame>
  );
}
