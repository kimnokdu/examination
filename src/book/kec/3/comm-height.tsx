import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import type { Line } from './comm.math';

const scene = () => import('./comm-height.scene');
const LINES = [{ value: 'own', label: '가공통신선' }, { value: 'low', label: '저·고압주 첨가' }, { value: 'extra', label: '특고압주 첨가' }] as const;
const CASES = [{ value: false, label: '원칙' }, { value: true, label: '단서를 갖출 때' }] as const;
const NOTE: Record<Line, [string, string]> = {
  own: ['KEC 362.2의 1. 도로 위 5 m, 보도교 3 m, 그 밖 3.5 m는 고압 전력선보다 낮다.', '도로만 교통에 지장을 줄 우려가 없을 때 4.5 m까지 낮춘다.'],
  low: ['KEC 362.2의 2. 네 곳 모두 고압 전력선과 같은 높이다. 보도교 3.5 m에는 다른 조건이 없다.', '도로 5 m는 교통에 지장이 없을 때, 보도교 3 m는 절연전선 이상의 통신선, 그 밖 3.5 m는 도로 이외의 곳의 광섬유 케이블이다. 그 밖은 4 m의 단서도 있다(본문).'],
  extra: ['KEC 362.2의 2. 보도교 5 m만 전력선보다 높다. 견주는 것은 특고압 절연전선이나 케이블인 35 kV 이하 전력선의 4 m이고, 나전선이면 전력선도 5 m다.', '보도교 4 m는 광섬유 케이블일 때다. 362.6의 특례(25 kV 이하 다중접지)가 아니면 다른 곳은 낮추는 단서가 없다.'],
};

/** 통신선은 어느 지지물에 거느냐에 따라 높이가 달라지고, 전력선과 다른 칸은 몇 곳뿐이다 */
export default function CommHeight() {
  const [line, setLine] = useState<Line>('own');
  const [eased, setEased] = useState(false);
  const params = useMemo(() => ({ line, eased }), [line, eased]);
  return (
    <FigFrame title="통신선의 높이">
      {(big) => (
        <>
          <Stage scene={scene} params={params} big={big} aspect={0.82} label="도로, 철도, 횡단보도교, 그 밖의 곳 위에 최소 높이로 걸린 통신선과 높이 치수를 보이는 3D 그림" />
          <div className="fig-body">
            <Seg label="통신선" options={LINES} value={line} onChange={setLine} />
            <Seg label="조건" options={CASES} value={eased} onChange={setEased} />
            <p className="fig-note" style={{ minHeight: '8.4em' }}>{NOTE[line][eased ? 1 : 0]} {eased ? '전력선과는 원칙일 때만 견준다.' : ''} 다리 높이와 가로 폭은 그림의 값이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
