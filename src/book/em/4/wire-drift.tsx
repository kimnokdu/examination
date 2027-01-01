import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { CURRENT, density, drift, PERIOD } from './wire-drift.math';
import type { DriftParams } from './wire-drift.scene';

const scene = () => import('./wire-drift.scene');
const VIEWS = { main: { az: 16, el: 16, dist: 14 }, turned: { az: 34, el: 20, dist: 14 } } as const;
const STEPS: { title: string; text: string; p: DriftParams; view: { az: number; el: number; dist: number } }[] = [
  { title: '전류와 전자는 거꾸로', text: '전류는 왼쪽에서 오른쪽으로 흐른다. 구리 속에서 실제로 움직이는 것은 전자이고, 전자는 오른쪽에서 왼쪽으로 간다.', p: { k: 1, gates: false }, view: VIEWS.main },
  { title: '가운데를 가늘게', text: '지름이 절반이면 단면적은 4분의 1이다. 같은 전류가 지나려면 전류밀도가 4배, 전자의 속도도 4배여야 한다.', p: { k: 0.5, gates: false }, view: VIEWS.main },
  { title: '어느 단면이나 같은 전류', text: '두 고리를 1초에 지나는 전하는 똑같다. 넓은 곳은 많은 전자가 천천히, 가는 곳은 적은 전자가 빠르게 지난다.', p: { k: 0.5, gates: true }, view: VIEWS.turned },
];

/** 굵기가 달라도 전류는 같고, 가는 곳에서 전류밀도와 전자의 속도가 단면적에 반비례해 커진다 */
export default function WireDrift() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const { step, p, change, guide } = useGuided(STEPS);
  const rows = [['넓은 곳', 1], ['가는 곳', p.k]] as const;
  return (
    <FigFrame title="도선 속의 전하 흐름" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.62} label="가운데가 가는 구리 도선 속을 전자가 전류와 반대로 흐르는 3D 그림" />
          <div className="fig-body">
            <p className="legend-row"><span><i style={{ background: 'var(--m-copper)' }} />구리 도선</span><span><i style={{ background: 'var(--pole-s)' }} />전자</span><span><i style={{ background: 'var(--flow)' }} />전류와 전류밀도</span><span><i style={{ background: 'var(--ph-c)' }} />전자의 속도</span></p>
            <svg className="viz-svg" viewBox="0 0 360 66" role="img" aria-label="넓은 곳과 가는 곳의 전류, 전류밀도, 드리프트 속도">
              <g fontSize="12" fill="var(--muted)">
                <text x={140} y={14} textAnchor="end">전류 [A]</text><text x={240} y={14} textAnchor="end">J [A/mm²]</text><text x={354} y={14} textAnchor="end">속도 [mm/s]</text>
              </g>
              {rows.map(([name, k], i) => (
                <g key={name} fontSize="14" fill="var(--text)">
                  <text x={8} y={36 + i * 22}>{name}</text>
                  <text x={140} y={36 + i * 22} textAnchor="end">{CURRENT.toFixed(2)}</text>
                  <text x={240} y={36 + i * 22} textAnchor="end">{density(k).toFixed(2)}</text>
                  <text x={354} y={36 + i * 22} textAnchor="end">{drift(k).toPrecision(3)}</text>
                </g>
              ))}
            </svg>
            <TimeBar clock={clock} format={(q) => `${(q * PERIOD).toFixed(1)}초`} />
            <Guide {...guide} />
            <Slider label="가는 지름" min={0.5} max={1} step={0.05} value={p.k} onChange={(k) => change({ k })} format={(v) => `${v.toFixed(2)}배`} />
            <p className="fig-note">넓은 곳의 단면적은 2 mm²로 두었다. 전자는 실제보다 훨씬 드물고 빠르게 그렸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
