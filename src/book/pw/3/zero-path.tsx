import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Arrow } from '../../../visuals/common/Arrow';
import { Ground } from '../../../visuals/common/symbols';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';

type Side = 'yg' | 'y' | 'd';
type Name = 'ygd' | 'yd' | 'ygyg' | 'ygy' | 'dd';
const CASES: Record<Name, { a: Side; b: Side; flow1: boolean; flow2: boolean; loop: boolean; z: string; text: string }> = {
  ygd: { a: 'yg', b: 'd', flow1: true, flow2: false, loop: true, z: '변압기의 누설 임피던스', text: 'Δ 안을 도는 전류가 맞받아 주어 1차 선로로 영상전류가 나간다. 2차 선로로는 나가지 않는다.' },
  yd: { a: 'y', b: 'd', flow1: false, flow2: false, loop: false, z: '무한대(열린 회로)', text: '1차 중성점이 땅에 이어지지 않아 세 선의 같은 전류가 돌아갈 길이 없다.' },
  ygyg: { a: 'yg', b: 'yg', flow1: true, flow2: true, loop: false, z: '변압기와 2차 쪽 회로의 직렬', text: '2차 선로에도 접지된 곳이 있으면 영상전류가 2차에서 1차로 건너와 고장점으로 나간다.' },
  ygy: { a: 'yg', b: 'y', flow1: false, flow2: false, loop: false, z: '아주 크다', text: '2차에 맞서는 전류가 흐를 길이 없어 1차에도 여자전류 정도만 흐른다. 값은 철심의 꼴에 따라 다르다.' },
  dd: { a: 'd', b: 'd', flow1: false, flow2: false, loop: false, z: '무한대(열린 회로)', text: 'Δ에는 땅으로 이어진 길이 없어 선로에 영상전류가 흐르지 못한다.' },
};
const OPTIONS: readonly { value: Name; label: string }[] = [
  { value: 'ygd', label: 'Y접지-Δ' }, { value: 'yd', label: 'Y-Δ' }, { value: 'ygyg', label: 'Y접지-Y접지' }, { value: 'ygy', label: 'Y접지-Y' }, { value: 'dd', label: 'Δ-Δ' },
];
const ROWS = [38, 82, 126];

function Line({ d, on }: { d: string; on?: boolean }) {
  return <path d={d} fill="none" stroke="var(--text)" strokeWidth={on ? 3 : 1.4} />;
}

/** 한쪽 권선. 왼쪽 것을 그리고, 오른쪽은 좌우를 뒤집는다(글자는 뒤집지 않는다) */
function Winding({ side, mirror, lines, loop }: { side: Side; mirror: boolean; lines: boolean; loop: boolean }) {
  const x = (v: number) => (mirror ? 360 - v : v);
  return (
    <g>
      {side === 'd' ? (
        <>
          <Line d={`M${x(14)} ${ROWS[0]} H${x(148)} M${x(14)} ${ROWS[1]} H${x(100)} M${x(14)} ${ROWS[2]} H${x(148)}`} on={lines} />
          <Line d={`M${x(148)} ${ROWS[0]} L${x(100)} ${ROWS[1]} L${x(148)} ${ROWS[2]} Z`} on={loop} />
          {loop && <>
            <Arrow x1={x(120)} y1={ROWS[0] + 42} x2={x(137)} y2={ROWS[0] + 24} color="var(--flow)" width={2.4} head={9} />
            <Arrow x1={x(137)} y1={ROWS[2] - 24} x2={x(120)} y2={ROWS[2] - 42} color="var(--flow)" width={2.4} head={9} />
            <Arrow x1={x(148)} y1={ROWS[1] - 14} x2={x(148)} y2={ROWS[1] + 14} color="var(--flow)" width={2.4} head={9} />
          </>}
        </>
      ) : (
        <>
          {ROWS.map((y) => (
            <g key={y}>
              <Line d={`M${x(14)} ${y} H${x(84)} M${x(128)} ${y} H${x(148)}`} on={lines} />
              <rect x={Math.min(x(84), x(128))} y={y - 8} width={44} height={16} rx={3} fill="none" stroke="var(--text)" strokeWidth={1.4} />
            </g>
          ))}
          <Line d={`M${x(148)} ${ROWS[0]} V${ROWS[2]}`} on={lines} />
          {side === 'yg' && <>
            <Line d={`M${x(148)} ${ROWS[2]} V158`} on={lines} />
            <Ground x={x(148)} y={158} />
          </>}
        </>
      )}
    </g>
  );
}

/** 영상전류는 접지된 Y 로 들어오고, 맞서는 전류가 Δ 안이나 접지된 2차에 흐를 수 있어야 흐른다 */
export default function ZeroPath() {
  const [name, setName] = useState<Name>('ygd');
  const c = CASES[name];
  return (
    <FigFrame title="변압기 결선과 영상전류의 길">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 196" role="img" aria-label="변압기의 1차와 2차 결선, 영상전류가 흐르는 길">
            <text x={14} y={16} fontSize="12">1차(고장 쪽)</text>
            <text x={346} y={16} fontSize="12" textAnchor="end">2차</text>
            <line x1={180} y1={24} x2={180} y2={150} stroke="var(--line)" strokeWidth={5} />
            <Winding side={c.a} mirror={false} lines={c.flow1} loop={false} />
            <Winding side={c.b} mirror lines={c.flow2} loop={c.loop} />
            {c.flow1 && <>
              {ROWS.map((y) => <Arrow key={y} x1={66} y1={y} x2={26} y2={y} color="var(--flow)" width={2.6} head={10} />)}
              <text x={46} y={ROWS[0] - 7} fontSize="12" textAnchor="middle" fill="var(--flow)">{svgSub('I_0')}</text>
              <Arrow x1={148} y1={156} x2={148} y2={128} color="var(--flow)" width={3.4} head={11} />
              <text x={140} y={150} fontSize="12" textAnchor="end" fill="var(--flow)">{svgSub('3I_0')}</text>
            </>}
            {c.flow2 && <>
              {ROWS.map((y) => <Arrow key={y} x1={334} y1={y} x2={294} y2={y} color="var(--flow)" width={2.6} head={10} />)}
              <Arrow x1={212} y1={128} x2={212} y2={156} color="var(--flow)" width={3.4} head={11} />
              <text x={220} y={150} fontSize="12" fill="var(--flow)">{svgSub('3I_0')}</text>
              <text x={346} y={188} fontSize="12" textAnchor="end">2차 선로 쪽도 접지</text>
            </>}
            {!c.flow1 && <text x={46} y={ROWS[0] - 7} fontSize="12" textAnchor="middle" fill="var(--muted)">{svgSub(name === 'ygy' ? 'I_0 ≈ 0' : 'I_0 = 0')}</text>}
          </svg>
          <div className="fig-body">
            <Seg label="결선" options={OPTIONS} value={name} onChange={setName} />
            <p className="fig-note" style={{ minHeight: '6.4em' }}><strong>{htmlSub(`1차에서 본 Z_0: ${c.z}`)}</strong><br />{c.text}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
