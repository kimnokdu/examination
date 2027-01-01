import { useState } from 'react';
import { Vectors } from '../../../motion/Vectors';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { abs, arg, scottCurrents } from './phase-convert.math';

/** 크기 1의 길이 */
const U = 68;
const BAR = 100;

/** 2상 두 부하가 같을 때에만 3상 세 선의 전류가 같아진다 */
export default function ScottLoad() {
  const [m, setM] = useState(100);
  const [t, setT] = useState(100);
  // 역률 1: 전류는 제 전압과 같은 위상이다
  const list = scottCurrents([m / 100, 0], [0, t / 100]);
  const names = ['I_A', 'I_B', 'I_C'];
  const colors = ['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'];
  return (
    <FigFrame title="2상 부하와 1차 선전류">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 180" role="img" aria-label="1차 세 선전류의 벡터와 크기 막대">
            <Vectors cx={95} cy={88} list={list.map((i, k) => ({ label: names[k], color: colors[k], len: U * abs(i), deg: arg(i) }))} />
            {list.map((i, k) => (
              <g key={names[k]}>
                <text x={202} y={52 + 40 * k} fontSize="13" fill={colors[k]}>{svgSub(names[k])}</text>
                <rect x={222} y={40 + 40 * k} width={BAR * abs(i)} height={16} rx={2} fill={colors[k]} />
                <text x={352} y={34 + 40 * k} fontSize="12" textAnchor="end">{abs(i).toFixed(2)}</text>
              </g>
            ))}
          </svg>
          <div className="fig-body">
            <Slider label="M상 부하" min={0} max={100} step={10} value={m} onChange={setM} format={(v) => `${v}%`} />
            <Slider label="T상 부하" min={0} max={100} step={10} value={t} onChange={setT} format={(v) => `${v}%`} />
            <p className="fig-note">
              {m === 0 && t === 0 ? '부하가 없어 전류도 없다.' : m === t ? '세 전류의 크기가 같고 120°씩 벌어진 평형 3상이다.' : '두 부하가 달라 3상 전류도 불평형이다.'}
              {' '}숫자는 2상 전부하 전류를 주좌의 권수비로 나눈 값을 1로 한 크기다. 역률은 1이고 여자전류는 뺐다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
