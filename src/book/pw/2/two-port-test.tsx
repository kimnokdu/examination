import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Txt, Wire, Nodes } from '../../../visuals/common/symbols';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';

type End = 'open' | 'short';

/** 수전단을 열면 I_r 가 0 이 되어 A 와 C 가, 단락하면 E_r 가 0 이 되어 B 와 D 가 남는다 */
export default function TwoPortTest() {
  const [end, setEnd] = useState<End>('open');
  const open = end === 'open';
  const row = (y: number, left: string, first: string, second: string, dropSecond: boolean, result: string) => {
    const dim = 'var(--muted)';
    // 0 이 된 항은 0 으로 바꿔 적는다
    const [a, b] = dropSecond ? ['var(--text)', dim] : [dim, 'var(--text)'];
    return (
      <g fontSize="14">
        <text x={20} y={y} fill="var(--text)">{svgSub(`${left} =`)}</text>
        <text x={66} y={y} fill={a}>{svgSub(dropSecond ? first : '0')}</text>
        <text x={118} y={y} fill="var(--text)">+</text>
        <text x={136} y={y} fill={b}>{svgSub(dropSecond ? '0' : second)}</text>
        <text x={210} y={y} fill="var(--text)" fontWeight={700}>{svgSub(result)}</text>
      </g>
    );
  };
  return (
    <FigFrame title="4단자정수를 재는 두 가지 시험">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 116" role="img" aria-label={open ? '수전단을 연 4단자망' : '수전단을 단락한 4단자망'}>
            <rect x={130} y={20} width={100} height={76} rx={6} fill="none" stroke="var(--text)" strokeWidth={1.8} />
            <Txt x={180} y={63} size={14}>A B C D</Txt>
            <Wire pts={[[40, 34], [130, 34]]} />
            <Wire pts={[[40, 82], [130, 82]]} />
            <Wire pts={[[230, 34], [310, 34]]} />
            <Wire pts={[[230, 82], [310, 82]]} />
            {!open && <Wire pts={[[310, 34], [310, 82]]} width={2.6} />}
            <Nodes at={[[40, 34], [40, 82], [310, 34], [310, 82]]} />
            <Arrow x1={62} y1={24} x2={102} y2={24} color="var(--flow)" />
            <Txt x={82} y={17} color="var(--flow)">I_s</Txt>
            <Txt x={40} y={28}>+</Txt>
            <Txt x={40} y={98}>−</Txt>
            <Txt x={40} y={63} size={14}>E_s</Txt>
            {!open && <Arrow x1={256} y1={24} x2={296} y2={24} color="var(--flow)" />}
            <Txt x={276} y={17} color="var(--flow)">{open ? 'I_r = 0' : 'I_r'}</Txt>
            <Txt x={322} y={63} size={14} anchor="start">{open ? 'E_r' : 'E_r=0'}</Txt>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 84" role="img" aria-label="두 식에서 0이 되는 항">
            {row(30, 'E_s', 'A E_r', 'B I_r', open, open ? 'A = E_s / E_r' : 'B = E_s / I_r')}
            {row(64, 'I_s', 'C E_r', 'D I_r', open, open ? 'C = I_s / E_r' : 'D = I_s / I_r')}
          </svg>
          <div className="fig-body">
            <Seg label="수전단" options={[{ value: 'open', label: '수전단 개방' }, { value: 'short', label: '수전단 단락' }]} value={end} onChange={(v) => setEnd(v as End)} />
            <p className="fig-note">{htmlSub(open ? '전류가 나갈 길이 없다. I_r가 든 항이 0이 되고, 남은 항에서 전압비 A와 어드미턴스 C가 나온다.' : '수전단의 두 선을 이으면 E_r가 0이다. 남은 항에서 임피던스 B와 전류비 D가 나온다.')}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
