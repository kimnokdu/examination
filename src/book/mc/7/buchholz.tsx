import { useRef } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { FigFrame } from '../../FigFrame';
import { useGuided, Guide } from '../../Guide';
import type { BuchholzParams } from './buchholz.scene';
import { buchholz } from './protect.math';

const scene = () => import('./buchholz.scene');
const PERIOD = 7;
const at = (fault: BuchholzParams['fault']): BuchholzParams => ({ fault, period: PERIOD });
const STEPS: { title: string; text: string; p: BuchholzParams }[] = [
  { title: '정상', text: '통에 기름이 가득하다. 위 부표와 아래 부표가 모두 떠 있고 흐름판은 곧게 매달려 있다. 두 접점은 열려 있다.', p: at('none') },
  { title: '가벼운 고장', text: '탱크 안의 약한 아크나 과열이 기름을 분해한다. 가스가 통의 위쪽에 모여 기름 면이 내려간다. 위 부표가 따라 내려와 **경보**가 울린다.', p: at('gas') },
  { title: '큰 고장', text: '센 아크가 가스를 한꺼번에 만든다. 기름이 콘서베이터 쪽으로 밀려가며 흐름판을 민다. 바로 **트립**해 변압기를 전원에서 떼어 낸다.', p: at('surge') },
  { title: '기름이 샐 때', text: '기름 면이 계속 내려간다. 위 부표가 먼저 내려와 경보를 내고, 더 새면 아래 부표가 내려와 트립한다.', p: at('leak') },
];

function State({ clock, p }: { clock: Clock; p: BuchholzParams }) {
  useTime(clock);
  const s = buchholz(p.fault, clock.phase);
  return (
    <p className="legend-row">
      <span>경보 <output>{s.alarm ? '울림' : '없음'}</output></span>
      <span>트립 <output>{s.trip ? '동작' : '없음'}</output></span>
    </p>
  );
}

/** 가스가 천천히 모이면 위 부표가 경보를, 기름이 세게 밀리면 흐름판이 트립을 낸다 */
export default function BuchholzFigure() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const { p, guide } = useGuided(STEPS);
  return (
    <FigFrame title="부흐홀츠계전기의 속" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} big={big} aspect={0.86} label="변압기 탱크와 콘서베이터를 잇는 관에 달린 부흐홀츠계전기의 3D 그림" />
          <div className="fig-body">
            <p className="legend-row">
              <span><i style={{ background: 'var(--ph-a)' }} />위 부표</span>
              <span><i style={{ background: 'var(--ph-c)' }} />아래 부표</span>
              <span><i style={{ background: 'var(--ph-b)' }} />흐름판</span>
            </p>
            <State clock={clock} p={p} />
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)}%`} />
            <Guide {...guide} />
            <p className="fig-note">통은 속이 보이게 크게 그렸고, 접점 대신 위에 등 두 개를 달았다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
