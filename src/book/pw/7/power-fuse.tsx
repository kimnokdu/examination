import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import type { Clock } from '../../../motion/clock';
import { useClock, useTime } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { FigFrame } from '../../FigFrame';
import { fuseStage, type FuseStage } from './fuse.math';
import type { FuseParams } from './power-fuse.scene';
import { ARC } from './switching.math';

const scene = () => import('./power-fuse.scene');
/** 크게 보기는 화면이 세로로 길어 양끝 단자가 잘리므로 조금 물러서서 본다 */
const WIDE = { az: 14, el: 16, dist: 11.6, target: [0, -0.05, 0] as [number, number, number] };
const PARAMS: FuseParams = { kind: 'fuse' };
const TEXT: Record<FuseStage, string> = {
  normal: '평소의 전류는 은 소자를 지나며 조금 뜨거울 뿐이다.',
  heating: '단락전류가 흐른다. 단면이 좁은 목이 가장 먼저 뜨거워진다.',
  arc: '좁은 목들이 거의 함께 녹고 아크가 생긴다. 여러 곳의 아크를 규사가 둘러싸 식힌다.',
  open: '녹은 규사가 유리처럼 굳어 길을 막았다. 다시 쓰지 못하고 갈아 끼운다.',
};

function Status({ clock }: { clock: Clock }) {
  useTime(clock);
  const n = fuseStage(clock.phase);
  return (
    <>
      <p className="legend-row">
        <span>전류 <output>{n.flows ? '흐름' : '끊김'}</output></span>
        <span>아크 <output>{n.arc ? '있음' : '없음'}</output></span>
      </p>
      <p className="fig-note" aria-live="off" style={{ minHeight: '4.8em' }}>{TEXT[n.stage]}</p>
    </>
  );
}

/** 단락전류에 은 소자의 좁은 목이 녹고, 규사가 아크를 식혀 길을 막는다 */
export default function PowerFuse() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  return (
    <FigFrame title="전력퓨즈의 속" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={PARAMS} clock={clock} big={big} view={big ? WIDE : undefined} aspect={0.74} label="반으로 가른 전력퓨즈의 3D 그림. 통 속에 좁은 목이 있는 은 소자가 있고 규사가 채워져 있다" />
          <div className="fig-body">
            <Status clock={clock} />
            <p className="legend-row">
              <span><i style={{ background: 'var(--flow)' }} />전류</span>
              <span><i style={{ background: ARC }} />아크</span>
            </p>
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)}%`} />
            <p className="fig-note">규사는 뒤쪽 반만 그렸고, 실제 소자는 가는 띠나 선을 여러 번 감아 넣는다. 시간은 아주 느리게 늘였다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
