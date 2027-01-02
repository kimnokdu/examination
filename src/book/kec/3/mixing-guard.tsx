import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Sym } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';

type Case = 'neutral' | 'plate' | 'gap';
const CASES = [{ value: 'neutral', label: '중성점 접지' }, { value: 'plate', label: '혼촉방지판' }, { value: 'gap', label: '방전장치' }] as const;
const NOTE: Record<Case, string> = {
  neutral: '고압·특고압과 저압을 잇는 변압기는 저압측 중성점을 접지한다(KEC 322.1의 1). 혼촉해도 저압의 전위가 낮게 머문다. 한 상만 그렸고 아래 끝이 중성점이다.',
  plate: '저압을 비접지로 쓰는 변압기는 두 권선 사이의 금속판을 접지한다(KEC 322.2). 판이 먼저 닿아 지락전류를 대지로 보낸다.',
  gap: '특고압에 결합되는 고압전로는 사용전압의 3배 이하에서 방전하는 장치를 변압기 단자 가까운 1극에 단다(KEC 322.3의 1).',
};

const Earth = ({ x, y }: { x: number; y: number }) => (
  <path d={`M${x} ${y} V${y + 14} M${x - 10} ${y + 14} H${x + 10} M${x - 6} ${y + 20} H${x + 6} M${x - 2} ${y + 26} H${x + 2}`} stroke="var(--accent)" strokeWidth={2.2} fill="none" />
);

/** 전압의 조합과 저압의 접지 방식에 따라 혼촉에 대비하는 장치의 자리가 다르다 */
export default function MixingGuard() {
  const [kind, setKind] = useState<Case>('neutral');
  const [hi, lo] = kind === 'gap' ? ['특고압', '고압'] : ['고압·특고압', '저압'];
  return (
    <FigFrame title="혼촉 대비 장치의 자리">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 200" role="img" aria-label={`변압기에서 ${CASES.find((c) => c.value === kind)!.label}의 자리. ${NOTE[kind]}`}>
            <path d={`M40 40 H130 M40 140 H130 M230 40 H320 M230 140 H${kind === 'gap' ? 258 : 320}`} stroke="var(--text)" strokeWidth={1.6} fill="none" />
            <Sym kind="L" x={130} y={40} rot={90} len={100} />
            <Sym kind="L" x={230} y={40} rot={90} len={100} />
            <path d="M172 45 V135 M188 45 V135" stroke="var(--muted)" strokeWidth={2} />
            <text x={60} y={30} fontSize="12" fill="var(--text)">{`${hi} 쪽`}</text>
            <text x={300} y={30} fontSize="12" textAnchor="end" fill="var(--text)">{`${lo} 쪽`}</text>
            {kind === 'neutral' && (
              <g>
                <circle cx={230} cy={140} r={3.5} fill="var(--accent)" />
                <Earth x={230} y={140} />
                <text x={248} y={163} fontSize="12" fill="var(--accent)">중성점 접지</text>
              </g>
            )}
            {kind === 'plate' && (
              <g>
                <rect x={177} y={40} width={6} height={112} fill="var(--accent)" />
                <Earth x={180} y={152} />
                <text x={196} y={172} fontSize="12" fill="var(--accent)">혼촉방지판</text>
                <text x={320} y={160} fontSize="12" textAnchor="end" fill="var(--muted)">비접지</text>
              </g>
            )}
            {kind === 'gap' && (
              <g>
                <path d="M272 40 V68 M272 98 V118" stroke="var(--accent)" strokeWidth={2.2} fill="none" />
                <path d="M264 68 H280 L272 80 Z M264 98 H280 L272 86 Z" fill="var(--accent)" />
                <circle cx={272} cy={40} r={3.5} fill="var(--accent)" />
                <Earth x={272} y={118} />
                <text x={286} y={88} fontSize="12" fill="var(--accent)">방전장치</text>
              </g>
            )}
          </svg>
          <div className="fig-body">
            <Seg label="대비 장치" options={CASES} value={kind} onChange={setKind} />
            <p className="fig-note" style={{ minHeight: '6.4em' }}>{NOTE[kind]}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
