import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Arrow } from '../../../visuals/common/Arrow';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { magnitude } from '../../cc/1/complex.math';
import { FigFrame } from '../../FigFrame';
import { KINDS, reactance, type Kind } from './fault-seq.math';

/** 세 회로의 가로 자리: 정상, 역상, 영상 */
const COL = [{ x: 64, n: 1, name: '정상' }, { x: 180, n: 2, name: '역상' }, { x: 296, n: 0, name: '영상' }];
const [TOP, BOX, BOTTOM] = [44, 80, 160];

const WIRES: Record<Kind, string> = {
  lg: `M64 80 V44 H122 V160 H180 V136 M180 80 V44 H238 V160 H296 V136 M296 80 V44 H346 V180 H64 V136`,
  ll: `M64 80 V44 H180 V80 M64 136 V160 H180 V136`,
  llg: `M64 80 V44 H296 V80 M180 80 V44 M64 136 V160 H296 V136 M180 136 V160`,
  lll: `M64 80 V44 H122 V160 H64 V136`,
};
const NOTES: Record<Kind, string> = {
  lg: '세 회로가 한 줄의 고리가 된다(직렬). 같은 전류가 셋을 차례로 지난다.',
  ll: '정상과 역상의 두 회로가 마주 이어진다(병렬). 영상 회로는 떨어져 있다.',
  llg: '세 회로의 두 끝을 모두 함께 잇는다(병렬). 정상에서 나온 전류가 둘로 나뉜다.',
  lll: '정상 회로의 두 끝만 잇는다. 역상과 영상 회로에는 전원이 없어 아무것도 흐르지 않는다.',
};

/** 고장의 조건이 세 대칭분 회로를 직렬로, 병렬로 잇는다 */
export default function SeqLink() {
  const [kind, setKind] = useState<Kind>('lg');
  const { i } = reactance(kind, 1);
  return (
    <FigFrame title="고장마다 다른 대칭분 회로의 이음">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 208" role="img" aria-label="정상, 역상, 영상의 한 상 회로를 고장 조건에 따라 이은 것">
            <path d={WIRES[kind]} fill="none" stroke="var(--text)" strokeWidth={2.4} />
            {COL.map(({ x, n, name }) => {
              const z = i[n];
              // 임피던스가 모두 리액턴스라 전류는 −j 의 실수배다. 아래로 음수면 F 로 들어간다
              const size = magnitude(z);
              const out = z.im < 0;
              return (
                <g key={n}>
                  <path d={`M${x} ${BOX} V${BOX - 14} M${x} 136 V150`} fill="none" stroke="var(--text)" strokeWidth={size > 1e-9 ? 2.4 : 1.2} />
                  <rect x={x - 34} y={BOX} width={68} height={56} rx={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.4} />
                  <text x={x} y={BOX + 16} fontSize="12" textAnchor="middle">{`${name}분`}</text>
                  <text x={x} y={BOX + 34} fontSize="13" textAnchor="middle">{svgSub(`Z_${n}`)}</text>
                  {n === 1 && <text x={x} y={BOX + 50} fontSize="12" textAnchor="middle">{svgSub('전원 E_a')}</text>}
                  {size > 1e-9 && <Arrow x1={x} y1={out ? BOX - 2 : TOP + 2} x2={x} y2={out ? TOP + 2 : BOX - 2} color="var(--flow)" width={3} head={11} />}
                  <text x={x + 8} y={TOP - 10} fontSize="12" textAnchor="middle" fill="var(--flow)">{svgSub(`I_${n} = ${size > 1e-9 ? `${out ? '' : '−'}${size.toFixed(2)}` : '0'}`)}</text>
                  <text x={x - 10} y={BOX - 6} fontSize="11" textAnchor="end" fill="var(--muted)">F</text>
                  <text x={x - 10} y={150} fontSize="11" textAnchor="end" fill="var(--muted)">N</text>
                </g>
              );
            })}
          </svg>
          <div className="fig-body">
            <Seg label="고장의 종류" options={KINDS} value={kind} onChange={setKind} />
            <p className="fig-note" style={{ minHeight: '4.8em' }}>{NOTES[kind]}</p>
            <p className="fig-note">{htmlSub('Z_0 = Z_1 = Z_2로 놓고 E_a/Z_1을 1로 본 크기다. F는 고장점, N은 기준점이다. 아래로 향한 화살표는 부호가 음인 전류다. 화살표의 길이는 크기가 아니라 방향만 나타낸다.')}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
