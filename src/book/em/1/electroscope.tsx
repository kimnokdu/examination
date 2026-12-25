import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { counts, D0, type ScopeState } from './electroscope.math';

const scene = () => import('./electroscope.scene');
const base: ScopeState = { sign: -1, rod: true, d: D0, ground: false, trapped: false };
const STEPS: { title: string; text: string; p: ScopeState }[] = [
  { title: '대전되지 않은 검전기', p: { ...base, rod: false },
    text: '금속판, 금속 막대, 금박 두 장은 이어진 **하나의 도체**다. +와 −가 같은 양이라 금박은 닫혀 있다.' },
  { title: '음전하 막대를 가까이', p: base,
    text: '닿지 않아도 판의 **전자가 밀려** 금박으로 간다. 판은 +, 두 금박은 −다. 같은 부호라 벌어진다.' },
  { title: '손가락을 댄다(접지)', p: { ...base, ground: true },
    text: '밀려난 전자가 손가락을 지나 **땅으로** 나간다. 금박은 닫힌다. 판의 +는 막대가 붙잡고 있다.' },
  { title: '손가락을 먼저 뗀다', p: { ...base, trapped: true },
    text: '전자가 돌아올 길이 끊겼다. 검전기는 **전자가 모자란 채**다. 금박은 여전히 닫혀 있다.' },
  { title: '막대를 치운다', p: { ...base, rod: false, trapped: true },
    text: '판에 모였던 +가 금박까지 퍼져 다시 벌어진다. 막대와 **반대 부호**로 대전되었다.' },
];

const word = (n: number) => (n === 0 ? '알짜 전하 없음' : n > 0 ? `+ ${n}개` : `− ${-n}개`);

/** 닿지 않고 다가가면 도체 안에서 전하가 갈라지고, 접지했다가 손을 먼저 떼면 반대 부호의 전하가 남는다 */
export default function Electroscope() {
  const { p, change, guide } = useGuided(STEPS);
  const n = counts(p);
  return (
    <FigFrame title="검전기와 정전유도">
      {(big) => (
        <>
          <Stage scene={scene} params={p} big={big} aspect={0.86} label="금속판 아래에 금박 두 장이 달린 유리병 검전기와 그 위의 대전 막대" />
          <div className="fig-body">
            <p className="legend-row"><span>금속판 <strong>{word(n.plate)}</strong></span><span>금박 한 장 <strong>{word(n.each)}</strong></span></p>
            <Guide {...guide} />
            <details className="fig-more">
              <summary>직접 바꿔 보기</summary>
              <Seg label="막대의 전하" options={[{ value: -1, label: '음전하 막대' }, { value: 1, label: '양전하 막대' }] as const} value={p.sign} onChange={(sign) => change({ sign })} />
              {p.rod && <Slider label="판에서 막대까지" min={0.3} max={1.5} step={0.15} value={p.d} onChange={(d) => change({ d })} format={(d) => (d < 0.7 ? '가까이' : d < 1.3 ? '중간' : '멀리')} />}
              <p className="fig-note">양전하 막대를 쓰면 전자가 끌려 움직이므로 부호와 전자의 방향이 모두 거꾸로다. 전하의 개수와 벌어진 각은 경향을 보이려고 정한 값이다.</p>
            </details>
          </div>
        </>
      )}
    </FigFrame>
  );
}
