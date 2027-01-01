import { useRef } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { surface } from './piezo.math';
import type { PiezoParams } from './piezo.scene';

const scene = () => import('./piezo.scene');
const VIEW = { az: 24, el: 20, dist: 12.4 };
const ACTS = [{ value: 'along', label: '위아래 힘' }, { value: 'side', label: '옆에서 힘' }, { value: 'heat', label: '온도' }] as const;
const STEPS: { title: string; text: string; p: PiezoParams }[] = [
  { title: '가만히 둔다', p: { act: 'along', v: 0 }, text: '결정은 처음부터 분극되어 있다. 그래도 겉의 분극전하는 주위의 전하가 붙어 지워져 밖에서는 아무것도 없어 보인다.' },
  { title: '위아래로 누른다', p: { act: 'along', v: 1 }, text: '분극이 줄어든다. 지워 주던 전하가 남아 윗면은 −, 아랫면은 +가 된다. 힘과 분극이 같은 방향인 종효과다.' },
  { title: '당긴다', p: { act: 'along', v: -1 }, text: '당기면 분극이 늘어난다. 윗면이 +, 아랫면이 −로, 누를 때와 부호가 거꾸로다.' },
  { title: '옆에서 누른다', p: { act: 'side', v: 1 }, text: '힘은 옆으로, 전하는 위아래에 생기는 횡효과다. 이 결정에서는 분극이 늘어 윗면이 +다.' },
  { title: '데운다', p: { act: 'heat', v: 1 }, text: '온도만 올려도 분극이 줄어 전하가 나온다. 이것이 파이로(초전) 전기다.' },
  { title: '식힌다', p: { act: 'heat', v: -1 }, text: '식히면 분극이 늘어, 데울 때와 반대 부호의 전하가 나온다.' },
];

/** 막대를 옮겨도 한 줄이도록 짧게 */
const amount = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.round(Math.abs(v) * 100)}%`;

/** 누르면 당길 때와, 데우면 식힐 때와 전극에 나오는 전하의 부호가 반대다 */
export default function Piezo() {
  const host = useRef<HTMLElement>(null);
  const { p, change, guide } = useGuided(STEPS);
  const s = surface(p.act, p.v);
  return (
    <FigFrame title="누르거나 데우면 전하가 나오는 결정" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={VIEW} big={big} aspect={0.86} label="위아래 전극을 붙인 결정. 속의 분극 화살표와, 힘이나 온도에 따라 전극에 생기는 전하를 그린 3D 그림" />
          <div className="fig-body">
            <Guide {...guide} />
            <Seg label="무엇을 바꾸나" options={ACTS} value={p.act} onChange={(act) => change({ act })} />
            <Slider label={p.act === 'heat' ? '온도(+가열)' : '힘(+누름)'} min={-1} max={1} step={0.5} value={p.v} onChange={(v) => change({ v })} format={amount} />
            <p className="legend-row"><span><i style={{ background: 'var(--pole-n)' }} />+전하</span><span><i style={{ background: 'var(--pole-s)' }} />−전하</span><span><i style={{ background: 'var(--force)' }} />힘</span></p>
            <p className="fig-note">{`${s.count === 0 ? '전극에 남는 전하가 없다.' : `윗면에 ${s.sign > 0 ? '+' : '−'}, 아랫면에 ${s.sign > 0 ? '−' : '+'}전하 ${s.count}알씩.`} 속의 화살표는 분극이다. 모양과 분극의 변화는 크게 키워 그렸다.`}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
