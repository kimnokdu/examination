import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { slab, type Mode } from './slab.math';
import type { SlabParams } from './slab-capacitor.scene';

const scene = () => import('./slab-capacitor.scene');
const NEAR: View = { az: 10, el: 22, dist: 13.6, target: [1.35, 0, 0] };
// 크게 보기는 세로로 길어 옆이 좁아지므로, 전원과 밖에 나온 유전체가 함께 들도록 물러선다
const FAR: View = { az: 10, el: 22, dist: 21, target: [1.35, 0, 0] };
const MODES = [{ value: 'Q', label: '충전 뒤 전원을 뗌' }, { value: 'V', label: '전원을 이은 채' }] as const;
/** 막대 1배의 길이 */
const ONE = 56;
const num = (v: number) => String(Number(v.toFixed(2)));

/** 유전체를 밀어 넣으면 정전용량은 들어간 만큼 늘고, 무엇이 함께 변하는지는 전원이 이어져 있는지가 정한다 */
export default function SlabCapacitor() {
  const [mode, setMode] = useState<Mode>('Q');
  const [f, setF] = useState(0.5);
  const p = useMemo<SlabParams>(() => ({ f, mode }), [f, mode]);
  const s = slab(f, mode);
  const rows = [['정전용량 C', s.C], ['판의 전하 Q', s.Q], ['전압 V', s.V], ['전계 E', s.E]] as const;
  return (
    <FigFrame title="유전체를 밀어 넣는 콘덴서">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={big ? FAR : NEAR} big={big} aspect={0.62} label="평행판 사이에 옆에서 유전체판이 들어가는 3D 그림. 판에는 진전하, 유전체 겉에는 분극전하, 판 사이에는 전계 화살표가 있다" />
          <div className="fig-body">
            <Seg label="전원" options={MODES} value={mode} onChange={setMode} />
            <Slider label="유전체가 들어간 정도" min={0} max={1} step={0.05} value={f} onChange={setF} format={(v) => `${Math.round(v * 100)}%`} />
            <svg className="viz-svg" viewBox="0 0 360 96" role="img" aria-label="넣기 전을 1로 본 정전용량, 전하, 전압, 전계의 막대">
              {rows.map(([name, v], i) => (
                <g key={name} fontSize="12">
                  <text x={4} y={17 + i * 23} fill="var(--text)">{svgSub(name)}</text>
                  <rect x={86} y={7 + i * 23} width={v * ONE} height={12} fill={name === '전계 E' ? 'var(--ph-a)' : 'var(--accent)'} />
                  <text x={356} y={17 + i * 23} textAnchor="end" fill="var(--text)">{`${num(v)}배`}</text>
                </g>
              ))}
              <path d={`M${86 + ONE} 3V94`} stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 3" fill="none" />
            </svg>
            <p className="legend-row"><span><i style={{ background: 'var(--pole-n)' }} />+전하</span><span><i style={{ background: 'var(--pole-s)' }} />−전하</span><span>큰 알은 판의 진전하, 작은 알은 분극전하</span></p>
            <p className="fig-note">
              {f === 0 ? '아직 넣지 않았다. 막대는 모두 1배이고, 점선이 이 자리다.'
                : mode === 'Q' && f === 1 ? '가득 찼다. 판의 진전하는 넣기 전과 같은 수로 고르게 퍼져 있고, 전압과 전계는 4분의 1이다.'
                : mode === 'Q' ? '판의 진전하는 늘지도 줄지도 않고 유전체 쪽으로 몰린다. 그만큼 전압과 전계가 내려간다.'
                  : '전압이 그대로라 전계도 그대로다. 분극전하가 지운 만큼 전원이 진전하를 더 보낸다.'}
              {' '}비유전율은 4이고, 판 가장자리의 휘어짐은 뺐다. 알의 수는 어림이다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
