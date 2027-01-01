import { useState } from 'react';
import { RichText } from '../../../components/RichText';
import { polar } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { Round, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';

type Kind = 'thomson' | 'deri' | 'atkinson';
const TEXT: Record<Kind, string> = {
  thomson: '**톰슨형**: 고정자 권선 하나, 브러시 한 쌍이다. 단락한 브러시 한 쌍을 함께 옮긴다.',
  deri: '**데리형**: 고정자 축에 **고정 브러시** 한 쌍을 두고 **이동 브러시** 한 쌍을 더한다. 고정 브러시마다 가까운 것이 아니라 **맞은편**의 이동 브러시와 짝지어 단락한다.',
  atkinson: '**아트킨손형**: 고정자 권선을 **직각인 두 권선**으로 나누어 직렬로 잇는다. 하나는 브러시 축과 나란해 회전자에 전류를 유도하고, 하나는 토크를 낼 자속을 만든다.',
};
const [CX, CY, R] = [208, 112, 46];
const at = (r: number, d: number) => polar(CX, CY, r, d);

/** 정류자에 댄 브러시. d 는 수학 각도 */
function Brush({ d, fixed }: { d: number; fixed?: boolean }) {
  const [x, y] = at(R + 9, d);
  return <g transform={`translate(${x} ${y}) rotate(${-d})`}><rect x={-9} y={-6} width={18} height={12} fill={fixed ? 'var(--surface)' : 'var(--accent)'} stroke="var(--accent)" strokeWidth={2} /></g>;
}
/** 회전자 안쪽에 그린 단락선 */
const Short = ({ a, b }: { a: number; b: number }) => { const [p, q] = [at(R - 2, a), at(R - 2, b)]; return <path d={`M${p}L${q}`} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="5 3" />; };

/** 세 종류는 브러시를 몇 쌍 두는가, 고정자 권선을 나누는가가 다르다 */
export default function RepulsionTypes() {
  const [kind, setKind] = useState<Kind>('thomson');
  const split = kind === 'atkinson';
  return (
    <FigFrame title="반발 전동기의 세 종류">
      {() => (
        <div className="fig-body">
          <Seg label="종류" options={[{ value: 'thomson', label: '톰슨형' }, { value: 'deri', label: '데리형' }, { value: 'atkinson', label: '아트킨손형' }]} value={kind} onChange={setKind} />
          <svg className="viz-svg" viewBox="0 0 360 226" role="img" aria-label="고정자 권선과 회전자, 단락한 브러시의 접속">
            {split ? <>
              <Wire pts={[[40, 98], [40, 30], [180, 30]]} />
              <Sym kind="L" x={180} y={30} len={56} color="var(--ph-b)" label="계자권선" lx={208} ly={14} />
              <Wire pts={[[236, 30], [304, 30], [304, 84]]} />
              <Sym kind="L" x={304} y={84} rot={90} len={56} color="var(--ph-a)" />
              <Wire pts={[[304, 140], [304, 196], [40, 196], [40, 126]]} />
              <Txt x={304} y={214} color="var(--ph-a)">유도권선</Txt>
            </> : <>
              <Wire pts={[[40, 98], [40, 30], [304, 30], [304, 84]]} />
              <Sym kind="L" x={304} y={84} rot={90} len={56} color="var(--ph-a)" />
              <Wire pts={[[304, 140], [304, 196], [40, 196], [40, 126]]} />
              <Txt x={304} y={214} color="var(--ph-a)">고정자 권선</Txt>
            </>}
            <Round x={40} y={112} mark="~" />
            <path d={`M${CX} ${CY + 74}V${CY - 74}`} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 4" />
            <circle cx={CX} cy={CY} r={R} fill="var(--surface-2)" stroke="var(--muted)" strokeWidth={2} />
            {kind === 'thomson' && <><Short a={65} b={245} /><Brush d={65} /><Brush d={245} /></>}
            {kind === 'atkinson' && <><Short a={90} b={270} /><Brush d={90} /><Brush d={270} /></>}
            {kind === 'deri' && <><Short a={90} b={220} /><Short a={270} b={40} /><Brush d={90} fixed /><Brush d={270} fixed /><Brush d={220} /><Brush d={40} /></>}
            <Txt x={148} y={CY + 4} anchor="end" color="var(--muted)">회전자</Txt>
          </svg>
          {kind === 'deri' && <p className="legend-row"><span><i style={{ border: '2px solid var(--accent)', height: 8 }} />고정 브러시(속이 빈 네모)</span><span><i style={{ background: 'var(--accent)' }} />이동 브러시</span></p>}
          <p className="fig-note"><RichText text={TEXT[kind]} /> 세로 점선은 유도하는 고정자 권선의 축이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
