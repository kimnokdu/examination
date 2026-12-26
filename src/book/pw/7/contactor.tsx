import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import type { Clock } from '../../../motion/clock';
import { useClock, useTime } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { FigFrame } from '../../FigFrame';
import { state } from './contactor.math';
import type { ContactorParams } from './contactor.scene';
import { ARC } from './switching.math';

const scene = () => import('./contactor.scene');
const PARAMS: ContactorParams = { kind: 'mc' };

function Status({ clock }: { clock: Clock }) {
  useTime(clock);
  const n = state(clock.phase);
  return (
    <>
      <p className="legend-row">
        <span>코일 <output>{n.coil ? '여자' : '소자'}</output></span>
        <span>주접점 <output>{n.touch ? '닫힘' : '열림'}</output></span>
        <span>전류 <output>{n.flows ? '흐름' : '없음'}</output></span>
      </p>
      <p className="fig-note" style={{ minHeight: '4.8em' }}>
        {n.arc ? '접점이 떨어지는 순간 짧은 아크가 튀었다가 전류 0점에서 꺼진다.'
          : n.coil ? (n.touch ? '전자석이 가동 철심을 붙잡고 있다. 스프링은 눌려 있다.' : '코일에 전류가 들어와 가동 철심이 끌려 내려간다.')
            : n.stroke > 0 ? '코일의 전류가 끊기자 스프링이 가동 철심을 밀어 올린다.' : '코일에 전류가 없으면 스프링이 접점을 벌려 둔다.'}
      </p>
    </>
  );
}

/** 코일에 전류를 흘리면 전자석이 가동 철심을 당겨 주접점이 닫히고, 끊으면 스프링이 연다 */
export default function Contactor() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  return (
    <FigFrame title="전자접촉기의 코일과 접점" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={PARAMS} clock={clock} big={big} aspect={0.8} label="전자접촉기의 3D 그림. 아래에 고정 철심과 코일, 가운데에 가동 철심, 위에 세 극의 주접점이 있다" />
          <div className="fig-body">
            <Status clock={clock} />
            <p className="legend-row">
              <span><i style={{ background: 'var(--flow)' }} />전류</span>
              <span><i style={{ background: ARC }} />아크</span>
            </p>
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)}%`} />
            <p className="fig-note">아크 소호실, 보조접점, 접점을 누르는 작은 스프링은 뺐다. 움직임은 느리게 그렸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
