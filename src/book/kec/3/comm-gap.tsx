import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import type { Power } from './comm.math';

const scene = () => import('./comm-gap.scene');
const POWERS = [{ value: 'low', label: '저압' }, { value: 'high', label: '고압' }, { value: 'extra', label: '특고압' }, { value: 'multi', label: '다중접지' }, { value: 'neutral', label: '중성선' }] as const;
const CASES = [{ value: false, label: '원칙' }, { value: true, label: '케이블 단서' }] as const;
const NOTE: Record<Power, [string, string]> = {
  low: ['저압 가공전선과 0.6 m 이상.', '전력선이 절연전선이나 케이블이고 통신선의 절연이 절연전선 이상이면 0.3 m. 인입선에 첨가 통신용 제2종 케이블이나 광섬유 케이블이면 0.15 m까지.'],
  high: ['고압 가공전선과 0.6 m 이상.', '전력선이 케이블이고 통신선의 절연이 절연전선 이상이면 0.3 m.'],
  extra: ['특고압 가공전선과 1.2 m 이상.', '전력선이 케이블이고 통신선의 절연이 절연전선 이상이면 0.3 m.'],
  multi: ['25 kV 이하 다중접지(333.32의 1과 4) 특고압 전선과 0.75 m 이상(362.6의 특례는 제외).', '전력선이 케이블이고 통신선의 절연이 절연전선 이상이면 0.3 m.'],
  neutral: ['다중접지를 한 중성선과 0.6 m 이상.', '중성선에는 줄이는 단서가 적혀 있지 않아 0.6 m 그대로다.'],
};

/** 전력선의 전압이 간격을 정하고, 전력선이 케이블이고 통신선이 절연돼 있으면 0.3 m까지 붙일 수 있다 */
export default function CommGap() {
  const [power, setPower] = useState<Power>('low');
  const [eased, setEased] = useState(false);
  const params = useMemo(() => ({ power, eased }), [power, eased]);
  return (
    <FigFrame title="전력선 아래의 통신선">
      {(big) => (
        <>
          <Stage scene={scene} params={params} big={big} aspect={0.85} label="전주 위쪽의 가공전선과 그 아래 조가선에 매단 통신선, 두 선의 간격 치수를 보이는 3D 그림" />
          <div className="fig-body">
            <Seg label="가공전선" options={POWERS} value={power} onChange={setPower} />
            <Seg label="조건" options={CASES} value={eased} onChange={setEased} />
            <p className="fig-note" style={{ minHeight: '6.4em' }}>{`KEC 362.2의 4. ${NOTE[power][eased ? 1 : 0]}`}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
