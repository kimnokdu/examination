import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { VIEWS } from './overhead.math';

const scene = () => import('./overhead.scene');
const NOTES = [
  '두 탑이 세 상을 한쪽씩 어긋나게 매달았다. 완금은 선로와 직각으로 뻗는다. 경간을 줄이고 굵기를 키웠으며 바깥으로 이어지는 전선은 잘랐다.',
  '가공지선을 빼도 세 상의 길은 그대로다. 이 선은 전력을 나르지 않고 벼락을 먼저 받는다.',
  '전선을 물고 있는 것이 클램프, 그 위로 줄줄이 이은 접시가 애자련이다. 애자련은 완금 끝에 매달린다. 접시 수는 줄여 그렸다.',
];
/** 전선의 무게가 클램프, 애자련, 완금, 철탑의 차례로 전해지는 것을 안다 */
export default function Overhead() {
  const [mode, setMode] = useState(0);
  const p = useMemo(() => ({ mode }), [mode]);
  return (
    <FigFrame title="철탑에서 전선까지">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={VIEWS[mode]} big={big} aspect={0.86} label="두 철탑에 매단 세 상의 전선과 가공지선" />
          <div className="fig-body">
            <Seg label="보기" options={['전체', '가공지선 빼기', '매단 곳'].map((label, value) => ({ label, value }))} value={mode} onChange={setMode} />
            <p className="fig-note">{NOTES[mode]}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
