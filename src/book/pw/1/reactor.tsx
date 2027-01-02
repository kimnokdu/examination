import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';

const scene = () => import('./reactor.scene');
/** 가압수형은 증기발생기에서 열만 넘기고 비등수형은 노심에서 만든 증기를 직접 보낸다. */
export default function Reactor() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const [pwr, set] = useState(true);
  const params = useMemo(() => ({ pwr }), [pwr]);
  return (
    <FigFrame title="터빈으로 가는 증기가 생기는 곳" host={host}>
      {(big) => (
        <>
          <Stage
            scene={scene}
            params={params}
            clock={clock}
            big={big}
            aspect={0.8}
            label="노심에서 열을 받아 증기를 만들고 터빈과 복수기를 거쳐 물이 돌아오는 경로"
          />
          <div className="fig-body">
            <Seg
              label="경수로"
              value={pwr}
              onChange={set}
              options={[
                { value: true, label: '가압수형' },
                { value: false, label: '비등수형' },
              ]}
            />
            <TimeBar clock={clock} format={(q) => (q * 6).toFixed(1) + '초'} />
            <p className="legend-row">
              {pwr && (
                <span>
                  <i style={{ background: 'var(--ph-a)' }} />
                  1차수
                </span>
              )}
              <span>
                <i style={{ background: 'var(--ph-c)' }} />
                증기
              </span>
              <span>
                <i style={{ background: 'var(--pole-s)' }} />물{pwr ? '(2차)' : ''}
              </span>
            </p>
            <p className="fig-note">
              {pwr
                ? '증기발생기의 U자 관 속으로 1차수가, 관 바깥으로 2차수가 지난다. 관은 둘만 그렸다.'
                : '복수기에서 나온 물은 원자로로 돌아간다.'}{' '}
              구슬은 흐르는 방향만 보인다. 치수와 속도는 실제와 다르며 펌프, 복수기 냉각수, 급수가열기, 격납건물은 그리지 않았다. 터빈은 하나로 줄였다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
