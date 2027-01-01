import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { VIEWS } from './suspension.math';

const scene = () => import('./suspension.scene');
const NOTES = [
  '위는 철탑 쪽, 아래는 전선 쪽이다. 갓 밑으로 나온 핀이 다음 장의 캡에 걸린다. 완금은 전선과 직각이다. 핀이 보이도록 장 사이를 벌려 그렸다.',
  '앞쪽 절반을 잘라 냈다. 캡은 사기 머리를 밖에서 덮고 핀은 머리 속에 박혀 있다. 두 쇠붙이 사이에는 어디나 사기가 있다. 틈을 메운 얇은 층은 붙이는 시멘트다.',
  '위아래의 연결 금구에서 뻗은 두 막대가 전선 방향으로 비켜 서서 마주 본다. 두 끝의 사이가 애자련을 따라가는 길보다 짧다.',
  '위아래의 연결 금구에 단 고리가 첫 장과 마지막 장을 둘러싼다. 고리와 막대의 굵기는 키웠다.',
];
/** 캡이 사기 머리를 덮고, 그 속에 박힌 핀이 아래로 나와 다음 장의 캡에 걸리는 것을 안다 */
export default function Suspension() {
  const [mode, setMode] = useState(0);
  const p = useMemo(() => ({ mode }), [mode]);
  return (
    <FigFrame title="현수애자 세 장과 보호 금구">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={VIEWS[mode]} big={big} aspect={1} label="완금에 매단 현수애자 세 장과 전선을 문 클램프" />
          <div className="fig-body">
            <Seg label="보기" options={['애자련', '단면', '소호각', '소호환'].map((label, value) => ({ label, value }))} value={mode} onChange={setMode} />
            <p className="fig-note">{NOTES[mode]}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
