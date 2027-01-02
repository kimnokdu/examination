import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { contact } from './pantograph.math';

const scene = () => import('./pantograph.scene');
const STAG = [{ value: true, label: '편위 있음' }, { value: false, label: '편위 없음' }] as const;
const LOOKS = [{ value: 'side', label: '비스듬히' }, { value: 'top', label: '위에서' }] as const;
const VIEWS = {
  side: { az: 56, el: 22, dist: 10.5, target: [0, 1.4, -0.1] as [number, number, number] },
  top: { az: 0, el: 78, dist: 11, target: [0, 1.6, 0] as [number, number, number] },
};

/** 전차선을 좌우로 지그재그 걸면 열차가 가는 동안 닿는 점이 집전판 위를 오가며 고르게 닳는다 */
export default function Pantograph() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [staggered, setStaggered] = useState(true);
  const [look, setLook] = useState<'side' | 'top'>('side');
  const params = useMemo(() => ({ staggered }), [staggered]);
  useTime(clock);
  const now = Math.round(contact(clock.phase * 2, staggered));
  return (
    <FigFrame title="전차선의 편위와 팬터그래프" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={params} clock={clock} view={VIEWS[look]} big={big} aspect={0.86} label="지붕의 팬터그래프 집전판에 지그재그로 걸린 전차선이 닿고, 위에 조가선과 드로퍼가 있는 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${(q * 2).toFixed(1)}칸`} label="열차의 진행(지지점 사이를 한 칸으로)" />
            <Seg label="전차선" options={STAG} value={staggered} onChange={setStaggered} />
            <Seg label="보는 자리" options={LOOKS} value={look} onChange={setLook} />
            <p className="legend-row">
              <span>닿는 자리(진행 방향 기준) <output>{now === 0 ? '가운데' : `${now > 0 ? '오른쪽' : '왼쪽'} ${Math.abs(now)} mm`}</output></span>
            </p>
            <p className="fig-note" style={{ minHeight: '4.8em' }}>
              {staggered ? '닿는 점이 집전판의 좌우를 오간다. 닳는 자리가 넓게 퍼진다.' : '닿는 점이 한곳에 머문다. 집전판의 그 자리만 파인다.'}
              {' '}편위는 키우고 지지점 간격은 줄여 그렸다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
